import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Layers, 
  FileCode, 
  Award, 
  Github, 
  Sparkles, 
  RefreshCw, 
  ArrowLeft, 
  Download, 
  History,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Header } from './components/Header';
import { RepoSelector } from './components/RepoSelector';
import { WikiView } from './components/WikiView';
import { DependencyGraph } from './components/DependencyGraph';
import { FileExplorer } from './components/FileExplorer';
import { MetricsCard } from './components/MetricsCard';
import { AskAIPanel } from './components/AskAIPanel';
import { ExportModal } from './components/ExportModal';
import { TokenModal } from './components/TokenModal';
import { RepoRef, WikiData } from './types';
import { 
  getSavedWikis, 
  saveWikiToHistory, 
  getSavedGithubToken, 
  exportWikiAsMarkdown 
} from './lib/github';

export default function App() {
  const [currentRepo, setCurrentRepo] = useState<RepoRef | null>(null);
  const [activeWiki, setActiveWiki] = useState<WikiData | null>(null);
  const [rawTree, setRawTree] = useState<any[]>([]);
  const [rawManifests, setRawManifests] = useState<any>(null);

  // UI States
  const [activeTab, setActiveTab] = useState<'wiki' | 'scorecard' | 'graph' | 'files'>('wiki');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals & Panels
  const [isAskAiOpen, setIsAskAiOpen] = useState<boolean>(false);
  const [initialAiQuestion, setInitialAiQuestion] = useState<string | undefined>(undefined);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  const savedWikisHistory = getSavedWikis();

  // Handle repository selection & wiki generation
  const handleSelectRepo = async (repoRef: RepoRef) => {
    setCurrentRepo(repoRef);
    setErrorMessage(null);
    setIsGenerating(true);
    setGenerationStep(`Connecting to GitHub for ${repoRef.owner}/${repoRef.repo}...`);

    try {
      const userToken = getSavedGithubToken();

      // 1. Fetch Repository Info & File Tree from Backend Proxy
      const repoRes = await fetch('/api/repo/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner: repoRef.owner,
          repo: repoRef.repo,
          token: userToken,
        }),
      });

      if (!repoRes.ok) {
        const errData = await repoRes.json();
        throw new Error(errData.error || 'Failed to fetch repository data from GitHub.');
      }

      const repoData = await repoRes.json();
      setRawTree(repoData.tree || []);
      setRawManifests(repoData.manifests || {});

      // 2. Synthesize Wiki using Gemini AI
      setGenerationStep('Synthesizing Wiki pages, architecture map, and dependency graph with Gemini AI...');

      const wikiRes = await fetch('/api/wiki/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner: repoRef.owner,
          repo: repoRef.repo,
          metadata: repoData.metadata,
          tree: repoData.tree,
          manifests: repoData.manifests,
        }),
      });

      if (!wikiRes.ok) {
        const errData = await wikiRes.json();
        throw new Error(errData.error || 'Failed to synthesize repository wiki with AI.');
      }

      const wikiResult = await wikiRes.json();

      const constructedWiki: WikiData = {
        repo: repoRef,
        metadata: repoData.metadata,
        sections: wikiResult.sections || [],
        summary: wikiResult.summary || {
          tldr: 'Dynamic wiki generated for repository.',
          architectureType: 'Modular',
          keyHighlights: [],
          metrics: [],
        },
        techStack: wikiResult.techStack || {
          languages: [],
          frameworks: [],
          tools: [],
          dependencies: [],
        },
        generatedAt: new Date().toISOString(),
        graphData: wikiResult.graphData || { nodes: [], links: [] },
      };

      setActiveWiki(constructedWiki);
      saveWikiToHistory(constructedWiki);
      setActiveTab('wiki');
    } catch (err: any) {
      console.error('Error processing repository:', err);
      setErrorMessage(err.message || 'An error occurred while building the wiki.');
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const handleOpenAskAiWithQuestion = (q?: string) => {
    setInitialAiQuestion(q);
    setIsAskAiOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-slate-300 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <Header
        currentRepo={currentRepo}
        onSelectRepo={handleSelectRepo}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenTokenModal={() => setIsTokenModalOpen(true)}
        onOpenAskAI={() => handleOpenAskAiWithQuestion()}
        isGenerating={isGenerating}
      />

      {/* Main Content Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Error Notification */}
        {errorMessage && (
          <div className="p-4 rounded bg-rose-950/80 border border-rose-800 text-rose-200 text-xs font-medium flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="px-2.5 py-1 text-[11px] bg-rose-900/80 hover:bg-rose-800 rounded text-rose-100 font-semibold border border-rose-700"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading / Generating State Overlay */}
        {isGenerating && (
          <div className="py-20 bg-[#111418] rounded-lg border border-[#23282E] shadow-xl p-8 text-center max-w-2xl mx-auto space-y-6">
            <div className="w-16 h-16 rounded bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto shadow-inner">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">
                Building Dynamic Wiki for {currentRepo?.owner}/{currentRepo?.repo}
              </h2>
              <p className="text-xs text-blue-400 font-medium animate-pulse">
                {generationStep || 'Parsing AST and analyzing dependencies...'}
              </p>
            </div>
            <div className="w-full bg-[#0A0B0D] h-2 rounded overflow-hidden max-w-sm mx-auto border border-[#23282E]">
              <div className="bg-blue-600 h-full w-2/3 rounded animate-pulse" />
            </div>
          </div>
        )}

        {/* Active Wiki View Layout */}
        {!isGenerating && activeWiki && (
          <div className="space-y-6">
            {/* Repo Header Summary Banner */}
            <div className="bg-[#111418] text-slate-100 rounded-lg p-6 sm:p-8 border border-[#23282E] shadow-xl space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-xs font-semibold text-blue-400">
                    <Github className="w-4 h-4 text-blue-500" />
                    <span>Public Repository Wiki</span>
                    <span>•</span>
                    <span className="text-slate-400">{activeWiki.metadata.defaultBranch} branch</span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center space-x-3">
                    <span>{activeWiki.metadata.fullName}</span>
                  </h1>

                  <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                    {activeWiki.metadata.description}
                  </p>
                </div>

                {/* Back to selector & Export */}
                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => {
                      setActiveWiki(null);
                      setCurrentRepo(null);
                    }}
                    className="px-3 py-2 rounded bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 text-xs font-semibold border border-[#23282E] transition flex items-center space-x-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Switch Repo</span>
                  </button>

                  <button
                    onClick={() => setIsExportOpen(true)}
                    className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider transition shadow-md flex items-center space-x-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Suite</span>
                  </button>
                </div>
              </div>

              {/* Repo Quick Badges */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#23282E] text-xs">
                <span className="px-3 py-1 rounded bg-[#1A1D23] text-slate-300 border border-[#23282E] font-semibold">
                  ★ {activeWiki.metadata.stars.toLocaleString()} Stars
                </span>
                <span className="px-3 py-1 rounded bg-[#1A1D23] text-slate-300 border border-[#23282E] font-semibold">
                  Primary: {activeWiki.metadata.language}
                </span>
                <span className="px-3 py-1 rounded bg-blue-600/20 text-blue-400 border border-blue-500/30 font-semibold">
                  {activeWiki.sections.length} Wiki Pages Generated
                </span>
              </div>
            </div>

            {/* Application Main Navigation Tabs */}
            <div className="flex border-b border-[#23282E] space-x-1 overflow-x-auto pb-px">
              <button
                onClick={() => setActiveTab('wiki')}
                className={`px-4 py-3 text-xs font-bold rounded-t border-t border-x transition flex items-center space-x-2 shrink-0 ${
                  activeTab === 'wiki'
                    ? 'bg-[#16191D] text-blue-400 border-[#23282E] border-b-0'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Documentation Wiki</span>
              </button>

              <button
                onClick={() => setActiveTab('scorecard')}
                className={`px-4 py-3 text-xs font-bold rounded-t border-t border-x transition flex items-center space-x-2 shrink-0 ${
                  activeTab === 'scorecard'
                    ? 'bg-[#16191D] text-blue-400 border-[#23282E] border-b-0'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Architecture Quality</span>
              </button>

              <button
                onClick={() => setActiveTab('graph')}
                className={`px-4 py-3 text-xs font-bold rounded-t border-t border-x transition flex items-center space-x-2 shrink-0 ${
                  activeTab === 'graph'
                    ? 'bg-[#16191D] text-blue-400 border-[#23282E] border-b-0'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Visualizer & Dependencies</span>
              </button>

              <button
                onClick={() => setActiveTab('files')}
                className={`px-4 py-3 text-xs font-bold rounded-t border-t border-x transition flex items-center space-x-2 shrink-0 ${
                  activeTab === 'files'
                    ? 'bg-[#16191D] text-blue-400 border-[#23282E] border-b-0'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                <FileCode className="w-4 h-4" />
                <span>File Tree & Inspector</span>
              </button>
            </div>

            {/* Tab Views */}
            {activeTab === 'wiki' && (
              <WikiView
                wiki={activeWiki}
                onOpenAskAI={handleOpenAskAiWithQuestion}
                onOpenExport={() => setIsExportOpen(true)}
              />
            )}

            {activeTab === 'scorecard' && (
              <MetricsCard summary={activeWiki.summary} metadata={activeWiki.metadata} />
            )}

            {activeTab === 'graph' && <DependencyGraph wiki={activeWiki} />}

            {activeTab === 'files' && (
              <FileExplorer
                tree={rawTree}
                owner={activeWiki.repo.owner}
                repo={activeWiki.repo.repo}
                defaultBranch={activeWiki.metadata.defaultBranch}
              />
            )}
          </div>
        )}

        {/* Repos Selector if no active wiki */}
        {!isGenerating && !activeWiki && (
          <RepoSelector
            onSelectRepo={handleSelectRepo}
            isLoading={isGenerating}
            recentWikis={savedWikisHistory.map((w) => ({
              repo: w.repo,
              title: w.metadata.fullName,
              generatedAt: w.generatedAt,
            }))}
          />
        )}
      </div>

      {/* Saved History Drawer / Modal */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111418] rounded-lg max-w-lg w-full border border-[#23282E] shadow-2xl p-6 space-y-4 text-slate-300">
            <div className="flex items-center justify-between pb-3 border-b border-[#23282E]">
              <div className="flex items-center space-x-2 font-bold text-white text-base">
                <History className="w-5 h-5 text-blue-500" />
                <span>Saved CodeWiki History</span>
              </div>
              <button
                onClick={() => setIsHistoryOpen(false)}
                className="p-1 rounded bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 border border-[#23282E]"
              >
                ✕
              </button>
            </div>

            {savedWikisHistory.length > 0 ? (
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {savedWikisHistory.map((w, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setActiveWiki(w);
                      setCurrentRepo(w.repo);
                      setIsHistoryOpen(false);
                      setActiveTab('wiki');
                    }}
                    className="p-3 rounded bg-[#16191D] hover:bg-[#1A1D23] border border-[#23282E] transition cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-xs text-white">
                        {w.metadata.fullName}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {w.sections.length} pages • {new Date(w.generatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-blue-400">Open Wiki →</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                No saved wikis in history yet. Generate one to view it here!
              </p>
            )}
          </div>
        </div>
      )}

      {/* AI Assistant Chat Drawer */}
      <AskAIPanel
        isOpen={isAskAiOpen}
        onClose={() => setIsAskAiOpen(false)}
        wiki={activeWiki}
        initialQuestion={initialAiQuestion}
      />

      {/* Export Modal */}
      {activeWiki && (
        <ExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          wiki={activeWiki}
        />
      )}

      {/* GitHub Token Modal */}
      <TokenModal
        isOpen={isTokenModalOpen}
        onClose={() => setIsTokenModalOpen(false)}
      />
    </div>
  );
}
