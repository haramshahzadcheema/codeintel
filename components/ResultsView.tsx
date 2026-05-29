'use client';
import React, { useState } from 'react';
import { LayoutGrid, Layers2, GitBranch, Lightbulb, Shield, GraduationCap, RotateCcw, FileCode2, Download, Loader2, ChevronDown } from 'lucide-react';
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

interface Props {
  result: AnalysisResult;
  files: Record<string, string>;
  onReset: () => void;
}

type TabId = 'overview' | 'techstack' | 'architecture' | 'concepts' | 'security' | 'interview' | 'code';

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'overview',      label: 'Overview',       icon: <LayoutGrid size={15} /> },
  { id: 'techstack',     label: 'Tech Stack',      icon: <Layers2 size={15} /> },
  { id: 'architecture',  label: 'Architecture',    icon: <GitBranch size={15} /> },
  { id: 'concepts',      label: 'Concepts',        icon: <Lightbulb size={15} /> },
  { id: 'security',      label: 'Security',        icon: <Shield size={15} /> },
  { id: 'interview',     label: 'Interview Prep',  icon: <GraduationCap size={15} /> },
  { id: 'code',          label: 'Code Preview',    icon: <FileCode2 size={15} /> },
];

export function ResultsView({ result, files, onReset }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [exporting, setExporting] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const { theme } = useTheme();

  const handleExport = async (exportTheme: 'dark' | 'light') => {
    setShowExportMenu(false);
    setExporting(true);
    try {
      const { exportToDOCX } = await import('@/lib/exportDOCX');
      await exportToDOCX(result, exportTheme);
    } catch (e) {
      console.error('Export failed:', e);
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const isCodeTab = activeTab === 'code';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', height: '56px' }}>
            <Logo size="sm" />
            <div style={{ height: '20px', width: '1px', background: 'var(--border)' }} />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{result.projectName}</span>
            <div style={{ flex: 1 }} />
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {result.fileCount} files · {result.totalLines.toLocaleString()} lines
            </span>
            {/* Export Word button with theme dropdown */}
            <div style={{ position: 'relative' }}>
              <div style={{ display: 'flex', borderRadius: '8px', overflow: 'visible' }}>
                <button
                  onClick={() => handleExport(theme)}
                  disabled={exporting}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '6px 12px', fontSize: '13px', fontWeight: 500,
                    background: exporting ? 'var(--surface-2)' : 'var(--accent)',
                    borderTop: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderBottom: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderLeft: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderRight: 'none',
                    borderRadius: '8px 0 0 8px',
                    color: exporting ? 'var(--text-muted)' : '#fff',
                    cursor: exporting ? 'not-allowed' : 'pointer',
                  }}
                >
                  {exporting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={14} />}
                  {exporting ? 'Exporting...' : 'Export Word'}
                </button>
                <button
                  onClick={() => setShowExportMenu(p => !p)}
                  disabled={exporting}
                  style={{
                    display: 'flex', alignItems: 'center', padding: '6px 8px',
                    background: exporting ? 'var(--surface-2)' : 'var(--accent)',
                    borderTop: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderBottom: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderRight: '1px solid ' + (exporting ? 'var(--border)' : 'var(--accent)'),
                    borderLeft: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '0 8px 8px 0',
                    color: '#fff', cursor: 'pointer',
                  }}
                >
                  <ChevronDown size={13} />
                </button>
              </div>
              {showExportMenu && (
                <div style={{
                  position: 'absolute', top: '40px', right: 0, zIndex: 100,
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: '8px', overflow: 'hidden', minWidth: '180px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                }}>
                  <div style={{ padding: '6px 12px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--border)' }}>
                    Export Theme
                  </div>
                  {(['dark', 'light'] as const).map(t => (
                    <button key={t} onClick={() => handleExport(t)} style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      width: '100%', padding: '10px 14px', fontSize: '13px',
                      background: t === theme ? 'var(--surface-2)' : 'transparent',
                      border: 'none', color: 'var(--text-primary)', cursor: 'pointer',
                      textAlign: 'left',
                    }}>
                      <span style={{ fontSize: '16px' }}>{t === 'dark' ? '🌙' : '☀️'}</span>
                      {t === 'dark' ? 'Dark Theme' : 'Light Theme'}
                      {t === theme && <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'var(--accent)' }}>Current</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <ThemeToggle />
            <button onClick={onReset} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '6px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              color: 'var(--text-secondary)', cursor: 'pointer',
            }}>
              <RotateCcw size={14} />
              New Analysis
            </button>
          </div>
        </div>
      </div>

      {/* Tabs bar */}
      <div style={{ borderBottom: '1px solid var(--border)', background: 'var(--background)', position: 'sticky', top: '56px', zIndex: 40 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', padding: '8px 0', scrollbarWidth: 'none' }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="tab-trigger"
                data-state={activeTab === tab.id ? 'active' : 'inactive'}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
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
        margin: '0 auto',
        width: '100%',
        padding: isCodeTab ? '16px 24px' : '32px 24px',
      }}>
        {activeTab === 'overview'     && <OverviewSection result={result} />}
        {activeTab === 'techstack'    && <TechStackSection techStack={result.techStack} />}
        {activeTab === 'architecture' && <ArchitectureSection architecture={result.architecture} />}
        {activeTab === 'concepts'     && <ConceptsSection concepts={result.concepts} />}
        {activeTab === 'security'     && <SecuritySection security={result.security} />}
        {activeTab === 'interview'    && <InterviewSection interview={result.interview} />}
        {activeTab === 'code'         && <CodePreviewSection files={files} />}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
