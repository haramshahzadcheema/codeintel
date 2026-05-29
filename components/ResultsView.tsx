'use client';
import React, { useState } from 'react';
import { LayoutGrid, Layers2, GitBranch, Lightbulb, Shield, GraduationCap, RotateCcw, FileCode2, Download, Loader2, ChevronDown, Menu, X } from 'lucide-react';
import type { AnalysisResult } from '@/lib/analysis/analyzer';
import { OverviewSection } from './sections/OverviewSection';
import { TechStackSection } from './sections/TechStackSection';
import { ArchitectureSection } from './sections/ArchitectureSection';
import { ConceptsSection } from './sections/ConceptsSection';
import { SecuritySection } from './sections/SecuritySection';
import { InterviewSection } from './sections/InterviewSection';
import { CodePreviewSection } from './sections/CodePreviewSection';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from './ThemeProvider';
import { Logo } from './Logo';

interface Props { result: AnalysisResult; files: Record<string, string>; onReset: () => void; }
type TabId = 'overview' | 'techstack' | 'architecture' | 'concepts' | 'security' | 'interview' | 'code';

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'overview',     label: 'Overview',      icon: <LayoutGrid size={14} /> },
  { id: 'techstack',    label: 'Tech Stack',     icon: <Layers2 size={14} /> },
  { id: 'architecture', label: 'Architecture',   icon: <GitBranch size={14} /> },
  { id: 'concepts',     label: 'Concepts',       icon: <Lightbulb size={14} /> },
  { id: 'security',     label: 'Security',       icon: <Shield size={14} /> },
  { id: 'interview',    label: 'Interview',      icon: <GraduationCap size={14} /> },
  { id: 'code',         label: 'Code',           icon: <FileCode2 size={14} /> },
];

export function ResultsView({ result, files, onReset }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [exporting, setExporting] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { theme } = useTheme();
  const isCodeTab = activeTab === 'code';

  const handleExport = async (exportTheme: 'dark' | 'light') => {
    setShowExportMenu(false);
    setExporting(true);
    try {
      const { exportToDOCX } = await import('@/lib/exportDOCX');
      await exportToDOCX(result, exportTheme);
    } catch (e) {
      alert('Export failed. Please try again.');
    } finally { setExporting(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '52px' }}>
            <Logo size="sm" />
            <div style={{ height: '16px', width: '1px', background: 'var(--border)' }} />
            {/* Project name — truncated on mobile */}
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 'clamp(80px, 20vw, 200px)' }}>
              {result.projectName}
            </span>
            <div style={{ flex: 1 }} />

            {/* Desktop actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {/* Export — hidden label on mobile */}
              <div style={{ position: 'relative' }}>
                <div style={{ display: 'flex' }}>
                  <button onClick={() => handleExport(theme)} disabled={exporting} style={{
                    display: 'flex', alignItems: 'center', gap: '5px',
                    padding: '6px 10px', fontSize: '12px', fontWeight: 500,
                    background: exporting ? 'var(--surface-2)' : 'var(--accent)',
                    borderTop: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderBottom: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderLeft: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderRight: 'none', borderRadius: '8px 0 0 8px',
                    color: exporting ? 'var(--text-muted)' : '#fff',
                    cursor: exporting ? 'not-allowed' : 'pointer',
                  }}>
                    {exporting ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={13} />}
                    <span style={{ display: 'none' }} className="desktop-label"> Export</span>
                  </button>
                  <button onClick={() => setShowExportMenu(p => !p)} disabled={exporting} style={{
                    display: 'flex', alignItems: 'center', padding: '6px 6px',
                    background: exporting ? 'var(--surface-2)' : 'var(--accent)',
                    borderTop: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderBottom: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderRight: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderLeft: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '0 8px 8px 0', color: '#fff', cursor: 'pointer',
                  }}>
                    <ChevronDown size={12} />
                  </button>
                </div>
                {showExportMenu && (
                  <div style={{
                    position: 'absolute', top: '38px', right: 0, zIndex: 100,
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: '8px', overflow: 'hidden', minWidth: '160px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                  }}>
                    <div style={{ padding: '5px 10px', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--border)' }}>
                      Export Theme
                    </div>
                    {(['dark', 'light'] as const).map(t => (
                      <button key={t} onClick={() => handleExport(t)} style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        width: '100%', padding: '9px 12px', fontSize: '13px',
                        background: t === theme ? 'var(--surface-2)' : 'transparent',
                        border: 'none', color: 'var(--text-primary)', cursor: 'pointer',
                      }}>
                        <span>{t === 'dark' ? '🌙' : '☀️'}</span>
                        {t === 'dark' ? 'Dark Theme' : 'Light Theme'}
                        {t === theme && <span style={{ marginLeft: 'auto', fontSize: '10px', color: 'var(--accent)' }}>Current</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <ThemeToggle />
              <button onClick={onReset} style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 500,
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                color: 'var(--text-secondary)', cursor: 'pointer',
              }}>
                <RotateCcw size={13} />
                <span>New</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs bar — horizontally scrollable on mobile */}
      <div style={{ borderBottom: '1px solid var(--border)', background: 'var(--background)', position: 'sticky', top: '52px', zIndex: 40 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 12px' }}>
          <div style={{ display: 'flex', gap: '2px', overflowX: 'auto', padding: '6px 0', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } as any}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="tab-trigger"
                data-state={activeTab === tab.id ? 'active' : 'inactive'}
                style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 12px', whiteSpace: 'nowrap', fontSize: 'clamp(11px, 2vw, 13px)' }}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{
        flex: 1,
        maxWidth: isCodeTab ? '100%' : '1100px',
        margin: '0 auto', width: '100%',
        padding: isCodeTab ? '12px' : 'clamp(16px, 4vw, 32px) clamp(12px, 4vw, 24px)',
      }}>
        {activeTab === 'overview'     && <OverviewSection result={result} />}
        {activeTab === 'techstack'    && <TechStackSection techStack={result.techStack} />}
        {activeTab === 'architecture' && <ArchitectureSection architecture={result.architecture} />}
        {activeTab === 'concepts'     && <ConceptsSection concepts={result.concepts} />}
        {activeTab === 'security'     && <SecuritySection security={result.security} />}
        {activeTab === 'interview'    && <InterviewSection interview={result.interview} />}
        {activeTab === 'code'         && <CodePreviewSection files={files} />}
      </div>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { display: none; }
        @media (min-width: 640px) {
          .desktop-label { display: inline !important; }
        }
      `}</style>
    </div>
  );
}
