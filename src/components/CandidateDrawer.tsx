import React from "react";
import { CandidateWithFile } from "@/lib/types";
import { CheckCircle, XCircle, ChevronRight, Download, X } from "lucide-react";

interface DrawerProps {
  candidate: CandidateWithFile | null;
  onClose: () => void;
}

export default function CandidateDrawer({ candidate, onClose }: DrawerProps) {
  if (!candidate) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-white shadow-2xl z-50 transform transition-transform duration-300 flex flex-col border-l border-slate-200">
      <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">{candidate.candidate_name}</h2>
          <p className="text-sm text-slate-500 flex items-center mt-1">
            <span className={\`inline-block w-2 h-2 rounded-full mr-2 \${
              candidate.recommendation === 'strong_fit' ? 'bg-green-500' : 
              candidate.recommendation === 'potential_fit' ? 'bg-yellow-500' : 'bg-red-500'
            }\`}></span>
            {candidate.recommendation.replace("_", " ").toUpperCase()} • {candidate.overall_match_percent}% Match
          </p>
        </div>
        <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 transition-colors text-slate-500">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        
        <section>
          <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">AI Summary</h3>
          <p className="text-slate-600 text-sm leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
            {candidate.summary}
          </p>
        </section>

        <section className="grid grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-4">Strengths</h4>
            <ul className="space-y-2">
              {candidate.strengths?.length > 0 ? candidate.strengths.map((s, i) => (
                <li key={i} className="flex items-start text-sm text-slate-700">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{s}</span>
                </li>
              )) : <li className="text-sm text-slate-400 italic">No particular strengths highlighted</li>}
            </ul>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-4">Gaps</h4>
            <ul className="space-y-2">
              {candidate.gaps?.length > 0 ? candidate.gaps.map((s, i) => (
                <li key={i} className="flex items-start text-sm text-slate-700">
                  <XCircle className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{s}</span>
                </li>
              )) : <li className="text-sm text-slate-400 italic">No significant gaps identified</li>}
            </ul>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">Missing Requirements</h3>
          <div className="flex flex-wrap gap-2">
            {candidate.must_have_missing?.map((req, i) => (
              <span key={i} className="px-2.5 py-1 bg-red-50 text-red-700 text-xs font-medium rounded-full border border-red-200">
                {req}
              </span>
            ))}
            {candidate.nice_to_have_missing?.map((req, i) => (
              <span key={i} className="px-2.5 py-1 bg-yellow-50 text-yellow-700 text-xs font-medium rounded-full border border-yellow-200">
                {req}
              </span>
            ))}
            {(!candidate.must_have_missing?.length && !candidate.nice_to_have_missing?.length) && 
              <span className="text-sm text-slate-500 italic">Matches all requirements!</span>
            }
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">Matched Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {candidate.matched_keywords?.map((kw, i) => (
              <span key={i} className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-200">
                {kw}
              </span>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
