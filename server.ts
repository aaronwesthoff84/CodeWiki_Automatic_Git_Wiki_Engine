import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper to fetch GitHub data with optional user token
async function fetchGithubApi(endpoint: string, userToken?: string) {
  const headers: Record<string, string> = {
    "Accept": "application/vnd.github.v3+json",
    "User-Agent": "CodeWiki-App",
  };
  if (userToken) {
    headers["Authorization"] = `Bearer ${userToken}`;
  }

  const res = await fetch(`https://api.github.com/${endpoint}`, { headers });
  if (!res.ok) {
    const errorText = await res.text();
    let parsedMessage = errorText;
    try {
      const errObj = JSON.parse(errorText);
      parsedMessage = errObj.message || errorText;
    } catch (_) {}
    throw new Error(`GitHub API error (${res.status}): ${parsedMessage}`);
  }
  return res.json();
}

// Fetch file raw content from GitHub
async function fetchFileContent(owner: string, repo: string, pathStr: string, branch: string, userToken?: string) {
  try {
    const data = await fetchGithubApi(`repos/${owner}/${repo}/contents/${encodeURIComponent(pathStr)}?ref=${branch}`, userToken);
    if (data.content && data.encoding === 'base64') {
      return Buffer.from(data.content, 'base64').toString('utf-8');
    }
    return '';
  } catch (err) {
    return '';
  }
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

// Fetch repository basic info and tree structure
app.post("/api/repo/fetch", async (req, res) => {
  try {
    const { owner, repo, token } = req.body;
    if (!owner || !repo) {
      return res.status(400).json({ error: "Missing repository owner or name" });
    }

    // 1. Fetch repo metadata
    const repoMeta = await fetchGithubApi(`repos/${owner}/${repo}`, token);
    const defaultBranch = repoMeta.default_branch || 'main';

    // 2. Fetch git tree (recursive)
    let treeData: any = null;
    try {
      treeData = await fetchGithubApi(`repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`, token);
    } catch (e) {
      // Fallback non-recursive contents
      treeData = { tree: [] };
    }

    // 3. Try fetching key manifest & documentation files
    const readmeContent = await fetchFileContent(owner, repo, 'README.md', defaultBranch, token) ||
                          await fetchFileContent(owner, repo, 'readme.md', defaultBranch, token);
    
    const packageJsonContent = await fetchFileContent(owner, repo, 'package.json', defaultBranch, token);
    const cargoTomlContent = await fetchFileContent(owner, repo, 'Cargo.toml', defaultBranch, token);
    const pyprojectContent = await fetchFileContent(owner, repo, 'pyproject.toml', defaultBranch, token);
    const goModContent = await fetchFileContent(owner, repo, 'go.mod', defaultBranch, token);

    res.json({
      metadata: {
        owner: repoMeta.owner.login,
        repo: repoMeta.name,
        name: repoMeta.name,
        fullName: repoMeta.full_name,
        description: repoMeta.description || 'No description provided.',
        stars: repoMeta.stargazers_count,
        forks: repoMeta.forks_count,
        openIssues: repoMeta.open_issues_count,
        defaultBranch,
        language: repoMeta.language || 'TypeScript',
        topics: repoMeta.topics || [],
        updatedAt: repoMeta.updated_at,
        license: repoMeta.license?.spdx_id,
        sizeKb: repoMeta.size,
      },
      tree: treeData.tree || [],
      manifests: {
        readme: readmeContent,
        packageJson: packageJsonContent,
        cargoToml: cargoTomlContent,
        pyproject: pyprojectContent,
        goMod: goModContent,
      }
    });
  } catch (err: any) {
    console.error("Error fetching repository:", err);
    res.status(500).json({ error: err.message || "Failed to fetch GitHub repository" });
  }
});

// Dynamic AI Wiki Generation via Gemini
app.post("/api/wiki/generate", async (req, res) => {
  try {
    const { owner, repo, metadata, tree, manifests } = req.body;

    if (!owner || !repo) {
      return res.status(400).json({ error: "Repository info is required" });
    }

    // Prepare context sample from tree (top 150 items)
    const filePaths = (tree || [])
      .filter((item: any) => item.type === 'blob' || item.type === 'tree')
      .slice(0, 180)
      .map((item: any) => `${item.type === 'tree' ? '[DIR] ' : '[FILE] '}${item.path}`);

    const promptText = `You are CodeWiki AI, an expert software architect and technical documentation engine.
You are tasked with dynamically building a comprehensive, production-grade, multi-page Wiki for the GitHub repository "${owner}/${repo}".

Repository Metadata:
- Description: ${metadata?.description || ''}
- Primary Language: ${metadata?.language || 'Unknown'}
- Topics: ${(metadata?.topics || []).join(', ')}
- Stars: ${metadata?.stars || 0}
- Default Branch: ${metadata?.defaultBranch || 'main'}

Key Manifest Files Preview:
${manifests?.packageJson ? `\n--- package.json ---\n${manifests.packageJson.slice(0, 2000)}` : ''}
${manifests?.cargoToml ? `\n--- Cargo.toml ---\n${manifests.cargoToml.slice(0, 1500)}` : ''}
${manifests?.pyproject ? `\n--- pyproject.toml ---\n${manifests.pyproject.slice(0, 1500)}` : ''}
${manifests?.goMod ? `\n--- go.mod ---\n${manifests.goMod.slice(0, 1000)}` : ''}
${manifests?.readme ? `\n--- README.md Summary ---\n${manifests.readme.slice(0, 2500)}` : ''}

Directory & File Tree (Sample):
${filePaths.join('\n')}

INSTRUCTIONS:
1. Generate an exhaustive, well-structured, 6-section Wiki formatted in clean Markdown.
2. Sections to build:
   - "overview": Executive Summary, Core Value Proposition, Tech Stack Overview & Key Strengths.
   - "architecture": Architectural Blueprint, Component Hierarchy, Folder Organization & Design Patterns.
   - "modules": Core Subsystems, Key Packages/Folders, Entry Point Breakdown, and Module Responsibilities.
   - "dependencies": Dependency Ecosystem Analysis, Critical Libraries, Build & Dev Tooling Breakdown.
   - "getting-started": Quick Start, Environment Setup, Prerequisites, Run Commands, Testing & Build Pipelines.
   - "data-flow": Step-by-Step Data Flow, Request/Lifecycle Tracing, Key State Transitions.
3. Provide quantitative architecture quality metrics (0 to 100) and an assessment for:
   - Modularity
   - Documentation Quality
   - Technology Stack Modernity
   - Maintainability
4. Extract tech stack dependencies with category (production, dev, peer) and purpose.
5. Create graph data nodes and links for directory & component visualization.

Return ONLY a strict JSON object matching this schema. Do not wrap in markdown quotes if possible, but valid JSON is required.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.OBJECT,
              properties: {
                tldr: { type: Type.STRING },
                architectureType: { type: Type.STRING },
                keyHighlights: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                metrics: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      score: { type: Type.NUMBER },
                      assessment: { type: Type.STRING },
                      status: { type: Type.STRING },
                    },
                    required: ["label", "score", "assessment", "status"],
                  },
                },
              },
              required: ["tldr", "architectureType", "keyHighlights", "metrics"],
            },
            techStack: {
              type: Type.OBJECT,
              properties: {
                frameworks: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                tools: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                dependencies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      version: { type: Type.STRING },
                      category: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ["name", "version", "category", "description"],
                  },
                },
              },
              required: ["frameworks", "tools", "dependencies"],
            },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  slug: { type: Type.STRING },
                  iconName: { type: Type.STRING },
                  content: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  keyPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["id", "title", "slug", "iconName", "content", "summary"],
              },
            },
            graphData: {
              type: Type.OBJECT,
              properties: {
                nodes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      label: { type: Type.STRING },
                      type: { type: Type.STRING },
                      fileType: { type: Type.STRING },
                      path: { type: Type.STRING },
                    },
                    required: ["id", "label", "type", "path"],
                  },
                },
                links: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      source: { type: Type.STRING },
                      target: { type: Type.STRING },
                      relationship: { type: Type.STRING },
                    },
                    required: ["source", "target"],
                  },
                },
              },
              required: ["nodes", "links"],
            },
          },
          required: ["summary", "techStack", "sections", "graphData"],
        },
      },
    });

    const wikiResult = JSON.parse(response.text || '{}');
    res.json(wikiResult);
  } catch (err: any) {
    console.error("Error generating AI wiki:", err);
    res.status(500).json({ error: err.message || "Failed to generate AI wiki" });
  }
});

// Explain a specific file
app.post("/api/file/explain", async (req, res) => {
  try {
    const { filePath, content, owner, repo } = req.body;
    if (!filePath) {
      return res.status(400).json({ error: "filePath is required" });
    }

    const prompt = `Analyze this code file from the GitHub repository "${owner}/${repo}":
Path: ${filePath}

File Content (or preview):
\`\`\`
${(content || '').slice(0, 4000)}
\`\`\`

Provide:
1. Executive summary of the file's primary responsibility.
2. Key functions, exported classes/interfaces, or components defined here.
3. Dependencies and imports used.
4. Role in the overall architecture.

Format your response in crisp Markdown with headers and bullet points.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    res.json({ explanation: response.text });
  } catch (err: any) {
    console.error("Error explaining file:", err);
    res.status(500).json({ error: err.message || "Failed to analyze file" });
  }
});

// Interactive AI Q&A Chat Assistant for the Repository
app.post("/api/wiki/ask", async (req, res) => {
  try {
    const { question, owner, repo, wikiContext, history } = req.body;
    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    const systemInstruction = `You are CodeWiki AI, a friendly and highly capable software architect assistant specializing in the GitHub repository "${owner}/${repo}".
Answer the user's questions clearly, concisely, and accurately based on codebase architecture, structure, and best practices.
Use code blocks where helpful, reference specific folder or file paths when applicable, and offer clear developer guidance.`;

    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const chat = ai.chats.create({
      model: "gemini-3.6-flash",
      config: {
        systemInstruction,
      },
      history: formattedHistory,
    });

    const userPrompt = `[Context for Repo ${owner}/${repo}]:
TLDR: ${wikiContext?.tldr || ''}
Architecture: ${wikiContext?.architectureType || ''}

User Question: ${question}`;

    const response = await chat.sendMessage({ message: userPrompt });

    res.json({ answer: response.text });
  } catch (err: any) {
    console.error("Error in AI Q&A chat:", err);
    res.status(500).json({ error: err.message || "Failed to get AI answer" });
  }
});

// ----------------------------------------------------
// VITE / STATIC SERVING
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CodeWiki Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
