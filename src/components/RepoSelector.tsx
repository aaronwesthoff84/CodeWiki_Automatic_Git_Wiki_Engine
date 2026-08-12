import React, { useState } from 'react';
import { Search, Github, Sparkles, Star, Code2, ArrowRight, BookOpen, Shield, Zap, Layers } from 'lucide-react';
import { FEATURED_REPOS, FeaturedRepo } from '../lib/presetRepos';
import { RepoRef } from '../types';

interface RepoSelectorProps {
  onSelectRepo: (ref: RepoRef) => void;
  isLoading: boolean;
  recentWikis: { repo: RepoRef; title: string; generatedAt: string }[];
}

export const RepoSelector: React.FC<RepoSelectorProps> = ({
  onSelectRepo,
  isLoading,
  recentWikis,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const categories = ['All', 'Backend', 'UI & Icons', 'Framework', 'Frontend'];

  const filteredRepos = selectedCategory === 'All' 
    ? FEATURED_REPOS 
    : FEATURED_REPOS.filter(r => r.category === selectedCategory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!inputVal.trim()) return;

    const trimmed = inputVal.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
    const parts = trimmed.split('/');

    if (parts.length >= 2 && parts[0] && parts[1]) {
      onSelectRepo({ owner: parts[0], repo: parts[1] });
    } else {
      setErrorMessage('Please enter a valid GitHub repository in "owner/repo" or URL format.');
    }
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-10">
      {/* Hero Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Dynamic AI Repository Wiki Generator</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Turn Any GitHub Repo into a <br className="hidden sm:inline" />
          <span className="text-blue-500">
            Comprehensive Tech Wiki
          </span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
          Instantly synthesize architectural insights, automated module summaries, dependency graphs, and multi-page technical documentation for any public codebase.
        </p>
      </div>

      {/* Main Search Input Form */}
      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="bg-[#111418] p-2.5 rounded-xl shadow-2xl border border-[#23282E] flex flex-col sm:flex-row items-center gap-2">
          <div className="relative flex-1 w-full flex items-center">
            <Github className="w-5 h-5 absolute left-3 text-slate-500 pointer-events-none" />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => {
                setInputVal(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Enter GitHub URL or owner/repo e.g. vercel/next.js"
              className="w-full pl-10 pr-4 py-3 text-sm text-slate-200 placeholder-slate-500 bg-[#1A1D23] rounded-lg border border-[#23282E] focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !inputVal.trim()}
            className="w-full sm:w-auto px-6 py-3 font-semibold text-sm bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition shadow-md flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Analyzing Repo...</span>
              </>
            ) : (
              <>
                <span>Generate Wiki</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {errorMessage && (
          <p className="mt-2 text-xs text-rose-400 font-medium text-center">{errorMessage}</p>
        )}

        {/* Quick hint */}
        <p className="mt-3 text-center text-xs text-slate-500">
          Supports any public repository on GitHub. No pre-created wikis required.
        </p>
      </div>

      {/* Recent History Chips */}
      {recentWikis.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">
            Recently Generated Wikis
          </h3>
          <div className="flex flex-wrap justify-center gap-2 max-w-3xl mx-auto">
            {recentWikis.slice(0, 5).map((w, idx) => (
              <button
                key={idx}
                onClick={() => onSelectRepo(w.repo)}
                className="px-3 py-1.5 bg-[#111418] hover:bg-[#1A1D23] border border-[#23282E] rounded-lg text-xs font-medium text-slate-300 hover:text-blue-400 transition flex items-center space-x-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                <span>{w.repo.owner}/{w.repo.repo}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Featured Repositories Section */}
      <div className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#23282E] pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Featured Open-Source Repositories</h2>
            <p className="text-xs text-slate-500">Explore pre-tested popular codebases with 1 click</p>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-1 bg-[#111418] p-1 rounded-lg border border-[#23282E]">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-xs font-medium rounded transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Repo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRepos.map((item) => (
            <div
              key={`${item.owner}/${item.repo}`}
              onClick={() => onSelectRepo({ owner: item.owner, repo: item.repo })}
              className="group bg-[#111418] p-5 rounded-lg border border-[#23282E] hover:border-blue-500/50 transition cursor-pointer relative flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded bg-[#1A1D23] group-hover:bg-blue-600/20 group-hover:text-blue-400 text-slate-400 flex items-center justify-center transition border border-[#23282E]">
                      <Code2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-100 text-sm group-hover:text-blue-400 transition">
                        {item.name}
                      </h3>
                      <p className="text-[11px] text-slate-500">{item.owner}/{item.repo}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center space-x-1 text-xs text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{item.stars}</span>
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 mt-2 border-t border-[#23282E] flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {item.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 text-[10px] bg-[#1A1D23] text-slate-400 border border-[#23282E] rounded font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-semibold text-blue-400 opacity-0 group-hover:opacity-100 transition flex items-center space-x-1">
                  <span>Explore</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CodeWiki Core Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
        <div className="bg-[#111418] text-slate-200 p-6 rounded-lg space-y-2 border border-[#23282E]">
          <div className="w-8 h-8 rounded bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-sm text-white">Dynamic AI Synthesis</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Generates structured Wiki pages directly from repository AST, file tree maps, and manifest code analysis.
          </p>
        </div>

        <div className="bg-[#111418] text-slate-200 p-6 rounded-lg space-y-2 border border-[#23282E]">
          <div className="w-8 h-8 rounded bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
            <Layers className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-sm text-white">Interactive Visualizer</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Maps file hierarchy and dependency relationships into an interactive zoomable graph canvas.
          </p>
        </div>

        <div className="bg-[#111418] text-slate-200 p-6 rounded-lg space-y-2 border border-[#23282E]">
          <div className="w-8 h-8 rounded bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-sm text-white">Repository AI Assistant</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Query the codebase in plain English to locate architecture patterns, setup details, and file functions.
          </p>
        </div>
      </div>
    </div>
  );
};
