import { CandidateResult, JDRequirements } from "./types";

export function fallbackRuleBasedScore(jd: JDRequirements, cvText: string): Partial<CandidateResult> {
  const cvLower = cvText.toLowerCase();
  
  let stringMatches = 0;
  const matched_keywords: string[] = [];
  const must_have_missing: string[] = [];
  
  for (const skill of jd.must_have_skills) {
    if (cvLower.includes(skill.toLowerCase())) {
      stringMatches++;
      matched_keywords.push(skill);
    } else {
      must_have_missing.push(skill);
    }
  }

  const nice_to_have_missing: string[] = [];
  let niceMatches = 0;
  for (const skill of jd.nice_to_have_skills) {
    if (cvLower.includes(skill.toLowerCase())) {
      niceMatches++;
      matched_keywords.push(skill);
    } else {
      nice_to_have_missing.push(skill);
    }
  }

  const totalMustSkills = Math.max(jd.must_have_skills.length, 1);
  const totalNiceSkills = Math.max(jd.nice_to_have_skills.length, 1);
  
  const ruleScoreMust = (stringMatches / totalMustSkills) * 100;
  const ruleScoreNice = (niceMatches / totalNiceSkills) * 100;
  
  const rule_based_match_percent = Math.round((ruleScoreMust * 0.7) + (ruleScoreNice * 0.3));

  return {
    rule_based_match_percent,
    matched_keywords,
    must_have_missing,
    nice_to_have_missing,
  };
}
