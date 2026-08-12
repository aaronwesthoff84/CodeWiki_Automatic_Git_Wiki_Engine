import React, { useState } from 'react';
import { BookOpen, Sparkles, Key, History, Github, Search, RefreshCw, Layers } from 'lucide-react';
import { RepoRef } from '../types';

interface HeaderProps {
  currentRepo: RepoRef | null;
  onSelectRepo: (ref: RepoRef) => void;
  onOpenHistory: () => void;
  onOpenTokenModal: () => void;
  onOpenAskAI: () => void;
  isGenerating: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentRepo,
  onSelectRepo,
  onOpenHistory,
  onOpenTokenModal,
  onOpenAskAI,
  isGenerating,
}) => {
  const [quickInput, setQuickInput] = useState('');

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    const parts = quickInput.trim().replace(/^https?:\/\/github\.com\//i, '').split('/');
    if (parts.length >= 2) {
      onSelectRepo({ owner: parts[0], repo: parts[1] });
      setQuickInput('');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#111418] border-b border-[#23282E] text-slate-300 px-4 lg:px-8 py-3 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => onSelectRepo({ owner: 'expressjs', repo: 'express' })}>
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white text-lg shadow-sm shadow-blue-500/30">
              W
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-lg tracking-tight text-white">
                  CodeWiki<span className="text-blue-500">.ai</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">
                  Dynamic
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Repo Automatic Wiki Engine</p>
            </div>
          </div>

          {/* Quick Actions Mobile */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={onOpenAskAI}
              className="p-2 rounded bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30 transition"
              title="Ask Gemini AI"
            >
              <Sparkles className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenHistory}
              className="p-2 rounded bg-[#1A1D23] text-slate-300 hover:bg-[#23282E] border border-[#23282E] transition"
              title="Saved History"
            >
              <History className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Search Input */}
        <div className="w-full md:w-auto md:flex-1 md:max-w-md">
          <form onSubmit={handleQuickSubmit} className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-slate-500 text-xs hidden sm:inline">github.com/</span>
              <Search className="w-3.5 h-3.5 text-slate-500 sm:hidden" />
            </div>
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="owner/repo or URL..."
              className="w-full pl-3 sm:pl-24 pr-20 py-1.5 text-xs bg-[#1A1D23] text-slate-200 placeholder-slate-500 rounded border border-[#23282E] focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
            />
            <button
              type="submit"
              disabled={isGenerating}
              className="absolute right-1 top-1/2 -translate-y-1/2 px-2.5 py-1 text-[11px] font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded transition disabled:opacity-50 flex items-center space-x-1"
            >
              {isGenerating ? <RefreshCw className="w-3 h-3 animate-spin" /> : <span>Build Wiki</span>}
            </button>
          </form>
        </div>

        {/* Right Header Navigation */}
        <div className="hidden md:flex items-center space-x-2">
          {currentRepo && (
            <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#1A1D23] border border-[#23282E] rounded text-xs text-slate-300 mr-1">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="font-semibold text-slate-200">{currentRepo.owner}</span>
              <span className="text-slate-600">/</span>
              <span className="text-blue-400 font-medium">{currentRepo.repo}</span>
            </div>
          )}

          <button
            onClick={onOpenAskAI}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded transition border border-blue-500/40 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-200 animate-pulse" />
            <span>Ask Intelligence</span>
          </button>

          <button
            onClick={onOpenHistory}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 rounded border border-[#23282E] transition"
          >
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span>Saved Wikis</span>
          </button>

          <button
            onClick={onOpenTokenModal}
            className="p-2 rounded bg-[#1A1D23] hover:bg-[#23282E] text-slate-400 hover:text-slate-200 border border-[#23282E] transition"
            title="GitHub API Token & Settings"
          >
            <Key className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
