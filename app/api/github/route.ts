import { NextRequest, NextResponse } from 'next/server';
import { analyzeCodebase } from '@/lib/analysis/analyzer';

export const runtime = 'nodejs';
export const maxDuration = 60;

const IGNORED_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '__pycache__',
  '.pytest_cache', 'venv', 'env', '.venv', 'target', 'vendor',
  '.idea', '.vscode', 'coverage', '.nyc_output', 'out', '.cache',
  'public', 'assets', 'static', 'images', 'fonts', 'icons',
]);

const IGNORED_EXTENSIONS = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'svg', 'ico', 'webp', 'bmp',
  'woff', 'woff2', 'ttf', 'eot', 'otf', 'pdf', 'doc', 'docx',
  'zip', 'tar', 'gz', 'rar', '7z', 'mp4', 'mp3', 'avi', 'mov',
  'db', 'sqlite', 'lock', 'DS_Store', 'map', 'min.js', 'min.css',
  'chunk.js', 'bundle.js',
]);

const TEXT_EXTENSIONS = new Set([
  'js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs',
  'py', 'java', 'go', 'rs', 'rb', 'php', 'c', 'cpp', 'h', 'cs',
  'html', 'css', 'scss', 'sass', 'less',
  'json', 'yaml', 'yml', 'toml', 'xml', 'ini', 'conf',
  'md', 'mdx', 'txt', 'sh', 'bash', 'zsh',
  'sql', 'graphql', 'gql', 'proto',
  'env', 'gitignore', 'editorconfig', 'eslintrc', 'prettierrc',
  'Dockerfile', 'Makefile',
]);

const MAX_FILES = 100;         // reduced to be safer
const MAX_FILE_SIZE = 80000;   // 80KB per file
const FETCH_TIMEOUT = 15000;   // 15 seconds per request

// Fetch with timeout helper
async function fetchWithTimeout(url: string, options: RequestInit = {}, ms = FETCH_TIMEOUT) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (e: any) {
    clearTimeout(timer);
    if (e.name === 'AbortError') throw new Error('Request timed out — try a smaller repository');
    throw e;
  }
}

function shouldIncludeFile(path: string): boolean {
  const parts = path.split('/');
  // Skip ignored directories
  if (parts.some(p => IGNORED_DIRS.has(p))) return false;
  const filename = parts[parts.length - 1];
  if (!filename) return false;
  // Skip hidden files except useful ones
  if (filename.startsWith('.') && !['env', 'gitignore', 'editorconfig', 'eslintrc', 'prettierrc', 'babelrc', 'dockerignore'].some(n => filename.includes(n))) return false;
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  if (IGNORED_EXTENSIONS.has(ext)) return false;
  // Only text files
  return TEXT_EXTENSIONS.has(ext) || TEXT_EXTENSIONS.has(filename);
}

// Priority score — important files first
function filePriority(path: string): number {
  const name = path.split('/').pop() || '';
  if (['package.json', 'requirements.txt', 'pom.xml', 'go.mod', 'Cargo.toml', 'composer.json', 'Gemfile'].includes(name)) return 100;
  if (['Dockerfile', 'docker-compose.yml', '.env.example', 'README.md'].includes(name)) return 90;
  if (name.endsWith('.config.js') || name.endsWith('.config.ts')) return 80;
  if (path.includes('/routes/') || path.includes('/controllers/') || path.includes('/api/')) return 70;
  if (path.includes('/models/') || path.includes('/services/') || path.includes('/middleware/')) return 65;
  if (path.split('/').length <= 2) return 60; // root files
  return 10;
}

const EXT_TO_LANG: Record<string, string> = {
  js: 'JavaScript', jsx: 'JavaScript', ts: 'TypeScript', tsx: 'TypeScript',
  mjs: 'JavaScript', cjs: 'JavaScript',
  py: 'Python', java: 'Java', go: 'Go', rs: 'Rust',
  rb: 'Ruby', php: 'PHP', cs: 'C#', cpp: 'C++', c: 'C',
  html: 'HTML', css: 'CSS', scss: 'SCSS', sql: 'SQL',
  graphql: 'GraphQL', yaml: 'YAML', json: 'JSON', sh: 'Shell',
};

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) return NextResponse.json({ error: 'No URL provided' }, { status: 400 });

    const match = url.match(/github\.com\/([^/?\s#]+)\/([^/?\s#]+)/);
    if (!match) {
      return NextResponse.json({ error: 'Invalid GitHub URL. Example: https://github.com/username/repo' }, { status: 400 });
    }

    const owner = match[1];
    const repoRaw = match[2].replace(/\.git$/, '');

    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'CodeIntel-App/1.0',
    };
    if (process.env.GITHUB_TOKEN) {
      headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    // Step 1: Get repo info (fast)
    const repoRes = await fetchWithTimeout(
      `https://api.github.com/repos/${owner}/${repoRaw}`,
      { headers }, 10000
    );

    if (repoRes.status === 404) {
      return NextResponse.json({ error: `Repository "${owner}/${repoRaw}" not found. Make sure it's public.` }, { status: 404 });
    }
    if (repoRes.status === 403 || repoRes.status === 429) {
      return NextResponse.json({ error: 'GitHub rate limit reached. Wait a minute and try again.' }, { status: 429 });
    }
    if (!repoRes.ok) {
      return NextResponse.json({ error: `GitHub API error (${repoRes.status})` }, { status: 500 });
    }

    const repoData = await repoRes.json();
    const branch = repoData.default_branch || 'main';
    const projectName = repoData.name || repoRaw;

    // Step 2: Get file tree (one API call — very fast)
    const treeRes = await fetchWithTimeout(
      `https://api.github.com/repos/${owner}/${repoRaw}/git/trees/${branch}?recursive=1`,
      { headers }, 15000
    );

    if (!treeRes.ok) {
      return NextResponse.json({ error: 'Could not read repository file tree. It may be too large or empty.' }, { status: 500 });
    }

    const treeData = await treeRes.json();

    if (!treeData.tree || treeData.tree.length === 0) {
      return NextResponse.json({ error: 'Repository appears to be empty.' }, { status: 400 });
    }

    // Step 3: Filter + prioritize files
    const allFiles: Array<{ path: string; url: string; size: number }> = treeData.tree
      .filter((item: any) => item.type === 'blob' && item.path && shouldIncludeFile(item.path) && (item.size || 0) < MAX_FILE_SIZE)
      .map((item: any) => ({ path: item.path, url: item.url, size: item.size || 0 }))
      .sort((a: any, b: any) => filePriority(b.path) - filePriority(a.path))
      .slice(0, MAX_FILES);

    if (allFiles.length === 0) {
      return NextResponse.json({ error: 'No readable source files found in this repository.' }, { status: 400 });
    }

    // Step 4: Fetch file contents in parallel batches (fast!)
    const files: Record<string, string> = {};
    const languages: Record<string, number> = {};
    const BATCH_SIZE = 20;

    for (let i = 0; i < allFiles.length; i += BATCH_SIZE) {
      const batch = allFiles.slice(i, i + BATCH_SIZE);
      await Promise.allSettled(
        batch.map(async (file) => {
          try {
            const res = await fetchWithTimeout(file.url, {
              headers: { ...headers, 'Accept': 'application/vnd.github.v3.raw' },
            }, 8000);
            if (!res.ok) return;
            const content = await res.text();
            if (content.includes('\x00')) return; // skip binary
            files[file.path] = content;
            const ext = file.path.split('.').pop()?.toLowerCase() || '';
            const lang = EXT_TO_LANG[ext];
            if (lang) languages[lang] = (languages[lang] || 0) + content.length;
          } catch { /* skip failed files */ }
        })
      );
    }

    if (Object.keys(files).length === 0) {
      return NextResponse.json({ error: 'Could not read any files. GitHub may be rate limiting. Try again in a minute.' }, { status: 500 });
    }

    // Step 5: Analyze
    const result = await analyzeCodebase(files, projectName, languages);

    // Enrich with GitHub metadata
    const stars = repoData.stargazers_count;
    if (stars !== undefined) {
      result.summary += ` ⭐ ${stars.toLocaleString()} GitHub stars.`;
    }

    // Return both result AND files (for code preview)
    return NextResponse.json({ result, files });

  } catch (error: any) {
    console.error('GitHub fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch repository. Try a different repo or upload a ZIP.' },
      { status: 500 }
    );
  }
}
