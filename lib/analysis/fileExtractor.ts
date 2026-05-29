export interface ExtractedFiles {
  files: Record<string, string>;
  fileCount: number;
  totalSize: number;
  structure: FileNode;
  languages: Record<string, number>;
}

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
  size?: number;
  extension?: string;
}

const IGNORED_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '__pycache__',
  '.pytest_cache', 'venv', 'env', '.venv', 'target', 'vendor',
  '.idea', '.vscode', 'coverage', '.nyc_output', 'out', '.cache',
  'public/build', 'static/build',
]);

const IGNORED_EXTENSIONS = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'svg', 'ico', 'webp', 'bmp',
  'woff', 'woff2', 'ttf', 'eot', 'otf',
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
  'zip', 'tar', 'gz', 'rar', '7z',
  'mp4', 'mp3', 'avi', 'mov', 'webm',
  'db', 'sqlite', 'lock', 'DS_Store',
]);

const TEXT_EXTENSIONS = new Set([
  'js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs',
  'py', 'java', 'go', 'rs', 'rb', 'php', 'c', 'cpp', 'h', 'cs',
  'html', 'css', 'scss', 'sass', 'less',
  'json', 'yaml', 'yml', 'toml', 'xml', 'ini', 'conf', 'config',
  'md', 'mdx', 'txt', 'sh', 'bash', 'zsh',
  'env', 'gitignore', 'gitattributes', 'editorconfig',
  'sql', 'graphql', 'gql', 'proto',
  'Dockerfile', 'Makefile', 'Jenkinsfile',
]);

export async function extractFromZip(file: File): Promise<ExtractedFiles> {
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(file);

  const files: Record<string, string> = {};
  const promises: Promise<void>[] = [];

  zip.forEach((relativePath, zipEntry) => {
    if (zipEntry.dir) return;

    const parts = relativePath.split('/');
    // Skip ignored directories
    if (parts.some(p => IGNORED_DIRS.has(p))) return;

    const filename = parts[parts.length - 1];
    const ext = filename.split('.').pop()?.toLowerCase() || '';

    if (IGNORED_EXTENSIONS.has(ext)) return;
    if (filename.startsWith('.') && !['env', 'gitignore', 'editorconfig'].some(n => filename.includes(n))) return;

    // Only process text files
    if (!TEXT_EXTENSIONS.has(ext) && !TEXT_EXTENSIONS.has(filename)) return;

    promises.push(
      zipEntry.async('string').then(content => {
        // Skip very large files
        if (content.length > 500000) return;
        // Normalize path (remove top-level folder from zip)
        const normalizedPath = parts.slice(1).join('/') || relativePath;
        files[normalizedPath] = content;
      }).catch(() => {})
    );
  });

  await Promise.all(promises);
  return buildResult(files);
}

export function extractFromText(code: string, language?: string): ExtractedFiles {
  const filename = language ? `main.${language}` : detectLanguage(code);
  return buildResult({ [filename]: code });
}

function detectLanguage(code: string): string {
  const trimmed = code.trim();

  // Java — check BEFORE Python (both use 'import')
  if (
    /^(public\s+class|class\s+\w+\s*(extends|implements|\{))/m.test(trimmed) ||
    /import\s+java\./m.test(trimmed) ||
    /System\.out\.print|@Override|public\s+static\s+void\s+main/m.test(trimmed)
  ) return 'Main.java';

  // C#
  if (/using\s+System|namespace\s+\w+|Console\.Write/m.test(trimmed)) return 'Main.cs';

  // Go
  if (/^package\s+\w+|^func\s+\w+\s*\(/m.test(trimmed)) return 'main.go';

  // Rust
  if (/^fn\s+main\s*\(\)|use\s+std::/m.test(trimmed)) return 'main.rs';

  // PHP
  if (/<\?php/i.test(trimmed)) return 'main.php';

  // Ruby
  if (/^require\s+['"]|^\s*def\s+\w+\s*$|\.each\s+do\s*\|/m.test(trimmed)) return 'main.rb';

  // Python
  if (
    /^def\s+\w+\s*\(|^class\s+\w+.*:/m.test(trimmed) ||
    (/^from\s+\w+\s+import|^import\s+\w+$/m.test(trimmed) && !/import\s+java\./m.test(trimmed))
  ) return 'main.py';

  // TypeScript
  if (/:\s*(string|number|boolean|any|void)\b|interface\s+\w+\s*\{/m.test(trimmed)) return 'main.ts';

  return 'main.js';
}

function buildResult(files: Record<string, string>): ExtractedFiles {
  const languages: Record<string, number> = {};
  let totalSize = 0;

  for (const [path, content] of Object.entries(files)) {
    const ext = path.split('.').pop()?.toLowerCase() || 'unknown';
    const langMap: Record<string, string> = {
      js: 'JavaScript', jsx: 'JavaScript', ts: 'TypeScript', tsx: 'TypeScript',
      py: 'Python', java: 'Java', go: 'Go', rs: 'Rust', rb: 'Ruby',
      php: 'PHP', cs: 'C#', cpp: 'C++', c: 'C', html: 'HTML', css: 'CSS',
      scss: 'SCSS', sql: 'SQL', graphql: 'GraphQL', yaml: 'YAML', json: 'JSON',
    };
    const lang = langMap[ext] || ext.toUpperCase();
    languages[lang] = (languages[lang] || 0) + content.length;
    totalSize += content.length;
  }

  const structure = buildFileTree(Object.keys(files));

  return {
    files,
    fileCount: Object.keys(files).length,
    totalSize,
    structure,
    languages,
  };
}

function buildFileTree(paths: string[]): FileNode {
  const root: FileNode = { name: 'root', path: '', type: 'directory', children: [] };

  for (const path of paths.sort()) {
    const parts = path.split('/');
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const currentPath = parts.slice(0, i + 1).join('/');

      if (isFile) {
        const ext = part.split('.').pop()?.toLowerCase();
        current.children!.push({ name: part, path: currentPath, type: 'file', extension: ext });
      } else {
        let dir = current.children!.find(c => c.name === part && c.type === 'directory');
        if (!dir) {
          dir = { name: part, path: currentPath, type: 'directory', children: [] };
          current.children!.push(dir);
        }
        current = dir;
      }
    }
  }

  return root;
}
