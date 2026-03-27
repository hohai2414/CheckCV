export interface CandidateResult {
  candidate_name: string;
  overall_match_percent: number;
  rule_based_match_percent: number;
  ai_semantic_match_percent: number;
  hard_skills_match_percent: number;
  soft_skills_match_percent: number;
  experience_match_percent: number;
  education_match_percent: number;
  language_match_percent: number;
  must_have_missing: string[];
  nice_to_have_missing: string[];
  matched_keywords: string[];
  strengths: string[];
  gaps: string[];
  summary: string;
  recommendation: "strong_fit" | "potential_fit" | "weak_fit" | "do_not_move_forward";
  confidence: number;
}

export interface CandidateWithFile extends CandidateResult {
  id: string;
  fileName: string;
  rawText: string;
}

export interface JDRequirements {
  must_have_skills: string[];
  nice_to_have_skills: string[];
  minimum_years_experience: number;
  education_requirements: string;
  languages: string[];
  role_keywords: string[];
}
