'use client';
import React from 'react';
import { FileCode2, GitBranch, Clock, Shield, Layers, BookOpen } from 'lucide-react';
import type { AnalysisResult } from '@/lib/analysis/analyzer';

interface Props { result: AnalysisResult; }

export function OverviewSection({ result }: Props) {
  const { techStack, security, architecture, fileCount, totalLines, languages } = result;

  const topLanguages = Object.entries(languages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const totalLangSize = topLanguages.reduce((s, [, v]) => s + v, 0);

  const scoreColor = security.score >= 75 ? '#3ecf8e' : security.score >= 50 ? '#f5a623' : '#f06c6c';
  const gradeColor = security.grade === 'A' ? '#3ecf8e' : security.grade === 'B' ? '#4f9cf9' : security.grade === 'C' ? '#f5a623' : '#f06c6c';

  return (
    <div className="fade-in space-y-6">
      {/* Summary */}
      <div className="card">
        <div className="flex items-start gap-3 mb-4">
          <div style={{ background: 'var(--accent-dim)', padding: '10px', borderRadius: '10px' }}>
            <BookOpen size={20} style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
              {result.projectName}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
              {result.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' }}>
        <StatCard icon={<FileCode2 size={18} />} label="Files Analyzed" value={fileCount.toLocaleString()} color="var(--accent)" />
        <StatCard icon={<GitBranch size={18} />} label="Lines of Code" value={totalLines.toLocaleString()} color="var(--green)" />
        <StatCard icon={<Layers size={18} />} label="Technologies" value={techStack.items.length.toString()} color="var(--purple)" />
        <StatCard
          icon={<Shield size={18} />}
          label="Security Score"
          value={`${security.score}/100`}
          color={scoreColor}
          sub={`Grade ${security.grade}`}
        />
      </div>

      {/* Architecture + Languages Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Architecture Pattern */}
        <div className="card">
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
            Architecture Pattern
          </h3>
          <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
            {architecture.pattern}
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            {architecture.description}
          </p>
        </div>

        {/* Primary Stack */}
        <div className="card">
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
            Primary Stack
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {techStack.items.filter(t => t.category === 'language' || t.category === 'framework').slice(0, 6).map(item => (
              <span key={item.name} className="badge badge-blue">
                {item.name}
              </span>
            ))}
            {techStack.databases.slice(0, 2).map(db => (
              <span key={db} className="badge badge-green">{db}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Language breakdown */}
      {topLanguages.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>
            Language Distribution
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {topLanguages.map(([lang, size]) => {
              const pct = Math.round((size / totalLangSize) * 100);
              const colors: Record<string, string> = {
                TypeScript: '#3178c6', JavaScript: '#f7df1e', Python: '#3776ab',
                Java: '#ed8b00', Go: '#00add8', Rust: '#ce4119', Ruby: '#cc342d',
                CSS: '#563d7c', HTML: '#e44d26', SCSS: '#cc6699', JSON: '#4f9cf9',
              };
              const barColor = colors[lang] || 'var(--accent)';
              return (
                <div key={lang}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500 }}>{lang}</span>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: barColor }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* API Routes */}
      {architecture.apiRoutes.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
            Detected API Endpoints ({architecture.apiRoutes.length})
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {architecture.apiRoutes.map((route, i) => {
              const method = route.split(' ')[0];
              const methodColors: Record<string, string> = { GET: 'blue', POST: 'green', PUT: 'yellow', PATCH: 'yellow', DELETE: 'red', API: 'purple' };
              const variant = (methodColors[method] || 'default') as any;
              return (
                <span key={i} className={`badge badge-${variant}`} style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px' }}>
                  {route}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color, sub }: {
  icon: React.ReactNode; label: string; value: string; color: string; sub?: string;
}) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
        <div style={{ padding: '10px', borderRadius: '10px', background: `${color}18`, color }}>{icon}</div>
      </div>
      <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: '11px', color, marginTop: '2px', fontWeight: 600 }}>{sub}</div>}
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{label}</div>
    </div>
  );
}
