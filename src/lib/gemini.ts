export async function evaluateCvWithGemini(jdText: string, cvText: string, apiKey: string) {
  const prompt = `
You are an expert HR recruiter and resume screener. Compare the following Job Description and Candidate CV. Evaluate fit objectively. Consider hard skills, experience, education, industry relevance, tools, language ability, and role alignment. Return only valid JSON matching the required schema. Be strict with must-have requirements. Do not inflate scores.

Job Description:
${jdText}

Candidate CV:
${cvText}

Return exactly this JSON schema (and NO markdown block wrappers like \`\`\`json):
{
  "candidate_name": "",
  "overall_match_percent": 0,
  "rule_based_match_percent": 0,
  "ai_semantic_match_percent": 0,
  "hard_skills_match_percent": 0,
  "soft_skills_match_percent": 0,
  "experience_match_percent": 0,
  "education_match_percent": 0,
  "language_match_percent": 0,
  "must_have_missing": [],
  "nice_to_have_missing": [],
  "matched_keywords": [],
  "strengths": [],
  "gaps": [],
  "summary": "",
  "recommendation": "strong_fit",
  "confidence": 0
}`;

  const response = await fetch(\`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=\${apiKey}\`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Gemini API Error:", errorBody);
    throw new Error("Failed to contact Gemini API");
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error("Empty response from Gemini");

  try {
    return JSON.parse(rawText);
  } catch (e) {
    console.error("Failed to parse JSON from Gemini", rawText);
    throw new Error("Invalid JSON from Gemini");
  }
}

export async function extractJdRequirements(jdText: string, apiKey: string) {
  const prompt = \`
Extract the following structured requirements from the job description:
{
  "must_have_skills": [],
  "nice_to_have_skills": [],
  "minimum_years_experience": 0,
  "education_requirements": "",
  "languages": [],
  "role_keywords": []
}

Job Description:
\${jdText}
  \`;

  const response = await fetch(\`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=\${apiKey}\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" }
    })
  });

  if (!response.ok) throw new Error("Failed to extract JD info");
  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return JSON.parse(rawText);
}
