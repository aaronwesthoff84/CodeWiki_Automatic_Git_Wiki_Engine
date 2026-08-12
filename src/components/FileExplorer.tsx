import React, { useState } from 'react';
import { Folder, FileText, Search, Sparkles, ChevronRight, ChevronDown, Code, Copy, Check, FileCode, Layers } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { FileNode } from '../types';

interface FileExplorerProps {
  tree: any[];
  owner: string;
  repo: string;
  defaultBranch: string;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({
  tree,
  owner,
  repo,
  defaultBranch,
}) => {
  const [filterText, setFilterText] = useState('');
  const [selectedFilePath, setSelectedFilePath] = useState<string>('');
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [isLoadingContent, setIsLoadingContent] = useState<boolean>(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Filter blobs (files)
  const filesList = (tree || [])
    .filter((item) => item.type === 'blob')
    .filter((item) => item.path.toLowerCase().includes(filterText.toLowerCase()))
    .slice(0, 150);

  const handleSelectFile = async (pathStr: string) => {
    setSelectedFilePath(pathStr);
    setAiExplanation(null);
    setIsLoadingContent(true);

    try {
      const res = await fetch(
        `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${pathStr}`
      );
      if (res.ok) {
        const text = await res.text();
        setFileContent(text.slice(0, 15000)); // cap preview
      } else {
        setFileContent(`[Unable to load file content directly from GitHub raw CDN]`);
      }
    } catch (_) {
      setFileContent(`[Error fetching raw file content]`);
    } finally {
      setIsLoadingContent(false);
    }
  };

  const handleExplainWithAI = async () => {
    if (!selectedFilePath) return;
    setIsAnalyzingAi(true);
    setAiExplanation(null);

    try {
      const res = await fetch('/api/file/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePath: selectedFilePath,
          content: fileContent || '',
          owner,
          repo,
        }),
      });
      const data = await res.json();
      if (data.explanation) {
        setAiExplanation(data.explanation);
      } else {
        setAiExplanation('Unable to generate explanation.');
      }
    } catch (err: any) {
      setAiExplanation(`Error generating AI explanation: ${err.message}`);
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const handleCopyCode = () => {
    if (!fileContent) return;
    navigator.clipboard.writeText(fileContent);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="bg-[#111418] rounded-lg border border-[#23282E] shadow-xl p-6 space-y-6 text-slate-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#23282E]">
        <div>
          <div className="flex items-center space-x-2 text-white font-bold text-base">
            <FileCode className="w-5 h-5 text-blue-500" />
            <span>Repository File Inspector</span>
          </div>
          <p className="text-xs text-slate-400">
            Browse source tree files and request instant AI component explanations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Tree List */}
        <div className="lg:col-span-4 bg-[#0D1014] rounded-lg border border-[#23282E] p-3 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search files in repo..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#1A1D23] border border-[#23282E] rounded text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="max-h-96 overflow-y-auto space-y-1 pr-1 font-mono text-[13px]">
            {filesList.map((item) => {
              const isSelected = item.path === selectedFilePath;
              return (
                <button
                  key={item.path}
                  onClick={() => handleSelectFile(item.path)}
                  className={`w-full text-left px-2.5 py-1.5 rounded transition flex items-center space-x-2 truncate ${
                    isSelected
                      ? 'bg-[#1A1D23] text-blue-400 font-semibold border-l-2 border-blue-500'
                      : 'text-slate-400 hover:bg-[#16191D] hover:text-slate-200'
                  }`}
                >
                  <FileText className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-blue-400' : 'text-slate-500'}`} />
                  <span className="truncate">{item.path}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Code Preview & AI Explanation Pane */}
        <div className="lg:col-span-8 space-y-4">
          {selectedFilePath ? (
            <div className="bg-[#0D1014] rounded-lg border border-[#23282E] p-4 space-y-4 text-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-[#23282E]">
                <div className="flex items-center space-x-2 font-mono text-xs text-blue-400 truncate">
                  <Code className="w-4 h-4 text-blue-500" />
                  <span className="truncate">{selectedFilePath}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopyCode}
                    className="p-1.5 rounded bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 border border-[#23282E] transition text-xs flex items-center space-x-1"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={handleExplainWithAI}
                    disabled={isAnalyzingAi}
                    className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center space-x-1.5 shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                    <span>{isAnalyzingAi ? 'Analyzing Code...' : 'Explain File with AI'}</span>
                  </button>
                </div>
              </div>

              {/* Code Preview */}
              {isLoadingContent ? (
                <div className="py-12 text-center text-slate-500 text-xs flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                  <span>Loading file content...</span>
                </div>
              ) : (
                <pre className="max-h-72 overflow-y-auto p-3 bg-[#0A0B0D] rounded border border-[#23282E] text-xs font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {fileContent}
                </pre>
              )}

              {/* AI Explanation Box */}
              {aiExplanation && (
                <div className="mt-4 p-4 bg-[#16191D] border border-blue-500/40 rounded-lg text-xs space-y-2">
                  <div className="flex items-center space-x-2 text-blue-400 font-bold">
                    <Sparkles className="w-4 h-4" />
                    <span>Gemini AI Code Explanation</span>
                  </div>
                  <div className="prose prose-invert prose-xs max-w-none text-slate-200">
                    <ReactMarkdown>{aiExplanation}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-64 rounded-lg border-2 border-dashed border-[#23282E] bg-[#0D1014] flex flex-col items-center justify-center text-slate-500 space-y-2">
              <FileCode className="w-8 h-8 text-slate-600" />
              <p className="text-xs font-medium">Select a file from the list to view code and AI explanation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
