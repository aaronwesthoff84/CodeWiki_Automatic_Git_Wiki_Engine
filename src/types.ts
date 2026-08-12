export interface RepoRef {
  owner: string;
  repo: string;
  branch?: string;
}

export interface RepoMetadata {
  owner: string;
  repo: string;
  name: string;
  fullName: string;
  description: string;
  stars: number;
  forks: number;
  openIssues: number;
  defaultBranch: string;
  language: string;
  topics: string[];
  updatedAt: string;
  license?: string;
  sizeKb: number;
}

export interface FileNode {
  path: string;
  name: string;
  type: 'file' | 'dir';
  size?: number;
  sha?: string;
  children?: FileNode[];
  content?: string;
}

export interface DependencyInfo {
  name: string;
  version: string;
  category: 'production' | 'dev' | 'peer';
  description?: string;
}

export interface TechStackSummary {
  languages: { name: string; percentage: number; color?: string }[];
  frameworks: string[];
  tools: string[];
  dependencies: DependencyInfo[];
}

export interface ArchitectureMetric {
  label: string;
  score: number; // 0 - 100
  assessment: string;
  status: 'excellent' | 'good' | 'moderate' | 'needs_improvement';
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'root' | 'dir' | 'file' | 'module';
  fileType?: string;
  childrenCount?: number;
  path: string;
}

export interface GraphLink {
  source: string;
  target: string;
  relationship?: string;
}

export interface WikiSection {
  id: string;
  title: string;
  slug: string;
  iconName: string;
  content: string; // Markdown
  summary?: string;
  keyPoints?: string[];
  lastUpdated?: string;
}

export interface WikiData {
  repo: RepoRef;
  metadata: RepoMetadata;
  sections: WikiSection[];
  summary: {
    tldr: string;
    architectureType: string;
    keyHighlights: string[];
    metrics: ArchitectureMetric[];
  };
  techStack: TechStackSummary;
  generatedAt: string;
  graphData: {
    nodes: GraphNode[];
    links: GraphLink[];
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  referencedFiles?: string[];
}
