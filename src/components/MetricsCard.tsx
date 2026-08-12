import React from 'react';
import { ShieldCheck, Award, Zap, CheckCircle2, HelpCircle } from 'lucide-react';
import { WikiData, ArchitectureMetric } from '../types';

interface MetricsCardProps {
  summary: WikiData['summary'];
  metadata: WikiData['metadata'];
}

export const MetricsCard: React.FC<MetricsCardProps> = ({ summary, metadata }) => {
  return (
    <div className="bg-[#111418] rounded-lg border border-[#23282E] shadow-xl p-6 space-y-6 text-slate-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#23282E]">
        <div>
          <div className="flex items-center space-x-2 text-white font-bold text-base">
            <Award className="w-5 h-5 text-blue-500" />
            <span>Architecture & Codebase Quality Scorecard</span>
          </div>
          <p className="text-xs text-slate-400">
            Synthesized quality assessment, architectural pattern, and core health indicators
          </p>
        </div>

        <div className="px-3 py-1 rounded bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold self-start sm:self-auto">
          Pattern: {summary.architectureType || 'Modular Micro-Architecture'}
        </div>
      </div>

      {/* TLDR Summary Box */}
      <div className="p-4 bg-[#0A0B0D] rounded border-l-2 border-blue-500 text-xs text-slate-300 leading-relaxed italic">
        <span className="font-bold text-blue-400 uppercase tracking-wider not-italic block mb-1">Architecture TL;DR:</span>
        "{summary.tldr}"
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summary.metrics.map((metric, idx) => (
          <div
            key={idx}
            className="p-4 rounded-lg bg-[#16191D] border border-[#23282E] space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">{metric.label}</span>
              <span className="text-sm font-bold text-white">{metric.score}/100</span>
            </div>

            {/* Score Progress Bar */}
            <div className="w-full bg-[#0A0B0D] h-2 rounded overflow-hidden border border-[#23282E]">
              <div
                className={`h-full rounded transition-all duration-500 ${
                  metric.score >= 80
                    ? 'bg-emerald-500'
                    : metric.score >= 60
                    ? 'bg-blue-500'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${metric.score}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400 leading-normal">
              {metric.assessment}
            </p>
          </div>
        ))}
      </div>

      {/* Key Highlights list */}
      <div className="space-y-2 pt-2">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Key Architectural Strengths
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {summary.keyHighlights.map((highlight, idx) => (
            <div
              key={idx}
              className="flex items-start space-x-2 text-xs text-slate-300 p-2.5 rounded bg-[#16191D] border border-[#23282E]"
            >
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{highlight}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
