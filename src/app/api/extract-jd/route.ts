import { NextRequest, NextResponse } from "next";
import { extractJdRequirements } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { jdText, apiKey } = await req.json();
    
    if (!jdText || !apiKey) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const requirements = await extractJdRequirements(jdText, apiKey);
    return NextResponse.json({ success: true, data: requirements });

  } catch (error: any) {
    console.error("JD Extraction error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
