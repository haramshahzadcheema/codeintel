'use client';
import React, { useState } from 'react';
import { Loader2, FileSearch, Shield, GraduationCap, Lightbulb, GitBranch, FileCode2 } from 'lucide-react';
import { UploadZone } from '@/components/UploadZone';
import { ResultsView } from '@/components/ResultsView';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Logo } from '@/components/Logo';
import type { AnalysisResult } from '@/lib/analysis/analyzer';

interface Progress { step: string; pct: number; }

const FEATURES = [
  { icon: <FileSearch size={16} />, label: 'Tech Stack Detection', desc: 'Languages, frameworks, databases' },
  { icon: <GitBranch size={16} />, label: 'Architecture Diagrams', desc: 'System flow and request lifecycle' },
  { icon: <Lightbulb size={16} />, label: 'Concept Explanations', desc: 'JWT, auth, caching, ORM simplified' },
  { icon: <Shield size={16} />, label: 'Security Analysis', desc: 'Score on key security practices' },
  { icon: <GraduationCap size={16} />, label: 'Interview Prep', desc: 'Questions with sample answers' },
  { icon: <FileCode2 size={16} />, label: 'Code Preview', desc: 'Browse files with syntax highlight' },
];

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [files, setFiles] = useState<Record<string, string>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);

  const handleAnalysisComplete = (data: { result: AnalysisResult; files: Record<string, string> }) => {
    setResult(data.result);
    setFiles(data.files);
  };

  if (result) {
    return <ResultsView result={result} files={files} onReset={() => { setResult(null); setFiles({}); }} />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center' }}>
          <Logo size="sm" />
          <div style={{ flex: 1 }} />
          <ThemeToggle />
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'clamp(32px, 6vw, 64px) 16px 48px' }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', maxWidth: '580px', width: '100%', marginBottom: 'clamp(28px, 5vw, 48px)' }}>
          <h1 style={{
            fontSize: 'clamp(26px, 6vw, 52px)', fontWeight: 700,
            color: 'var(--text-primary)', lineHeight: '1.15',
            marginBottom: '12px', letterSpacing: '-0.02em',
          }}>
            Understand any{' '}
            <span style={{ color: 'var(--accent)' }}>codebase</span>{' '}
            instantly
          </h1>
          <p style={{ fontSize: 'clamp(13px, 3vw, 16px)', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
            Upload a ZIP, paste a GitHub URL, or drop in code.
            Get architecture diagrams, security scores, and interview prep — in seconds.
          </p>
        </div>

        {/* Upload / Progress */}
        {!isAnalyzing ? (
          <UploadZone
            onAnalysisComplete={handleAnalysisComplete}
            isAnalyzing={isAnalyzing}
            setIsAnalyzing={setIsAnalyzing}
            setProgress={setProgress}
          />
        ) : (
          <div style={{ width: '100%', maxWidth: '460px', textAlign: 'center', padding: '0 8px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
              <div className="analyzing" style={{ padding: '18px', borderRadius: '50%', background: 'var(--accent-dim)' }}>
                <Loader2 size={28} style={{ color: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
              </div>
            </div>
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
              {progress?.step || 'Analyzing...'}
            </div>
            <div className="progress-bar" style={{ marginBottom: '6px' }}>
              <div className="progress-fill" style={{ width: `${progress?.pct || 0}%` }} />
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{progress?.pct || 0}% complete</div>
          </div>
        )}

        {/* Feature grid */}
        {!isAnalyzing && (
          <div style={{
            marginTop: 'clamp(36px, 6vw, 64px)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '10px',
            maxWidth: '960px',
            width: '100%',
          }}>
            {FEATURES.map(feat => (
              <div key={feat.label} className="card-sm" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <div style={{ padding: '7px', borderRadius: '8px', background: 'var(--accent-dim)', color: 'var(--accent)', flexShrink: 0 }}>
                  {feat.icon}
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>{feat.label}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{feat.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer style={{ padding: '16px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          CodeIntel — Static analysis only. No code is stored.
        </p>
      </footer>
    </div>
  );
}
