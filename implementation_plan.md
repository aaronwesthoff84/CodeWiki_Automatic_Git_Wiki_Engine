# CodeWiki — Architectural Review & Implementation Plan

**Repository:** `F:\projects\CodeWiki_Automatic_Git_Wiki_Engine`  
**Author:** Review & Planning Subagent  
**Date:** September 12, 2026  
**Status:** Approved & Planned (GitHub Issues #1–#6 Created)

---

## 1. Executive Summary & Codebase Review

### 1.1 Current System Architecture
`CodeWiki_Automatic_Git_Wiki_Engine` is an AI-powered technical documentation and codebase architecture generator. It connects to GitHub repositories, inspects file structures and manifests, and synthesizes multi-page wikis, architectural overviews, dependency graphs, and conversational Q&A interfaces using Google Gemini (`gemini-3.6-flash` via `@google/genai`).

The codebase is organized as follows:
- **Frontend SPA (`src/`):**
  - **Framework & Bundler:** React 19.0.1, Vite 6.2.3, TypeScript 5.8.2, Tailwind CSS 4.1.14.
  - **Animation & Icons:** `lucide-react` (0.546.0), `motion` (12.23.24).
  - **Markdown Rendering:** `react-markdown` (10.1.0) without syntax highlighter or diagram extensions.
  - **Core Components:**
    - [`App.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/App.tsx): Main application state controller, tabs (`wiki`, `scorecard`, `graph`, `files`), and generation coordinator.
    - [`WikiView.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/WikiView.tsx): Table of contents sidebar, section pagination, markdown reader, and AI expansion triggers.
    - [`DependencyGraph.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/DependencyGraph.tsx): SVG-based visual graph displaying a root node with surrounding files/directories and dependency table.
    - [`MetricsCard.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/MetricsCard.tsx): Scorecard presenting Modularity, Documentation, Modernity, and Maintainability scores.
    - [`FileExplorer.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/FileExplorer.tsx): Directory/file tree inspector with raw CDN content preview and AI file explanation endpoint.
    - [`ExportModal.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/ExportModal.tsx): Basic modal providing single `.md` bundle and raw `.json` data download.
    - [`Header.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/Header.tsx), [`RepoSelector.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/RepoSelector.tsx), [`TokenModal.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/TokenModal.tsx), [`AskAIPanel.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/AskAIPanel.tsx).
  - **Client Library (`src/lib/`):**
    - [`github.ts`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/lib/github.ts): URL parser, local storage persistence for wikis and tokens, and markdown exporter.
    - [`presetRepos.ts`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/lib/presetRepos.ts): Featured open-source repositories.
  - **Type Contracts ([`src/types.ts`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/types.ts)):** Defines `RepoRef`, `RepoMetadata`, `WikiSection`, `WikiData`, `GraphNode`, `GraphLink`, `ArchitectureMetric`.
- **Backend API Server ([`server.ts`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/server.ts)):**
  - Built with Express 4.21.2 and `tsx` execution.
  - Serves API routes:
    - `/api/health`: Health status and Gemini API key check.
    - `/api/repo/fetch`: GitHub REST API proxy fetching repository metadata, recursive git tree, and key root manifest files (`README.md`, `package.json`, `Cargo.toml`, `pyproject.toml`, `go.mod`).
    - `/api/wiki/generate`: Calls Gemini `gemini-3.6-flash` with structured JSON schema (`responseSchema`) to synthesize 6 wiki sections, tech stack dependencies, quality metrics, and graph nodes/links.
    - `/api/file/explain`: File-specific code explanation endpoint.
    - `/api/wiki/ask`: Multi-turn conversational chat assistant anchored on repository context.
  - In development, attaches Vite middleware; in production, serves static bundle from `dist/`.

### 1.2 Identified Architectural Gaps & Bottlenecks
1. **Shallow Manifest & Tree Sampling:**
   - The tree sampling is hard-capped at 180 entries (`filePaths.slice(0, 180)`).
   - Only root manifests are fetched. Monorepo workspace layouts (`pnpm-workspace.yaml`, `workspaces` arrays, `lerna.json`, `turbo.json`) and subpackage manifests are completely ignored.
2. **Heuristic/Hallucinated Dependency Graph:**
   - `DependencyGraph.tsx` relies exclusively on graph nodes and links hallucinated by the LLM from tree paths, lacking deterministic AST static import analysis.
   - SVG canvas is limited to a radial hub-and-spoke layout without clustering, cross-package call boundaries, or edge routing.
3. **Absence of Architecture Diagrams:**
   - `WikiView.tsx` renders plain markdown with zero diagramming capabilities. No C4 component diagrams, sequence diagrams, or class diagrams are generated.
4. **Subjective Quality Metrics:**
   - The scores in `MetricsCard.tsx` are subjective estimates generated by Gemini with zero static verification of circular dependencies, unused dead exports, instability metrics, or actual test ratios.
5. **Limited Export Capabilities:**
   - `ExportModal.tsx` only concatenates markdown text or dumps raw JSON. There is no export to static documentation sites (VitePress, Docusaurus), offline standalone HTML binders, or executive printable PDFs.
6. **Zero Tests and CI/CD:**
   - The repository currently contains **0 automated tests** (no test runner, no test files).
   - No GitHub Actions workflows exist. No Jules agent dispatch automation exists.

---

## 2. Engineering Standards & Skill Alignment

The next-generation enhancements strictly adhere to verified engineering standards and Matt Pocock best practices:

1. **`tdd` (Test-Driven Development):**
   - Every enhancement begins with a failing test (Red), minimal implementation to satisfy the test (Green), followed by structural refactoring (Refactor).
   - All tests execute at well-defined public module seams, avoiding testing of private internals.
   - Fast, local unit testing enabled via Vitest (`vitest run`) with sub-second execution.
2. **`migrate-to-shoehorn` & Strict Type Safety:**
   - Complete elimination of dangerous type assertions (`as any`, `as unknown as Type`) in test suites and mocks.
   - Standardize on Matt Pocock's `@total-typescript/shoehorn` (`fromPartial`, `fromAny`) for partial fixture creation (`WikiData`, `RepoMetadata`, `GraphNode`).
3. **`code-review` & Non-Destructive Fallbacks:**
   - 100% backward compatibility: Existing saved wiki history in `localStorage` must load without migration crashes.
   - Graceful degradation: If AST parsing fails on invalid source syntax, the system falls back safely to manifest-level analysis without failing the wiki generation.
   - Error boundaries: Mermaid diagram parse errors or render failures are trapped inside React error boundaries, displaying fallback code fences without crashing the application.
4. **`new-feature` Architecture Execution:**
   - Discrete, testable increments mapped to dedicated GitHub issues (#1–#6).
   - Traceable acceptance criteria with test verification gates.

---

## 3. Core Enhancements & GitHub Issue Mapping

The 6 planned enhancements have been specified and created as tracked GitHub issues conforming to Jules automation standards:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CodeWiki Core Enhancements                        │
├───────────────────────────────┬─────────────────────────────────────────────┤
│ Issue #1: Deep Monorepo & AST │ Statically parses workspace manifests,      │
│           Dependency Graphing │ cross-package imports, and clustered graphs │
├───────────────────────────────┼─────────────────────────────────────────────┤
│ Issue #2: Deterministic       │ Generates C4 component, sequence, and class │
│           Mermaid Synthesis   │ diagrams with dark-theme rendering & sanitize│
├───────────────────────────────┼─────────────────────────────────────────────┤
│ Issue #3: Continuous Action & │ Headless CLI sync script, git diff mapper,  │
│           Webhook Auto-Sync   │ delta PR summarizer & secure HMAC webhook   │
├───────────────────────────────┼─────────────────────────────────────────────┤
│ Issue #4: Quality & Health    │ Tarjan SCC circular import detector, Martin │
│           Scorecard           │ instability index, dead exports & test ratio│
├───────────────────────────────┼─────────────────────────────────────────────┤
│ Issue #5: Multi-Format Export │ VitePress bundle, Docusaurus bundle, offline│
│           Suite               │ standalone HTML binder & executive PDF      │
├───────────────────────────────┼─────────────────────────────────────────────┤
│ Issue #6: Jules CI/CD & Test  │ Vitest harness, shoehorn mocks, canonical   │
│           Suite Foundation    │ validation script & Jules dispatch workflow │
└───────────────────────────────┴─────────────────────────────────────────────┘
```

---

### Issue #1: Deep Monorepo & Multi-Package Dependency Graphing
**GitHub Issue:** [#1](https://github.com/aaronwesthoff84/CodeWiki_Automatic_Git_Wiki_Engine/issues/1)  
**Labels:** `state:ready`, `agent:jules`, `area:monorepo-ast`, `risk:medium`, `enhancement`

#### Architectural Seams & Components
1. **Workspace Manifest Parsers (`src/lib/monorepo/` & `server/monorepo/`):**
   - `pnpmWorkspaceParser.ts`: Reads `pnpm-workspace.yaml` packages glob.
   - `npmWorkspacesParser.ts`: Parses root `package.json` workspaces array or object.
   - `lernaParser.ts`: Resolves packages array from `lerna.json`.
   - `turboParser.ts`: Maps pipeline dependencies from `turbo.json`.
2. **AST Static Import Extractor (`src/lib/ast/importExtractor.ts`):**
   - Parses TypeScript/JavaScript files using `@babel/parser` / TypeScript Compiler API.
   - Extracts ES6 static imports (`import { a } from './b'`), re-exports (`export * from './c'`), dynamic imports (`import('./d')`), and CommonJS `require()`.
   - Resolves package specifiers: classifies into external npm dependencies, relative file paths, and internal workspace package dependencies (`@org/pkg-a`).
3. **Graph Data Model Upgrade ([`src/types.ts`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/types.ts)):**
   ```ts
   export interface WorkspacePackage {
     name: string;
     path: string;
     version?: string;
     dependencies: string[];
     devDependencies: string[];
   }

   export interface GraphNode {
     id: string;
     label: string;
     type: 'root' | 'dir' | 'file' | 'module' | 'package';
     fileType?: string;
     packageId?: string;
     childrenCount?: number;
     path: string;
   }

   export interface GraphLink {
     source: string;
     target: string;
     relationship?: string;
     linkKind?: 'internal' | 'external' | 'workspace';
     importedSymbols?: string[];
   }
   ```
4. **Clustered Canvas Visualizer ([`src/components/DependencyGraph.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/DependencyGraph.tsx)):**
   - Renders visual cluster boxes for each workspace package.
   - Provides a "Filter by Package" dropdown.
   - Highlights inter-package links with distinct stroke colors (e.g. emerald for workspace links, blue for internal, amber for external).
   - Tooltip reveals exact imported symbols on link hover.

---

### Issue #2: Deterministic Architecture Diagram & Flowchart Synthesis
**GitHub Issue:** [#2](https://github.com/aaronwesthoff84/CodeWiki_Automatic_Git_Wiki_Engine/issues/2)  
**Labels:** `state:ready`, `agent:jules`, `area:diagram-synthesis`, `risk:medium`, `enhancement`

#### Architectural Seams & Components
1. **Mermaid Rendering Component (`src/components/MermaidViewer.tsx`):**
   - Integrates `mermaid` v11 with dark theme config:
     ```ts
     mermaid.initialize({
       startOnLoad: false,
       theme: 'base',
       themeVariables: {
         darkMode: true,
         background: '#0A0B0D',
         primaryColor: '#1d4ed8',
         primaryTextColor: '#f8fafc',
         primaryBorderColor: '#3b82f6',
         lineColor: '#60a5fa',
         secondaryColor: '#1e293b',
         tertiaryColor: '#0f172a'
       }
     });
     ```
   - Wraps rendering in a React Error Boundary (`MermaidErrorBoundary.tsx`) to catch syntax exceptions cleanly.
   - Sanitizes rendered SVG output with `DOMPurify` before DOM attachment.
2. **Markdown Code Fence Interceptor ([`src/components/WikiView.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/WikiView.tsx)):**
   - Configures `react-markdown` custom code component to render `language-mermaid` blocks through `<MermaidViewer />`.
   - Adds diagram toolbar: Zoom In/Out, Reset, Copy Mermaid Code, and Fullscreen.
3. **Syntax Sanitizer (`src/lib/diagrams/sanitizer.ts`):**
   - Enforces node label quoting: transforms `Node[Text (Details)]` into `Node["Text (Details)"]`.
   - Converts TypeScript generics: `List<T>` -> `List~T~`.
   - Breaks diagrams exceeding 30 nodes into nested subgraphs.
   - Strips illegal `%%{init}%%` blocks that break GitHub-rendered markdown.
4. **AST-Assisted Architecture Synthesizers (`src/lib/diagrams/`):**
   - `c4Generator.ts`: Synthesizes C4 Container & Component diagrams from directory modules.
   - `sequenceGenerator.ts`: Traces controller -> service -> repository workflows.
   - `classDiagramGenerator.ts`: Statically parses TypeScript classes, interfaces, and public methods.

---

### Issue #3: Continuous GitHub Action & Webhook Auto-Sync
**GitHub Issue:** [#3](https://github.com/aaronwesthoff84/CodeWiki_Automatic_Git_Wiki_Engine/issues/3)  
**Labels:** `state:ready`, `agent:jules`, `area:ci-sync`, `risk:medium`, `enhancement`

#### Architectural Seams & Components
1. **GitHub Action Workflow (`.github/workflows/codewiki-sync.yml`):**
   - Triggers on `push` to default branch (`main`/`master`).
   - Runs `npm run sync -- --before ${{ github.event.before }} --after ${{ github.sha }}`.
   - Commits updated documentation back to `.codewiki/` or the repository's GitHub Wiki with a structured commit message: `docs(wiki): auto-sync architecture documentation [skip ci]`.
2. **Headless Sync CLI (`scripts/codewiki-sync.ts`):**
   - Analyzes git diff output (`git diff --name-only <before> <after>`).
   - Maps modified paths to corresponding wiki sections:
     - `src/components/*` -> UI & Presentation Modules
     - `server.ts`, `routes/*` -> API & Server Architecture
     - `package.json`, `pnpm-lock.yaml` -> Dependencies & Tech Stack
   - Re-synthesizes only modified sections via Gemini, preserving unmodified sections.
   - Writes state file `.codewiki-state.json` recording `source_sha`, `generated_at`, and `modules_updated`.
3. **Webhook Receiver ([`server.ts`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/server.ts)):**
   - Endpoint: `POST /api/webhook/github`
   - Verifies `X-Hub-Signature-256` header using HMAC-SHA256 with `process.env.GITHUB_WEBHOOK_SECRET`.
   - Emits asynchronous wiki refresh tasks on valid `push` payloads.

---

### Issue #4: Codebase Quality & Architecture Health Scorecard
**GitHub Issue:** [#4](https://github.com/aaronwesthoff84/CodeWiki_Automatic_Git_Wiki_Engine/issues/4)  
**Labels:** `state:ready`, `agent:jules`, `area:health-scorecard`, `risk:low`, `enhancement`

#### Architectural Seams & Components
1. **Static Analysis Algorithms (`src/lib/metrics/` & `server/metrics/`):**
   - `circularDependencies.ts`: Implementation of Tarjan's Strongly Connected Components (SCC) algorithm to identify cyclic import loops. Returns array of cycle paths (e.g. `[['src/a.ts', 'src/b.ts', 'src/a.ts']]`).
   - `couplingMetrics.ts`:
     - Afferent Coupling ($C_a$): Number of external modules that depend on this module.
     - Efferent Coupling ($C_e$): Number of external modules this module depends on.
     - Instability Metric ($I$): $I = \frac{C_e}{C_a + C_e}$, where $0 \le I \le 1$ ($I=0$ maximally stable, $I=1$ maximally volatile).
   - `deadExports.ts`: Collects all AST exported symbol names across all project files and compares against all imported specifiers; exports with zero internal references are flagged.
   - `testRatio.ts`: Scans repository tree for test files (`*.test.ts`, `*.spec.ts`, `__tests__/*`, `tests/*`) vs implementation files, computing the test-to-source file and LOC ratio.
2. **Scorecard Interface Upgrade ([`src/types.ts`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/types.ts)):**
   ```ts
   export interface ArchitectureHealthDetails {
     cycles: { cycleCount: number; chains: string[][] };
     instability: { moduleName: string; score: number; classification: 'stable' | 'balanced' | 'volatile' }[];
     deadExports: { totalUnused: number; items: { symbol: string; file: string; line: number }[] };
     testRatio: { testFilesCount: number; sourceFilesCount: number; ratioPercentage: number };
   }
   ```
3. **Scorecard UI Redesign ([`src/components/MetricsCard.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/MetricsCard.tsx)):**
   - Adds verifiable metric badges with color-coded status (green/emerald, amber, rose).
   - If circular dependencies are present, renders a prominent warning banner with an interactive expandable list of cycle chains.
   - Drill-down drawer displaying exact offending files and remediation suggestions.

---

### Issue #5: Multi-Format Export Suite (VitePress, Docusaurus, HTML Binder, PDF)
**GitHub Issue:** [#5](https://github.com/aaronwesthoff84/CodeWiki_Automatic_Git_Wiki_Engine/issues/5)  
**Labels:** `state:ready`, `agent:jules`, `area:multi-export`, `risk:low`, `enhancement`

#### Architectural Seams & Components
1. **Export Transformers (`src/lib/export/`):**
   - `vitepressExporter.ts`:
     - Packages `.vitepress/config.ts` with auto-generated sidebar and navbar.
     - Generates `index.md` home hero and individual markdown files for each section under `guide/`.
     - Packages `package.json` with VitePress dev dependencies.
   - `docusaurusExporter.ts`:
     - Packages `docusaurus.config.js` and `sidebars.js`.
     - Adds YAML frontmatter (`sidebar_position`, `id`, `title`) to markdown pages.
   - `htmlBinderExporter.ts`:
     - Compiles a single-file, zero-dependency `.html` bundle.
     - Inlines CSS styles, embedded SVG diagrams, client-side search index, and tab navigation script.
     - Works offline when opened from `file://`.
   - `pdfExporter.ts`:
     - Injects print stylesheet with `@page { margin: 1.5cm; }` and page-break rules (`page-break-before: always`).
     - Formats an executive cover page, table of contents, and high-resolution diagram renders.
2. **In-Browser Archive Packaging:**
   - Uses `jszip` to construct `.zip` files in memory and trigger instant download in [`ExportModal.tsx`](file:///F:/projects/CodeWiki_Automatic_Git_Wiki_Engine/src/components/ExportModal.tsx).
3. **Modal UI Enhancement:**
   - Upgrades `ExportModal.tsx` from a simple 2-tab view to an interactive 5-format export launcher with live preview and configuration switches.

---

### Issue #6: Jules CI/CD Automation & Comprehensive Test Suite Foundation
**GitHub Issue:** [#6](https://github.com/aaronwesthoff84/CodeWiki_Automatic_Git_Wiki_Engine/issues/6)  
**Labels:** `state:ready`, `agent:jules`, `area:jules-ci`, `risk:medium`, `enhancement`

#### Architectural Seams & Components
1. **Testing Infrastructure:**
   - Configures Vitest (`vitest`, `@vitest/coverage-v8`).
   - Installs `@total-typescript/shoehorn` for type-safe partial testing.
   - Adds `npm test` and `npm run test:coverage` scripts in `package.json`.
2. **Canonical Validation Command (`scripts/validate.ts`):**
   - Mode `ci`: runs `tsc --noEmit` and `vitest run`.
   - Mode `full`: runs `tsc --noEmit`, `vitest run`, and `vite build`.
   - Exits with first non-zero status code and prints structured diagnostics.
3. **Jules CI/CD Dispatch & PR Control Workflows:**
   - `.github/workflows/ci.yml`: Validates all incoming PRs against typechecks, unit tests, and production build.
   - `.github/workflows/jules-dispatch.yml`: Automated dispatch loop selecting ready issues (`state:ready` + `agent:jules`) with max concurrency of 2.
   - `.github/workflows/jules-pr-control.yml`: Manages label transitions, risk verification, and sequential merge gates.
4. **Hygiene & Contract Documentation:**
   - `AGENTS.md`: Outlines agent operational guidelines, local-first guarantees, and testing rules.
   - `.github/pull_request_template.md`: Enforces structured pull request descriptions.
   - `tests/hygiene.test.ts`: Initial Vitest hygiene test suite.

---

## 4. Jules CI/CD Workflow & Automation Requirements

### 4.1 Dispatcher Workflow (`.github/workflows/jules-dispatch.yml`)
```yaml
name: Jules Queue Dispatcher

on:
  issues:
    types: [labeled, unlabeled, opened, reopened]
  pull_request:
    types: [closed]
  workflow_dispatch:
  schedule:
    - cron: '*/15 * * * *'

permissions:
  issues: write
  pull-requests: write
  contents: read

concurrency:
  group: jules-dispatcher
  cancel-in-progress: false

jobs:
  dispatch:
    runs-on: ubuntu-latest
    if: github.repository_owner == 'aaronwesthoff84'
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - name: Reconcile and Dispatch Jules Tasks
        run: npx tsx scripts/automation/jules_dispatch.ts
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          JULES_PROJECT_TOKEN: ${{ secrets.JULES_PROJECT_TOKEN }}
          MAX_CONCURRENCY: "2"
```

### 4.2 Quality Gates & Diagnostic Reporting
- **Gate 1 (Compilation):** Zero TypeScript errors (`tsc --noEmit`).
- **Gate 2 (Unit Tests):** All Vitest suites pass with 100% success.
- **Gate 3 (Build Integrity):** Production Vite bundle compiles cleanly (`vite build`).
- **Gate 4 (Hygiene):** `tests/hygiene.test.ts` passes; no illegal `as any` type assertions in test code.
- **Diagnostics Artifact:** Every CI run captures build metrics, test timing logs, and bundle sizes in `diagnostics/ci-summary.json`.

### 4.3 Post-Merge Review Hook
Upon merge of any Jules pull request to `main`:
1. Executes `.github/workflows/codewiki-sync.yml` to refresh repository architecture docs.
2. Updates `.codewiki-state.json` with merge commit SHA.
3. Automatically transitions the associated issue to `closed` with a resolution audit comment.

---

## 5. Verification & Test Strategy

### 5.1 Automated Testing Matrix

| Test Suite File | Enhancement Target | Verification Seams & Invariants |
| :--- | :--- | :--- |
| `tests/hygiene.test.ts` | Jules CI/CD Foundation (Issue #6) | Verifies `AGENTS.md`, issue templates, PR template, and script invariants |
| `tests/monorepo.test.ts` | Monorepo AST Graphing (Issue #1) | Workspace parser tests (pnpm, yarn, npm), AST import extractor, circular package imports |
| `tests/diagrams.test.ts` | Mermaid Diagram Synthesis (Issue #2) | Syntax sanitizer (quoting, generics `~T~`, node partitioning), C4 generator, sequence generator |
| `tests/metrics.test.ts` | Architecture Health Scorecard (Issue #4) | Tarjan's SCC cycle detection, afferent/efferent coupling calculations, dead export detection |
| `tests/export.test.ts` | Multi-Format Export Suite (Issue #5) | VitePress config generation, Docusaurus sidebar generation, standalone HTML inlining & escaping |
| `tests/ci_sync.test.ts` | CI Action & Webhook Sync (Issue #3) | Git diff module mapper, HMAC-SHA256 webhook signature verification |

### 5.2 Matt Pocock `@total-typescript/shoehorn` Test Pattern
All test fixtures will construct partial `WikiData`, `GraphNode`, and `RepoMetadata` instances using `fromPartial`:

```ts
import { fromPartial } from '@total-typescript/shoehorn';
import { WikiData, GraphNode } from '../src/types';
import { detectCycles } from '../src/lib/metrics/circularDependencies';

describe('Tarjan SCC Cycle Detection', () => {
  it('detects 2-node circular import cycle without false positives', () => {
    const mockWiki = fromPartial<WikiData>({
      graphData: {
        nodes: [
          fromPartial<GraphNode>({ id: 'src/a.ts', path: 'src/a.ts' }),
          fromPartial<GraphNode>({ id: 'src/b.ts', path: 'src/b.ts' })
        ],
        links: [
          { source: 'src/a.ts', target: 'src/b.ts' },
          { source: 'src/b.ts', target: 'src/a.ts' }
        ]
      }
    });

    const cycles = detectCycles(mockWiki.graphData.links);
    expect(cycles).toHaveLength(1);
    expect(cycles[0]).toEqual(['src/a.ts', 'src/b.ts', 'src/a.ts']);
  });
});
```

### 5.3 Manual Verification Checklist
- [ ] **Monorepo Graphing:** Open a multi-package repo (e.g. Next.js or Babel); verify package cluster boxes render; test package filter dropdown.
- [ ] **Mermaid Diagrams:** Browse Architecture and Data Flow tabs; confirm dark-mode diagrams render; test Zoom and "Copy Mermaid" buttons.
- [ ] **Architecture Scorecard:** Review Scorecard tab; verify circular dependency warning banner; click metric to inspect findings drawer.
- [ ] **Multi-Format Export:** Open Export modal; download VitePress zip and run `npx vitepress build`; open standalone HTML file in browser offline and verify search.
- [ ] **CI Action & Webhook:** Dispatch test push event to webhook; confirm HMAC verification succeeds and returns 200 OK.

---

## 6. Phased Implementation Roadmap

1. **Phase 1: Review, Planning & Issue Creation (COMPLETE)**
   - Conducted deep codebase architecture review.
   - Created tracked GitHub Issues [#1](https://github.com/aaronwesthoff84/CodeWiki_Automatic_Git_Wiki_Engine/issues/1) through [#6](https://github.com/aaronwesthoff84/CodeWiki_Automatic_Git_Wiki_Engine/issues/6) with complete Jules automation standards and labels (`state:ready`, `agent:jules`, `area:*`, `risk:*`).
   - Authored this comprehensive `implementation_plan.md`.

2. **Phase 2: CI/CD Foundation, Test Harness & Standards (Issue #6)**
   - Install Vitest, `@vitest/coverage-v8`, and `@total-typescript/shoehorn`.
   - Implement `scripts/validate.ts` canonical validation script.
   - Author `.github/workflows/ci.yml`, `.github/workflows/jules-dispatch.yml`, `AGENTS.md`, and PR template.
   - Establish baseline passing test suite.

3. **Phase 3: AST Monorepo Engine (Issue #1) & Static Health Metrics (Issue #4)**
   - Implement workspace manifest parsers and AST static import extractor.
   - Implement Tarjan's SCC cycle detector and Martin instability index.
   - Update `DependencyGraph.tsx` with cluster views and `MetricsCard.tsx` with verified health indicators.

4. **Phase 4: Deterministic Mermaid Diagrams (Issue #2) & Multi-Format Exporters (Issue #5)**
   - Integrate `mermaid` with dark theme, syntax sanitizer, and React error boundary.
   - Implement AST C4, sequence, and class diagram generators.
   - Implement VitePress, Docusaurus, offline HTML binder, and executive PDF export suite.

5. **Phase 5: Continuous Action & Webhook Auto-Sync (Issue #3)**
   - Author `.github/workflows/codewiki-sync.yml` and `scripts/codewiki-sync.ts`.
   - Implement `/api/webhook/github` endpoint with HMAC-SHA256 signature verification.
   - Full regression and end-to-end verification.
