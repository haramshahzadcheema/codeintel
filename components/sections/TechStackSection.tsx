'use client';
import React from 'react';
import type { TechStackResult } from '@/lib/analysis/techStack';

const CATEGORY_LABELS: Record<string, string> = {
  language: 'Languages',
  framework: 'Frameworks',
  library: 'Libraries',
  database: 'Databases',
  tool: 'Build Tools & Dev Tools',
  runtime: 'Runtimes',
  devDep: 'Dev Dependencies',
};

const CATEGORY_COLORS: Record<string, string> = {
  language: '#4f9cf9',
  framework: '#3ecf8e',
  library: '#a78bfa',
  database: '#f5a623',
  tool: '#f06c6c',
  runtime: '#22d3ee',
  devDep: '#64748b',
};

const CONF_COLORS: Record<string, string> = { high: '#3ecf8e', medium: '#f5a623', low: '#f06c6c' };

interface Props { techStack: TechStackResult; }

export function TechStackSection({ techStack }: Props) {
  const grouped: Record<string, typeof techStack.items> = {};
  for (const item of techStack.items) {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  }

  const categoryOrder = ['language', 'framework', 'database', 'library', 'tool', 'runtime', 'devDep'];

  return (
    <div className="fade-in space-y-6">
      {/* Summary card */}
      <div className="card" style={{ borderLeft: '3px solid var(--accent)' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
          {techStack.summary}
        </p>
      </div>

      {categoryOrder.map(cat => {
        if (!grouped[cat] || grouped[cat].length === 0) return null;
        const color = CATEGORY_COLORS[cat];
        return (
          <div key={cat}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <div style={{ width: '3px', height: '18px', background: color, borderRadius: '2px' }} />
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {CATEGORY_LABELS[cat]}
              </h3>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', background: 'var(--surface-2)', padding: '2px 8px', borderRadius: '100px', border: '1px solid var(--border)' }}>
                {grouped[cat].length}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
              {grouped[cat].map(item => (
                <div key={item.name} className="card-sm" style={{ borderLeft: `2px solid ${color}30` }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</span>
                        {item.version && (
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'DM Mono, monospace', background: 'var(--surface)', padding: '1px 6px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                            v{item.version}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                        {item.description}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: CONF_COLORS[item.confidence] }} />
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{item.confidence}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {techStack.items.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
          <p style={{ color: 'var(--text-muted)' }}>No technologies detected. Try uploading a project with configuration files (package.json, requirements.txt, etc.)</p>
        </div>
      )}
    </div>
  );
}
