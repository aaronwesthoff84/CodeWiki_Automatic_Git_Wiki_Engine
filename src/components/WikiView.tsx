import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  BookOpen, 
  Layers, 
  Box, 
  Package, 
  PlayCircle, 
  GitBranch, 
  Copy, 
  Check, 
  Sparkles, 
  Share2, 
  Download,
  Search,
  ChevronRight,
  ExternalLink,
  Code
} from 'lucide-react';
import { WikiData, WikiSection } from '../types';

interface WikiViewProps {
  wiki: WikiData;
  onOpenAskAI: (initialQuestion?: string) => void;
  onOpenExport: () => void;
}

export const WikiView: React.FC<WikiViewProps> = ({ wiki, onOpenAskAI, onOpenExport }) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    wiki.sections[0]?.id || 'overview'
  );
  const [copiedSection, setCopiedSection] = useState<boolean>(false);
  const [sectionFilter, setSectionFilter] = useState<string>('');

  const activeSection = wiki.sections.find((s) => s.id === activeSectionId) || wiki.sections[0];

  const getSectionIcon = (iconName: string) => {
    switch (iconName?.toLowerCase()) {
      case 'overview':
      case 'book':
        return <BookOpen className="w-4 h-4" />;
      case 'architecture':
      case 'layers':
        return <Layers className="w-4 h-4" />;
      case 'modules':
      case 'box':
        return <Box className="w-4 h-4" />;
      case 'dependencies':
      case 'package':
        return <Package className="w-4 h-4" />;
      case 'getting-started':
      case 'play':
        return <PlayCircle className="w-4 h-4" />;
      case 'data-flow':
      case 'branch':
        return <GitBranch className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  const handleCopySection = () => {
    if (!activeSection) return;
    const textToCopy = `# ${activeSection.title}\n\n${activeSection.content}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedSection(true);
    setTimeout(() => setCopiedSection(false), 2000);
  };

  const filteredSections = wiki.sections.filter((s) =>
    s.title.toLowerCase().includes(sectionFilter.toLowerCase())
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      {/* Left Sidebar Table of Contents */}
      <aside className="w-full lg:w-72 shrink-0 bg-[#0D1014] rounded-lg border border-[#23282E] p-4 space-y-4 lg:sticky lg:top-20">
        <div className="flex items-center justify-between pb-3 border-b border-[#23282E]">
          <div className="flex items-center space-x-2 text-white font-bold text-sm">
            <BookOpen className="w-4 h-4 text-blue-500" />
            <span>Wiki Contents</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 bg-[#1A1D23] px-2 py-0.5 rounded border border-[#23282E]">
            {wiki.sections.length} Pages
          </span>
        </div>

        {/* Filter input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search wiki pages..."
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#1A1D23] border border-[#23282E] rounded text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Navigation List */}
        <nav className="space-y-1 max-h-[60vh] overflow-y-auto pr-1 font-sans text-xs">
          {filteredSections.map((sec) => {
            const isActive = sec.id === activeSectionId;
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSectionId(sec.id)}
                className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition flex items-center justify-between group ${
                  isActive
                    ? 'bg-[#1A1D23] text-blue-400 font-semibold border-l-2 border-blue-500'
                    : 'text-slate-400 hover:bg-[#16191D] hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span className={isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}>
                    {getSectionIcon(sec.iconName || sec.id)}
                  </span>
                  <span className="truncate">{sec.title}</span>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 shrink-0 transition ${isActive ? 'text-blue-400' : 'text-slate-600 opacity-0 group-hover:opacity-100'}`} />
              </button>
            );
          })}
        </nav>

        {/* Export / Quick Actions */}
        <div className="pt-3 border-t border-[#23282E] space-y-2">
          <button
            onClick={onOpenExport}
            className="w-full px-3 py-2 text-xs font-bold uppercase tracking-wider bg-blue-600 hover:bg-blue-500 text-white rounded transition flex items-center justify-center space-x-2 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Suite</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-[#16191D] rounded-lg border border-[#23282E] p-6 sm:p-8 space-y-6">
        {/* Header bar of active section */}
        {activeSection && (
          <div className="space-y-4 pb-6 border-b border-[#23282E]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded bg-[#1A1D23] text-blue-400 border border-[#23282E] flex items-center justify-center font-bold">
                  {getSectionIcon(activeSection.iconName || activeSection.id)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white tracking-tight">
                    {activeSection.title}
                  </h1>
                  <p className="text-xs text-slate-400">
                    Wiki Module for <span className="font-semibold text-blue-400">{wiki.metadata.fullName}</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopySection}
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-[#1A1D23] hover:bg-[#23282E] border border-[#23282E] rounded transition flex items-center space-x-1.5"
                >
                  {copiedSection ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSection ? 'Copied' : 'Copy Page'}</span>
                </button>

                <button
                  onClick={() => onOpenAskAI(`Explain the "${activeSection.title}" section of ${wiki.metadata.fullName} in deeper technical detail.`)}
                  className="px-3 py-1.5 text-xs font-semibold text-blue-400 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 rounded transition flex items-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask AI to Expand</span>
                </button>
              </div>
            </div>

            {/* Page Summary Callout */}
            {activeSection.summary && (
              <div className="p-4 bg-[#0A0B0D] rounded border-l-2 border-blue-500 text-xs text-slate-300 italic leading-relaxed">
                <span className="font-bold text-blue-400 not-italic uppercase tracking-wider mr-1.5">Dynamic Summary:</span>
                "{activeSection.summary}"
              </div>
            )}
          </div>
        )}

        {/* Markdown Content Reader */}
        {activeSection && (
          <div className="prose prose-invert max-w-none prose-headings:font-bold prose-headings:text-white prose-p:text-slate-300 prose-p:leading-relaxed prose-code:text-blue-400 prose-code:bg-[#0A0B0D] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:border prose-code:border-[#23282E] prose-code:font-mono prose-code:before:content-none prose-code:after:content-none prose-pre:bg-[#0D1014] prose-pre:text-slate-200 prose-pre:border prose-pre:border-[#23282E] prose-pre:rounded-lg">
            <ReactMarkdown>{activeSection.content}</ReactMarkdown>
          </div>
        )}

        {/* Key Takeaways Box */}
        {activeSection?.keyPoints && activeSection.keyPoints.length > 0 && (
          <div className="mt-8 p-5 bg-[#111418] text-slate-200 rounded-lg border border-[#23282E] space-y-3">
            <div className="flex items-center space-x-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span>Key Architectural Takeaways</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-300">
              {activeSection.keyPoints.map((point, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Bottom Pagination */}
        <div className="pt-6 border-t border-[#23282E] flex items-center justify-between text-xs font-semibold text-slate-400">
          <div>
            {wiki.sections.findIndex((s) => s.id === activeSectionId) > 0 && (
              <button
                onClick={() => {
                  const idx = wiki.sections.findIndex((s) => s.id === activeSectionId);
                  setActiveSectionId(wiki.sections[idx - 1].id);
                }}
                className="px-4 py-2 bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 border border-[#23282E] rounded transition"
              >
                ← Previous Page
              </button>
            )}
          </div>

          <div>
            {wiki.sections.findIndex((s) => s.id === activeSectionId) < wiki.sections.length - 1 && (
              <button
                onClick={() => {
                  const idx = wiki.sections.findIndex((s) => s.id === activeSectionId);
                  setActiveSectionId(wiki.sections[idx + 1].id);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded transition font-semibold"
              >
                Next Page →
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
