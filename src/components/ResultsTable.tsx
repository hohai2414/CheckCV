import React, { useState, useMemo } from "react";
import { CandidateWithFile } from "@/lib/types";
import { ChevronDown, ChevronUp, FileText, Download, Target, Award, Brain } from "lucide-react";

interface ResultsTableProps {
  candidates: CandidateWithFile[];
  onRowClick: (candidate: CandidateWithFile) => void;
  threshold: number;
}

type SortConfig = { key: keyof CandidateWithFile; direction: 'asc' | 'desc' } | null;

export default function ResultsTable({ candidates, onRowClick, threshold }: ResultsTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'overall_match_percent', direction: 'desc' });

  const filteredAndSorted = useMemo(() => {
    let processable = [...candidates].filter(c => c.overall_match_percent >= threshold);
    
    if (sortConfig !== null) {
      processable.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return processable;
  }, [candidates, sortConfig, threshold]);

  const requestSort = (key: keyof CandidateWithFile) => {
    let direction: 'asc' | 'desc' = 'desc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  if (candidates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
        <Target className="w-12 h-12 text-slate-300 mb-4" />
        <h3 className="text-lg font-medium text-slate-900">No Analysis Results Yet</h3>
        <p className="mt-2 text-sm text-slate-500 max-w-sm">
          Upload resumes and click "Analyze CVs" to see the matching results here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer group" onClick={() => requestSort('candidate_name')}>
                <div className="flex items-center space-x-1">
                  <span>Candidate</span>
                  <ChevronDown className={\`w-4 h-4 \${sortConfig?.key === 'candidate_name' ? (sortConfig.direction === 'desc' ? 'rotate-180 text-primary-600' : 'text-primary-600') : 'text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity'}\`} />
                </div>
              </th>
              
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer group" onClick={() => requestSort('overall_match_percent')}>
                <div className="flex items-center space-x-1">
                  <Award className="w-4 h-4 mr-1 text-primary-500" />
                  <span>Overall Match</span>
                  <ChevronDown className={\`w-4 h-4 \${sortConfig?.key === 'overall_match_percent' ? (sortConfig.direction === 'desc' ? 'rotate-180 text-primary-600' : 'text-primary-600') : 'text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity'}\`} />
                </div>
              </th>
              
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer group" onClick={() => requestSort('ai_semantic_match_percent')}>
                <div className="flex items-center space-x-1">
                  <Brain className="w-4 h-4 mr-1 text-purple-500" />
                  <span>AI Score</span>
                  <ChevronDown className={\`w-4 h-4 \${sortConfig?.key === 'ai_semantic_match_percent' ? (sortConfig.direction === 'desc' ? 'rotate-180 text-primary-600' : 'text-primary-600') : 'text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity'}\`} />
                </div>
              </th>

              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer group" onClick={() => requestSort('recommendation')}>
                <div className="flex items-center space-x-1">
                  <span>Recommendation</span>
                  <ChevronDown className={\`w-4 h-4 \${sortConfig?.key === 'recommendation' ? (sortConfig.direction === 'desc' ? 'rotate-180 text-primary-600' : 'text-primary-600') : 'text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity'}\`} />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {filteredAndSorted.map((c, i) => (
              <tr 
                key={c.id} 
                onClick={() => onRowClick(c)}
                className="hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-sm border border-primary-200">
                      {c.candidate_name ? c.candidate_name.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-semibold text-slate-900">{c.candidate_name || "Unknown"}</div>
                      <div className="text-xs text-slate-500 flex items-center mt-0.5">
                         <FileText className="w-3 h-3 mr-1" />
                         {c.fileName}
                      </div>
                    </div>
                  </div>
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="relative w-full max-w-[120px] bg-slate-200 rounded-full h-2.5 mr-3 overflow-hidden border border-slate-300">
                      <div 
                        className={\`absolute top-0 left-0 h-2.5 rounded-full \${c.overall_match_percent >= 80 ? 'bg-green-500' : c.overall_match_percent >= 60 ? 'bg-yellow-500' : 'bg-red-500'}\`} 
                        style={{ width: \`\${c.overall_match_percent}%\` }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-slate-700">{c.overall_match_percent}%</span>
                  </div>
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                  {c.ai_semantic_match_percent}%
                </td>
                
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={\`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold \${
                    c.recommendation === 'strong_fit' ? 'bg-green-100 text-green-800 border border-green-200' :
                    c.recommendation === 'potential_fit' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                    'bg-red-100 text-red-800 border border-red-200'
                  }\`}>
                    {c.recommendation.replace(/_/g, " ").toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredAndSorted.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-sm">
            No candidates meet the current {threshold}% threshold.
          </div>
        )}
      </div>
    </div>
  );
}
