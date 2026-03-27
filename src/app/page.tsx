"use client";

import React, { useState, useEffect } from "react";
import Uploader from "@/components/Uploader";
import ResultsTable from "@/components/ResultsTable";
import CandidateDrawer from "@/components/CandidateDrawer";
import { CandidateWithFile } from "@/lib/types";
import { KeyRound, Settings, SlidersHorizontal, DownloadCloud, Play, FileText, ChevronRight, Activity } from "lucide-react";
import Papa from "papaparse";

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [jdText, setJdText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [threshold, setThreshold] = useState(70);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<CandidateWithFile[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateWithFile | null>(null);

  // Load API key from env as default (if available Next.js public env, but we used local so user types it in manually or we pre-fill for demo)
  useEffect(() => {
    // If the user wants it to work out of the box, we can pre-set the state, but we'll leave it empty to force user interaction or pass if we had NEXT_PUBLIC prefix.
    const saved = localStorage.getItem("gemini_api_key");
    if (saved) setApiKey(saved);
  }, []);

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setApiKey(e.target.value);
    localStorage.setItem("gemini_api_key", e.target.value);
  };

  const handleAnalyze = async () => {
    if (!apiKey) {
      alert("Please enter a Gemini API Key in the settings.");
      return;
    }
    if (!jdText.trim()) {
      alert("Please enter a Job Description.");
      return;
    }
    if (files.length === 0) {
      alert("Please upload at least one CV/Resume.");
      return;
    }

    setIsAnalyzing(true);
    setProgress(0);
    const newResults: CandidateWithFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append("file", file);
      formData.append("jdText", jdText);
      formData.append("apiKey", apiKey);

      try {
        const response = await fetch("/api/analyze-cv", {
          method: "POST",
          body: formData,
        });
        
        const data = await response.json();
        
        if (data.success) {
          newResults.push({ ...data.data, id: Math.random().toString(36).substr(2, 9) });
        } else {
          console.error("Failed to analyze", file.name, data.error);
        }
      } catch (e) {
        console.error("Error analyzing", file.name, e);
      }
      
      setProgress(((i + 1) / files.length) * 100);
    }

    setResults(newResults);
    setIsAnalyzing(false);
  };

  const handleExportCSV = () => {
    if (results.length === 0) return;
    
    const csvData = results.map(r => ({
      name: r.candidate_name,
      filename: r.fileName,
      overall_match: r.overall_match_percent,
      rule_match: r.rule_based_match_percent,
      ai_match: r.ai_semantic_match_percent,
      recommendation: r.recommendation,
      summary: r.summary,
      missing_skills: r.must_have_missing.join("; ")
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "cv_analysis_results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      
      {/* Left Sidebar: Settings & Input */}
      <aside className="w-full md:w-[400px] lg:w-[450px] bg-white border-r border-slate-200 shadow-sm flex flex-col h-screen overflow-y-auto">
        <div className="p-6 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center space-x-3 mb-2">
            <div className="bg-primary-600 p-2 rounded-lg text-white shadow-md shadow-primary-500/30">
              <Activity className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">CV-JD Matcher</h1>
          </div>
          <p className="text-sm text-slate-500">AI-powered HR Recruitment Dashboard</p>
        </div>

        <div className="p-6 flex-1 space-y-8">
          
          {/* Settings Section */}
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center">
              <Settings className="w-3.5 h-3.5 mr-2" /> Configuration
            </h2>
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 flex items-center">
                Gemini API Key
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input 
                  type="password" 
                  value={apiKey}
                  onChange={handleApiKeyChange}
                  placeholder="AIzaSy..." 
                  className="pl-9 w-full bg-slate-50 border border-slate-300 rounded-lg py-2 text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-shadow outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center justify-between">
                <span>Match Threshold</span>
                <span className="text-primary-600 font-bold bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100">{threshold}%</span>
              </label>
              <input 
                type="range" 
                min="0" max="100" 
                value={threshold}
                onChange={(e) => setThreshold(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
              />
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Job Description Section */}
          <section className="space-y-3">
             <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center">
              <FileText className="w-3.5 h-3.5 mr-2" /> Job Description
            </h2>
            <textarea 
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the target job description here..."
              className="w-full h-48 bg-slate-50 border border-slate-300 rounded-xl p-4 text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-shadow outline-none resize-none custom-scrollbar"
            ></textarea>
          </section>

          <hr className="border-slate-100" />

          {/* Resumes Section */}
          <section className="space-y-3">
             <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center">
              <UploadCloud className="w-3.5 h-3.5 mr-2" /> Upload Resumes
            </h2>
            <Uploader onFilesSelected={setFiles} isAnalyzing={isAnalyzing} />
          </section>

        </div>

        <div className="p-6 border-t border-slate-200 bg-slate-50 sticky bottom-0 z-10">
           <button 
            disabled={isAnalyzing || files.length === 0}
            onClick={handleAnalyze}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-primary-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 flex items-center justify-center space-x-2"
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Analyzing ({Math.round(progress)}%)...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Analyze Candidates</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Right Main Area: Results */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-100/50">
        <header className="px-8 py-6 border-b border-slate-200 bg-white flex items-center justify-between shadow-sm z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Analysis Results</h2>
            <p className="text-sm text-slate-500 mt-1">Found {results.length} total candidates</p>
          </div>
          <button 
            onClick={handleExportCSV}
            disabled={results.length === 0}
            className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all active:scale-95"
          >
            <DownloadCloud className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <ResultsTable 
            candidates={results} 
            onRowClick={setSelectedCandidate} 
            threshold={threshold}
          />
        </div>
      </main>

      {/* Drawer Overlay */}
      {selectedCandidate && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity" 
          onClick={() => setSelectedCandidate(null)}
        />
      )}
      
      {selectedCandidate && (
        <CandidateDrawer candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />
      )}
    </div>
  );
}
