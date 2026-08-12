import React, { useState } from 'react';
import { X, Copy, Check, Download, FileText, Code } from 'lucide-react';
import { WikiData } from '../types';
import { exportWikiAsMarkdown } from '../lib/github';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  wiki: WikiData;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, wiki }) => {
  const [activeTab, setActiveTab] = useState<'markdown' | 'json'>('markdown');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const markdownContent = exportWikiAsMarkdown(wiki);
  const jsonContent = JSON.stringify(wiki, null, 2);

  const handleCopy = () => {
    const textToCopy = activeTab === 'markdown' ? markdownContent : jsonContent;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const content = activeTab === 'markdown' ? markdownContent : jsonContent;
    const filename = `${wiki.metadata.owner}-${wiki.metadata.repo}-wiki.${
      activeTab === 'markdown' ? 'md' : 'json'
    }`;
    const blob = new Blob([content], {
      type: activeTab === 'markdown' ? 'text/markdown' : 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#111418] rounded-lg max-w-2xl w-full border border-[#23282E] shadow-2xl p-6 space-y-4 text-slate-300">
        <div className="flex items-center justify-between pb-3 border-b border-[#23282E]">
          <div className="flex items-center space-x-2 font-bold text-white text-base">
            <Download className="w-5 h-5 text-blue-500" />
            <span>Export CodeWiki Suite</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 border border-[#23282E] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center space-x-2 border-b border-[#23282E] pb-2">
          <button
            onClick={() => setActiveTab('markdown')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition flex items-center space-x-1.5 ${
              activeTab === 'markdown'
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:bg-[#1A1D23]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Markdown Bundle (.md)</span>
          </button>

          <button
            onClick={() => setActiveTab('json')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition flex items-center space-x-1.5 ${
              activeTab === 'json'
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:bg-[#1A1D23]'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>Structured Data (.json)</span>
          </button>
        </div>

        {/* Content Box Preview */}
        <div className="relative">
          <pre className="h-72 overflow-y-auto p-4 bg-[#0A0B0D] text-slate-300 rounded border border-[#23282E] text-xs font-mono leading-relaxed whitespace-pre-wrap">
            {activeTab === 'markdown' ? markdownContent : jsonContent}
          </pre>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-2 pt-2">
          <button
            onClick={handleCopy}
            className="px-4 py-2 font-semibold text-xs text-slate-300 bg-[#1A1D23] hover:bg-[#23282E] border border-[#23282E] rounded transition flex items-center space-x-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Content'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="px-4 py-2 font-bold uppercase tracking-wider text-xs text-white bg-blue-600 hover:bg-blue-500 rounded transition shadow-sm flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download File</span>
          </button>
        </div>
      </div>
    </div>
  );
};
