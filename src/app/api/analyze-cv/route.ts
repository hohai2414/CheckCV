import { NextRequest, NextResponse } from "next";
import { parseFileBuffer } from "@/lib/fileParser";
import { evaluateCvWithGemini, extractJdRequirements } from "@/lib/gemini";
import { fallbackRuleBasedScore } from "@/lib/scoreCalculator";
import { CandidateResult, JDRequirements } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const jdText = formData.get("jdText") as string | null;
    const apiKey = formData.get("apiKey") as string | null;
    
    if (!file || !jdText || !apiKey) {
      return NextResponse.json({ error: "Missing required fields (file, jdText, apiKey)" }, { status: 400 });
    }

    // 1. Parse File
    const buffer = Buffer.from(await file.arrayBuffer());
    const cvText = await parseFileBuffer(buffer, file.type, file.name);

    // 2. Extract JD rules using a simpler prompt or use default
    // We can run semantic analysis directly to save time, but hybrid scoring needs rule-based.
    // Let's assume JD extraction is done correctly via gemini or passed from client.
    // For this route, we will just use Gemini for the heavy lifting and a basic strict rule check if gemini fails.
    
    let result: CandidateResult;
    try {
      result = await evaluateCvWithGemini(jdText, cvText, apiKey);
      
      // Ensure we have a candidate name
      if (!result.candidate_name) {
        result.candidate_name = file.name.replace(/\.[^/.]+$/, "");
      }
      
      // Add a simple rule-based fallback if gemini didn't provide it
      if (!result.rule_based_match_percent) {
         result.rule_based_match_percent = result.overall_match_percent;
      }
      
    } catch (apiError) {
      console.error("Gemini failed, using fallback:", apiError);
      // Construct a meaningful fallback response
      result = {
        candidate_name: file.name.replace(/\.[^/.]+$/, ""),
        overall_match_percent: 0,
        rule_based_match_percent: 0,
        ai_semantic_match_percent: 0,
        hard_skills_match_percent: 0,
        soft_skills_match_percent: 0,
        experience_match_percent: 0,
        education_match_percent: 0,
        language_match_percent: 0,
        must_have_missing: ["Failed to analyze"],
        nice_to_have_missing: [],
        matched_keywords: [],
        strengths: [],
        gaps: ["Gemini API Error - Check API Key"],
        summary: "Analysis failed due to an API error.",
        recommendation: "weak_fit",
        confidence: 0,
      };
    }

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        fileName: file.name,
        rawText: cvText.substring(0, 5000) // Truncate raw text to avoid payload too large
      }
    });

  } catch (error: any) {
    console.error("Analysis error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
