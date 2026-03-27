import React, { useCallback, useState } from "react";
import { UploadCloud, File as FileIcon, X } from "lucide-react";

interface UploaderProps {
  onFilesSelected: (files: File[]) => void;
  isAnalyzing: boolean;
}

export default function Uploader({ onFilesSelected, isAnalyzing }: UploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [localFiles, setLocalFiles] = useState<File[]>([]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const files = Array.from(e.dataTransfer.files);
        updateFiles(files);
      }
    },
    []
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files);
      updateFiles(files);
    }
  }, []);

  const updateFiles = (newFiles: File[]) => {
    // Filter out unsupported files
    const valid = newFiles.filter(f => 
      f.type === "application/pdf" || 
      f.name.endsWith(".pdf") ||
      f.name.endsWith(".docx") || 
      f.name.endsWith(".txt") ||
      f.type === "text/plain" ||
      f.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    
    setLocalFiles(prev => {
      const merged = [...prev, ...valid];
      onFilesSelected(merged);
      return merged;
    });
  };

  const removeFile = (index: number) => {
    setLocalFiles(prev => {
      const updated = prev.filter((_, i) => i !== index);
      onFilesSelected(updated);
      return updated;
    });
  };

  return (
    <div className="space-y-4">
      <div
        className={\`relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-xl transition-all duration-200 \${
          dragActive ? "border-primary-500 bg-primary-50" : "border-slate-300 bg-white hover:bg-slate-50"
        } \${isAnalyzing ? "opacity-50 pointer-events-none" : ""}\`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <UploadCloud className={\`w-12 h-12 mb-3 \${dragActive ? "text-primary-500" : "text-slate-400"}\`} />
        <p className="mb-2 text-sm text-slate-500">
          <span className="font-semibold text-primary-600">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-slate-400">PDF, DOCX, or TXT (Max 10MB per file)</p>
        
        <input 
          type="file" 
          multiple 
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          onChange={handleChange}
          disabled={isAnalyzing}
        />
      </div>

      {localFiles.length > 0 && (
        <ul className="space-y-2 mt-4 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
          {localFiles.map((file, i) => (
            <li key={i} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
              <div className="flex items-center space-x-3 overflow-hidden">
                <FileIcon className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <span className="text-sm font-medium text-slate-700 truncate">{file.name}</span>
              </div>
              <button 
                onClick={() => removeFile(i)}
                className="p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                disabled={isAnalyzing}
              >
                <X className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
