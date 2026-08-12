import React, { useState } from 'react';
import { Layers, Package, ZoomIn, ZoomOut, RefreshCw, Box, ShieldCheck, Tag, ExternalLink } from 'lucide-react';
import { WikiData, GraphNode, DependencyInfo } from '../types';

interface DependencyGraphProps {
  wiki: WikiData;
}

export const DependencyGraph: React.FC<DependencyGraphProps> = ({ wiki }) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'production' | 'dev' | 'peer'>('all');
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const nodes = wiki.graphData?.nodes || [];
  const links = wiki.graphData?.links || [];
  const dependencies = wiki.techStack?.dependencies || [];

  const filteredDeps = selectedCategory === 'all'
    ? dependencies
    : dependencies.filter((d) => d.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Visual Component & Directory Node Graph Section */}
      <div className="bg-[#111418] text-slate-100 rounded-lg p-6 border border-[#23282E] space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#23282E]">
          <div>
            <div className="flex items-center space-x-2 text-blue-400 font-bold text-sm">
              <Layers className="w-4 h-4" />
              <span>Interactive Architecture & Directory Graph</span>
            </div>
            <p className="text-xs text-slate-400">
              Visual map of key modules, core directories, and structural relationships
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setZoomLevel((z) => Math.min(z + 0.2, 1.8))}
              className="p-2 bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 rounded border border-[#23282E] transition"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel((z) => Math.max(z - 0.2, 0.6))}
              className="p-2 bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 rounded border border-[#23282E] transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setZoomLevel(1); setSelectedNode(null); }}
              className="p-2 bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 rounded border border-[#23282E] transition"
              title="Reset View"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* SVG Canvas Map */}
        <div className="relative w-full h-80 sm:h-96 bg-[#0A0B0D] rounded border border-[#23282E] overflow-hidden flex items-center justify-center p-4">
          <div
            className="transition-transform duration-300 ease-out w-full h-full flex items-center justify-center"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            {nodes.length > 0 ? (
              <svg className="w-full h-full max-w-2xl max-h-80" viewBox="0 0 600 350">
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="8"
                    markerHeight="6"
                    refX="6"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 3, 0 6" fill="#3b82f6" />
                  </marker>
                </defs>

                {/* Draw links */}
                {nodes.map((node, i) => {
                  if (i === 0) return null; // root center
                  const total = nodes.length - 1;
                  const angle = ((i - 1) / Math.max(total, 1)) * 2 * Math.PI;
                  const cx = 300 + 170 * Math.cos(angle);
                  const cy = 175 + 110 * Math.sin(angle);

                  return (
                    <line
                      key={`link-${i}`}
                      x1={300}
                      y1={175}
                      x2={cx}
                      y2={cy}
                      stroke="#23282E"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                      markerEnd="url(#arrowhead)"
                    />
                  );
                })}

                {/* Central Root Node */}
                <g
                  className="cursor-pointer group"
                  onClick={() => setSelectedNode(nodes[0])}
                >
                  <circle
                    cx={300}
                    cy={175}
                    r={32}
                    className="fill-blue-600 stroke-blue-400 stroke-2 group-hover:fill-blue-500 transition"
                  />
                  <text
                    x={300}
                    y={178}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                    pointerEvents="none"
                  >
                    {wiki.metadata.repo.slice(0, 10)}
                  </text>
                </g>

                {/* Satellite Nodes */}
                {nodes.slice(1, 10).map((node, i) => {
                  const total = Math.min(nodes.length - 1, 9);
                  const angle = (i / total) * 2 * Math.PI;
                  const cx = 300 + 170 * Math.cos(angle);
                  const cy = 175 + 110 * Math.sin(angle);
                  const isSelected = selectedNode?.id === node.id;

                  return (
                    <g
                      key={node.id}
                      className="cursor-pointer group"
                      onClick={() => setSelectedNode(node)}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={22}
                        className={`${
                          isSelected
                            ? 'fill-blue-500 stroke-white stroke-2'
                            : 'fill-[#1A1D23] stroke-[#23282E] group-hover:fill-blue-900 group-hover:stroke-blue-400'
                        } transition`}
                      />
                      <text
                        x={cx}
                        y={cy + 4}
                        textAnchor="middle"
                        fill="#cbd5e1"
                        fontSize="9"
                        fontWeight="600"
                        pointerEvents="none"
                      >
                        {node.label.slice(0, 8)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="text-center text-slate-500 text-xs">
                Generating node hierarchy...
              </div>
            )}
          </div>

          {/* Node detail popover if selected */}
          {selectedNode && (
            <div className="absolute bottom-3 left-3 right-3 bg-[#111418]/95 border border-blue-500/40 p-3 rounded backdrop-blur-md text-xs flex items-center justify-between shadow-lg">
              <div>
                <span className="font-bold text-blue-400">{selectedNode.label}</span>
                <span className="text-slate-500 mx-2">•</span>
                <span className="text-slate-300 font-mono text-[11px]">{selectedNode.path}</span>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-slate-400 hover:text-white px-2 py-0.5 rounded bg-[#1A1D23] border border-[#23282E]"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Dependency Ecosystem Cards Section */}
      <div className="bg-[#111418] rounded-lg p-6 border border-[#23282E] shadow-xl space-y-6 text-slate-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#23282E]">
          <div>
            <div className="flex items-center space-x-2 text-white font-bold text-base">
              <Package className="w-5 h-5 text-blue-500" />
              <span>Dependency Ecosystem & Technical Stack</span>
            </div>
            <p className="text-xs text-slate-400">
              Categorized third-party libraries, build tools, and production dependencies
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center space-x-1 bg-[#0A0B0D] p-1 rounded border border-[#23282E]">
            {(['all', 'production', 'dev', 'peer'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-xs font-semibold capitalize rounded transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Dependencies Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDeps.length > 0 ? (
            filteredDeps.map((dep, idx) => (
              <div
                key={idx}
                className="p-4 rounded bg-[#16191D] border border-[#23282E] hover:border-blue-500/40 transition space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-slate-100 truncate pr-2 font-mono">
                    {dep.name}
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                      dep.category === 'production'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    }`}
                  >
                    {dep.category}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-xs text-slate-400">
                  <Tag className="w-3 h-3 text-slate-500" />
                  <span className="font-mono">Version: {dep.version || 'Latest'}</span>
                </div>

                {dep.description && (
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed pt-1">
                    {dep.description}
                  </p>
                )}
              </div>
            ))
          ) : (
            <div className="col-span-full py-8 text-center text-slate-500 text-xs">
              No dependencies listed for category "{selectedCategory}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
