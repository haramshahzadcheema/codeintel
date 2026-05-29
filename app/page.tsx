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
  { icon: <FileSearch size={18} />, label: 'Tech Stack Detection', desc: 'Languages, frameworks, databases, and tools' },
  { icon: <GitBranch size={18} />, label: 'Architecture Diagrams', desc: 'System flow and request lifecycle maps' },
  { icon: <Lightbulb size={18} />, label: 'Concept Explanations', desc: 'JWT, auth, caching, ORM — explained simply' },
  { icon: <Shield size={18} />, label: 'Security Analysis', desc: 'Score your project on key security practices' },
  { icon: <GraduationCap size={18} />, label: 'Interview Prep', desc: 'Tailored questions with sample answers' },
  { icon: <FileCode2 size={18} />, label: 'Code Preview', desc: 'Browse all files with syntax highlighting' },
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
      <header style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Logo size="md" />
          <div style={{ flex: 1 }} />
          <ThemeToggle />
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 24px 48px' }}>
        <div style={{ textAlign: 'center', maxWidth: '580px', marginBottom: '48px' }}>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 700, color: 'var(--text-primary)', lineHeight: '1.15', marginBottom: '16px', letterSpacing: '-0.02em' }}>
            Understand any{' '}
            <span style={{ color: 'var(--accent)' }}>codebase</span>
            {' '}instantly
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
            Upload a ZIP, paste a GitHub URL, or drop in code.
            Get architecture diagrams, tech stack analysis, security scores, and interview prep — all in seconds.
          </p>
        </div>

        {!isAnalyzing ? (
          <UploadZone
            onAnalysisComplete={handleAnalysisComplete}
            isAnalyzing={isAnalyzing}
            setIsAnalyzing={setIsAnalyzing}
            setProgress={setProgress}
          />
        ) : (
          <div style={{ width: '100%', maxWidth: '500px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
              <div className="analyzing" style={{ padding: '20px', borderRadius: '50%', background: 'var(--accent-dim)' }}>
                <Loader2 size={32} style={{ color: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
              </div>
            </div>
            <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
              {progress?.step || 'Analyzing...'}
            </div>
            <div className="progress-bar" style={{ marginBottom: '8px' }}>
              <div className="progress-fill" style={{ width: `${progress?.pct || 0}%` }} />
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{progress?.pct || 0}% complete</div>
          </div>
        )}

        {!isAnalyzing && (
          <div style={{ marginTop: '64px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', maxWidth: '960px', width: '100%' }}>
            {FEATURES.map(feat => (
              <div key={feat.label} className="card-sm" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ padding: '8px', borderRadius: '8px', background: 'var(--accent-dim)', color: 'var(--accent)', flexShrink: 0 }}>
                  {feat.icon}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>{feat.label}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{feat.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer style={{ padding: '20px 24px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          CodeIntel — Static analysis only. No code is stored. Everything runs client + serverless.
        </p>
      </footer>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
