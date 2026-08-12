import { RepoRef, WikiData } from '../types';

export function parseGithubUrl(input: string): RepoRef | null {
  if (!input) return null;
  const trimmed = input.trim().replace(/\/+$/, '');

  // Handle full URL e.g. https://github.com/owner/repo or github.com/owner/repo
  const urlMatch = trimmed.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
  if (urlMatch) {
    return {
      owner: urlMatch[1],
      repo: urlMatch[2].replace(/\.git$/i, ''),
    };
  }

  // Handle owner/repo format
  const simpleMatch = trimmed.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (simpleMatch) {
    return {
      owner: simpleMatch[1],
      repo: simpleMatch[2].replace(/\.git$/i, ''),
    };
  }

  return null;
}

// Local Storage for Recent Wiki History
const SAVED_WIKIS_KEY = 'codewiki_saved_history_v1';
const GITHUB_TOKEN_KEY = 'codewiki_github_token';

export function getSavedGithubToken(): string {
  try {
    return localStorage.getItem(GITHUB_TOKEN_KEY) || '';
  } catch (_) {
    return '';
  }
}

export function saveGithubToken(token: string): void {
  try {
    localStorage.setItem(GITHUB_TOKEN_KEY, token.trim());
  } catch (_) {}
}

export function getSavedWikis(): WikiData[] {
  try {
    const raw = localStorage.getItem(SAVED_WIKIS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

export function saveWikiToHistory(wiki: WikiData): void {
  try {
    const existing = getSavedWikis();
    const filtered = existing.filter(
      (w) => `${w.repo.owner}/${w.repo.repo}`.toLowerCase() !== `${wiki.repo.owner}/${wiki.repo.repo}`.toLowerCase()
    );
    const updated = [wiki, ...filtered].slice(0, 15);
    localStorage.setItem(SAVED_WIKIS_KEY, JSON.stringify(updated));
  } catch (_) {}
}

export function exportWikiAsMarkdown(wiki: WikiData): string {
  let md = `# ${wiki.metadata.fullName} - CodeWiki Documentation\n\n`;
  md += `> ${wiki.metadata.description}\n\n`;
  md += `- **Stars**: ${wiki.metadata.stars.toLocaleString()}\n`;
  md += `- **Primary Language**: ${wiki.metadata.language}\n`;
  md += `- **Default Branch**: ${wiki.metadata.defaultBranch}\n`;
  md += `- **Generated On**: ${new Date(wiki.generatedAt).toLocaleDateString()}\n\n`;

  md += `--- \n\n## 💡 TL;DR & Architecture Summary\n\n${wiki.summary.tldr}\n\n`;
  md += `**Architecture Pattern**: ${wiki.summary.architectureType}\n\n`;

  md += `### Key Highlights\n`;
  wiki.summary.keyHighlights.forEach((h) => {
    md += `- ${h}\n`;
  });
  md += `\n`;

  md += `### Quality Scorecard\n`;
  wiki.summary.metrics.forEach((m) => {
    md += `- **${m.label}**: ${m.score}/100 - *${m.assessment}*\n`;
  });
  md += `\n---\n\n`;

  wiki.sections.forEach((sec) => {
    md += `## ${sec.title}\n\n`;
    if (sec.summary) {
      md += `*${sec.summary}*\n\n`;
    }
    md += `${sec.content}\n\n`;
    if (sec.keyPoints && sec.keyPoints.length > 0) {
      md += `**Key Takeaways:**\n`;
      sec.keyPoints.forEach((kp) => md += `- ${kp}\n`);
      md += `\n`;
    }
    md += `---\n\n`;
  });

  md += `*Generated automatically by CodeWiki AI Studio*\n`;
  return md;
}
