'use client';
import React, { useState, useRef, useCallback } from 'react';
import { Upload, Link2, Code2, FileArchive, ArrowRight, Loader2 } from 'lucide-react';
import { extractFromZip, extractFromText } from '@/lib/analysis/fileExtractor';

interface Props {
  onAnalysisComplete: (result: any) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (v: boolean) => void;
  setProgress: (v: { step: string; pct: number } | null) => void;
}

type Tab = 'zip' | 'github' | 'paste';

export function UploadZone({ onAnalysisComplete, isAnalyzing, setIsAnalyzing, setProgress }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('zip');
  const [dragOver, setDragOver] = useState(false);
  const [githubUrl, setGithubUrl] = useState('');
  const [pastedCode, setPastedCode] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const runAnalysis = useCallback(async (files: Record<string, string>, projectName: string, languages?: Record<string, number>) => {
    setIsAnalyzing(true);
    setError('');
    try {
      setProgress({ step: 'Sending to analysis engine...', pct: 60 });
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files, projectName, languages }),
      });
      setProgress({ step: 'Building insights...', pct: 85 });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Analysis failed');
      }
      const result = await res.json();
      setProgress({ step: 'Done!', pct: 100 });
      await new Promise(r => setTimeout(r, 400));
      // Pass both result AND files so code preview works
      onAnalysisComplete({ result, files });
    } catch (e: any) {
      setError(e.message || 'Something went wrong. Please try again.');
    } finally {
      setIsAnalyzing(false);
      setProgress(null);
    }
  }, [onAnalysisComplete, setIsAnalyzing, setProgress]);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.zip')) {
      setError('Please upload a .zip file');
      return;
    }
    setError('');
    setProgress({ step: 'Extracting ZIP...', pct: 20 });
    try {
      const extracted = await extractFromZip(file);
      setProgress({ step: `Extracted ${extracted.fileCount} files. Analyzing...`, pct: 40 });
      const projectName = file.name.replace('.zip', '');
      await runAnalysis(extracted.files, projectName, extracted.languages);
    } catch (e: any) {
      setError('Failed to extract ZIP: ' + e.message);
      setIsAnalyzing(false);
      setProgress(null);
    }
  }, [runAnalysis, setIsAnalyzing, setProgress]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleGithub = useCallback(async () => {
    const trimmed = githubUrl.trim();
    if (!trimmed) { setError('Please enter a GitHub URL'); return; }
    if (!trimmed.includes('github.com/')) { setError('Please enter a valid GitHub URL (e.g. https://github.com/username/repo)'); return; }

    setError('');
    setIsAnalyzing(true);
    setProgress({ step: 'Connecting to GitHub...', pct: 15 });

    try {
      setProgress({ step: 'Downloading & analyzing repository...', pct: 35 });

      // Use AbortController for a hard 55-second timeout
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 55000);

      let res: Response;
      try {
        res = await fetch('/api/github', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: trimmed }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }

      setProgress({ step: 'Building insights...', pct: 80 });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status}). Try a smaller repository.`);
      }

      setProgress({ step: 'Done!', pct: 100 });
      await new Promise(r => setTimeout(r, 400));
      onAnalysisComplete({ result: data.result, files: data.files });
    } catch (e: any) {
      if (e.name === 'AbortError') {
        setError('Request timed out. The repository may be too large. Try a smaller repo or upload a ZIP instead.');
      } else {
        setError(e.message || 'Failed to fetch repository. Check the URL and try again.');
      }
    } finally {
      setIsAnalyzing(false);
      setProgress(null);
    }
  }, [githubUrl, onAnalysisComplete, setIsAnalyzing, setProgress]);

  const handlePaste = useCallback(async () => {
    if (!pastedCode.trim()) { setError('Please paste some code'); return; }
    setError('');
    setProgress({ step: 'Analyzing code snippet...', pct: 40 });
    const extracted = extractFromText(pastedCode);
    await runAnalysis(extracted.files, 'Code Snippet', extracted.languages);
  }, [pastedCode, runAnalysis, setProgress]);

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'zip', label: 'Upload ZIP', icon: <FileArchive size={16} /> },
    { id: 'github', label: 'GitHub URL', icon: <Link2 size={16} /> },
    { id: 'paste', label: 'Paste Code', icon: <Code2 size={16} /> },
  ];

  return (
    <div style={{ maxWidth: '600px', width: '100%' }}>
      {/* Tabs */}
      <div style={{ display: 'flex', background: 'var(--surface)', borderRadius: '10px', padding: '4px', marginBottom: '24px', border: '1px solid var(--border)' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              padding: '10px 16px', borderRadius: '7px', fontSize: '13px', fontWeight: 500,
              cursor: 'pointer', border: 'none', transition: 'all 0.15s',
              background: activeTab === tab.id ? 'var(--surface-2)' : 'transparent',
              color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: activeTab === tab.id ? 'inset 0 0 0 1px var(--border-light)' : 'none',
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ZIP Upload */}
      {activeTab === 'zip' && (
        <div
          className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          style={{ padding: '48px', textAlign: 'center', cursor: 'pointer' }}
        >
          <input ref={fileRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <div style={{ padding: '20px', borderRadius: '16px', background: 'var(--accent-dim)', color: 'var(--accent)' }}>
              <Upload size={32} />
            </div>
          </div>
          <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
            Drop your ZIP file here
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            or click to browse
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Supports any project — Node.js, Python, Java, Go, and more
          </div>
        </div>
      )}

      {/* GitHub URL */}
      {activeTab === 'github' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ background: 'var(--surface-2)', borderRadius: '8px', padding: '12px 16px', fontSize: '12px', color: 'var(--text-muted)', border: '1px solid var(--border)', lineHeight: '1.6' }}>
            💡 Works with <strong style={{ color: 'var(--text-secondary)' }}>public repositories</strong>. Fetching is done server-side — no CORS issues.
            For private repos, download the ZIP from GitHub and upload it instead.
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="url"
              placeholder="https://github.com/facebook/react"
              value={githubUrl}
              onChange={e => setGithubUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !isAnalyzing && handleGithub()}
              style={{
                flex: 1, background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: '8px', padding: '12px 16px', fontSize: '14px',
                color: 'var(--text-primary)', outline: 'none', fontFamily: 'inherit',
                transition: 'border-color 0.15s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
            <button onClick={handleGithub} disabled={isAnalyzing} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '12px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: 600,
              background: 'var(--accent)', color: '#fff', border: 'none', cursor: isAnalyzing ? 'not-allowed' : 'pointer',
              opacity: isAnalyzing ? 0.6 : 1, whiteSpace: 'nowrap', transition: 'opacity 0.15s',
            }}>
              {isAnalyzing ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <ArrowRight size={16} />}
              {isAnalyzing ? 'Loading...' : 'Analyze'}
            </button>
          </div>
          {/* Quick examples */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Try:</span>
            {[
              'https://github.com/expressjs/express',
              'https://github.com/tiangolo/fastapi',
              'https://github.com/vercel/next.js',
            ].map(example => (
              <button
                key={example}
                onClick={() => setGithubUrl(example)}
                style={{
                  fontSize: '11px', color: 'var(--accent)', background: 'var(--accent-dim)',
                  border: '1px solid rgba(79,156,249,0.2)', borderRadius: '6px',
                  padding: '3px 10px', cursor: 'pointer', fontFamily: 'DM Mono, monospace',
                }}
              >
                {example.replace('https://github.com/', '')}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Paste Code */}
      {activeTab === 'paste' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <textarea
            placeholder="Paste your code here..."
            value={pastedCode}
            onChange={e => setPastedCode(e.target.value)}
            rows={10}
            style={{
              width: '100%', background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '8px', padding: '16px', fontSize: '13px',
              color: 'var(--text-primary)', outline: 'none', resize: 'vertical',
              fontFamily: 'DM Mono, monospace', lineHeight: '1.6',
            }}
          />
          <button onClick={handlePaste} disabled={isAnalyzing} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            padding: '12px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 600,
            background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer',
            opacity: isAnalyzing ? 0.6 : 1,
          }}>
            {isAnalyzing ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing...</> : <>Analyze Code <ArrowRight size={16} /></>}
          </button>
        </div>
      )}

      {error && (
        <div style={{ marginTop: '12px', padding: '12px 16px', background: 'var(--red-dim)', border: '1px solid rgba(240,108,108,0.3)', borderRadius: '8px', fontSize: '13px', color: 'var(--red)' }}>
          {error}
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
