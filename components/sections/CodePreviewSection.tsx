'use client';
import React, { useState, useMemo, useCallback } from 'react';
import { Search, FileCode2, ChevronRight, ChevronDown, Folder, FolderOpen, Copy, Check, X } from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamically import CodeMirror to avoid SSR issues
const CodeMirror = dynamic(() => import('@uiw/react-codemirror'), { ssr: false });

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
  extension?: string;
}

interface Props {
  files: Record<string, string>;
}

// Extension → language display name
const EXT_LANG: Record<string, string> = {
  js: 'JavaScript', jsx: 'JavaScript', ts: 'TypeScript', tsx: 'TypeScript',
  mjs: 'JavaScript', cjs: 'JavaScript', py: 'Python', java: 'Java',
  go: 'Go', rs: 'Rust', rb: 'Ruby', php: 'PHP', cs: 'C#',
  cpp: 'C++', c: 'C', html: 'HTML', css: 'CSS', scss: 'SCSS',
  sass: 'SCSS', json: 'JSON', yaml: 'YAML', yml: 'YAML',
  toml: 'TOML', xml: 'XML', sql: 'SQL', graphql: 'GraphQL',
  md: 'Markdown', mdx: 'Markdown', sh: 'Shell', bash: 'Shell',
  Dockerfile: 'Docker', Makefile: 'Makefile', env: 'ENV',
};

// Extension → color dot
const EXT_COLOR: Record<string, string> = {
  js: '#f7df1e', jsx: '#61dafb', ts: '#3178c6', tsx: '#61dafb',
  py: '#3776ab', java: '#ed8b00', go: '#00add8', rs: '#ce4119',
  rb: '#cc342d', php: '#777bb4', cs: '#9b4f96', cpp: '#00599c',
  html: '#e44d26', css: '#563d7c', scss: '#cc6699', json: '#4f9cf9',
  yaml: '#cb171e', yml: '#cb171e', sql: '#336791', md: '#8892aa',
  sh: '#3ecf8e', Dockerfile: '#2496ed',
};

function buildTree(paths: string[]): FileNode {
  const root: FileNode = { name: 'root', path: '', type: 'directory', children: [] };
  for (const path of paths.sort()) {
    const parts = path.split('/');
    let current = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const currentPath = parts.slice(0, i + 1).join('/');
      if (isFile) {
        const ext = part.includes('.') ? part.split('.').pop()?.toLowerCase() : part;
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

function FileTreeNode({
  node, selectedPath, onSelect, depth = 0, defaultOpen = false,
}: {
  node: FileNode; selectedPath: string; onSelect: (path: string) => void; depth?: number; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen || depth === 0);
  const color = node.extension ? (EXT_COLOR[node.extension] || '#8892aa') : '#8892aa';

  if (node.type === 'directory') {
    if (node.name === 'root') {
      return (
        <div>
          {node.children?.map(child => (
            <FileTreeNode key={child.path} node={child} selectedPath={selectedPath} onSelect={onSelect} depth={0} defaultOpen={depth === 0} />
          ))}
        </div>
      );
    }
    return (
      <div>
        <div
          onClick={() => setOpen(!open)}
          style={{
            display: 'flex', alignItems: 'center', gap: '4px',
            padding: `4px 8px 4px ${8 + depth * 14}px`,
            cursor: 'pointer', borderRadius: '6px',
            color: 'var(--text-secondary)', fontSize: '13px',
            transition: 'background 0.1s',
            userSelect: 'none',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          {open ? <ChevronDown size={13} style={{ flexShrink: 0 }} /> : <ChevronRight size={13} style={{ flexShrink: 0 }} />}
          {open
            ? <FolderOpen size={14} style={{ color: '#f5a623', flexShrink: 0 }} />
            : <Folder size={14} style={{ color: '#f5a623', flexShrink: 0 }} />}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{node.name}</span>
        </div>
        {open && node.children?.map(child => (
          <FileTreeNode key={child.path} node={child} selectedPath={selectedPath} onSelect={onSelect} depth={depth + 1} />
        ))}
      </div>
    );
  }

  const isSelected = selectedPath === node.path;
  return (
    <div
      onClick={() => onSelect(node.path)}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: `4px 8px 4px ${8 + depth * 14 + 18}px`,
        cursor: 'pointer', borderRadius: '6px', fontSize: '12px',
        background: isSelected ? 'var(--accent-dim)' : 'transparent',
        color: isSelected ? 'var(--accent)' : 'var(--text-secondary)',
        transition: 'background 0.1s', userSelect: 'none',
        border: isSelected ? '1px solid rgba(79,156,249,0.2)' : '1px solid transparent',
      }}
      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--surface-2)'; }}
      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
    >
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, flexShrink: 0 }} />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{node.name}</span>
    </div>
  );
}

async function getLanguageExtension(ext: string) {
  switch (ext) {
    case 'js': case 'jsx': case 'mjs': case 'cjs': {
      const { javascript } = await import('@codemirror/lang-javascript');
      return javascript({ jsx: ext === 'jsx' });
    }
    case 'ts': case 'tsx': {
      const { javascript } = await import('@codemirror/lang-javascript');
      return javascript({ typescript: true, jsx: ext === 'tsx' });
    }
    case 'py': {
      const { python } = await import('@codemirror/lang-python');
      return python();
    }
    case 'java': {
      const { java } = await import('@codemirror/lang-java');
      return java();
    }
    case 'rs': {
      const { rust } = await import('@codemirror/lang-rust');
      return rust();
    }
    case 'css': case 'scss': case 'sass': case 'less': {
      const { css } = await import('@codemirror/lang-css');
      return css();
    }
    case 'html': case 'htm': {
      const { html } = await import('@codemirror/lang-html');
      return html();
    }
    case 'json': {
      const { json } = await import('@codemirror/lang-json');
      return json();
    }
    case 'md': case 'mdx': {
      const { markdown } = await import('@codemirror/lang-markdown');
      return markdown();
    }
    default:
      return null;
  }
}

export function CodePreviewSection({ files }: Props) {
  const [selectedPath, setSelectedPath] = useState<string>(() => {
    // Default to package.json or first file
    const preferred = ['package.json', 'README.md', 'requirements.txt', 'main.py', 'index.ts', 'index.js', 'app.py'];
    for (const p of preferred) {
      if (files[p]) return p;
    }
    return Object.keys(files)[0] || '';
  });
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);
  const [langExtensions, setLangExtensions] = useState<any[]>([]);

  const tree = useMemo(() => buildTree(Object.keys(files)), [files]);

  const filteredFiles = useMemo(() => {
    if (!search.trim()) return null;
    return Object.keys(files).filter(f => f.toLowerCase().includes(search.toLowerCase())).slice(0, 50);
  }, [files, search]);

  const selectedContent = files[selectedPath] || '';
  const selectedExt = selectedPath.includes('.') ? selectedPath.split('.').pop()?.toLowerCase() || '' : selectedPath.split('/').pop() || '';
  const langName = EXT_LANG[selectedExt] || selectedExt.toUpperCase() || 'Plain Text';
  const dotColor = EXT_COLOR[selectedExt] || '#8892aa';
  const lineCount = selectedContent.split('\n').length;

  const handleSelect = useCallback(async (path: string) => {
    setSelectedPath(path);
    const ext = path.includes('.') ? path.split('.').pop()?.toLowerCase() || '' : '';
    const lang = await getLanguageExtension(ext);
    setLangExtensions(lang ? [lang] : []);
  }, []);

  // Load language on mount for default file
  React.useEffect(() => {
    handleSelect(selectedPath);
  }, []); // eslint-disable-line

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalFiles = Object.keys(files).length;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0', height: 'calc(100vh - 200px)', minHeight: '600px' }}>
      <div style={{ display: 'flex', height: '100%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>

        {/* LEFT: File Tree */}
        <div style={{ width: '260px', flexShrink: 0, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Tree header */}
          <div style={{ padding: '12px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
              Files ({totalFiles})
            </div>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <Search size={13} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                placeholder="Search files..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%', background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: '6px', padding: '6px 8px 6px 28px', fontSize: '12px',
                  color: 'var(--text-primary)', outline: 'none', fontFamily: 'inherit',
                }}
              />
              {search && (
                <X size={13} onClick={() => setSearch('')} style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', cursor: 'pointer' }} />
              )}
            </div>
          </div>

          {/* Tree / Search results */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {filteredFiles ? (
              filteredFiles.length === 0 ? (
                <div style={{ padding: '16px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>No files found</div>
              ) : (
                filteredFiles.map(path => {
                  const name = path.split('/').pop() || path;
                  const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() || '' : '';
                  const color = EXT_COLOR[ext] || '#8892aa';
                  const isSelected = selectedPath === path;
                  return (
                    <div
                      key={path}
                      onClick={() => { handleSelect(path); setSearch(''); }}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: '6px', padding: '6px 8px',
                        borderRadius: '6px', cursor: 'pointer', marginBottom: '2px',
                        background: isSelected ? 'var(--accent-dim)' : 'transparent',
                        border: isSelected ? '1px solid rgba(79,156,249,0.2)' : '1px solid transparent',
                      }}
                    >
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, flexShrink: 0, marginTop: '4px' }} />
                      <div>
                        <div style={{ fontSize: '12px', color: isSelected ? 'var(--accent)' : 'var(--text-primary)', fontWeight: 500 }}>{name}</div>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'DM Mono, monospace' }}>{path}</div>
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              <FileTreeNode node={tree} selectedPath={selectedPath} onSelect={handleSelect} defaultOpen={true} />
            )}
          </div>
        </div>

        {/* RIGHT: Code Editor */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          {/* File tab bar */}
          {selectedPath ? (
            <>
              <div style={{ padding: '0 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px', height: '44px', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
                  <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {selectedPath}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{langName}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{lineCount} lines</span>
                  <button
                    onClick={handleCopy}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '5px',
                      padding: '4px 10px', borderRadius: '6px', fontSize: '12px',
                      background: 'var(--surface-2)', border: '1px solid var(--border)',
                      color: copied ? 'var(--green)' : 'var(--text-secondary)',
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Code viewer */}
              <div style={{ flex: 1, overflow: 'auto' }}>
                <CodeMirror
                  value={selectedContent}
                  extensions={langExtensions}
                  editable={false}
                  basicSetup={{
                    lineNumbers: true,
                    foldGutter: true,
                    highlightActiveLineGutter: false,
                    highlightActiveLine: false,
                    syntaxHighlighting: true,
                  }}
                  theme="dark"
                  style={{ height: '100%', fontSize: '13px', fontFamily: 'DM Mono, Fira Code, monospace' }}
                />
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '12px' }}>
              <FileCode2 size={40} style={{ color: 'var(--text-muted)' }} />
              <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Select a file to view its contents</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
