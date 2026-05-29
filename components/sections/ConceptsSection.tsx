'use client';
import React, { useState } from 'react';
import { ChevronDown, CheckCircle, Circle } from 'lucide-react';
import type { Concept } from '@/lib/analysis/conceptDetector';

interface Props { concepts: Concept[]; }

const CATEGORY_COLORS: Record<string, string> = {
  'Authentication': '#4f9cf9',
  'Security': '#f06c6c',
  'Architecture': '#3ecf8e',
  'Database': '#f5a623',
  'Performance': '#a78bfa',
  'Programming Pattern': '#22d3ee',
  'Configuration': '#64748b',
  'AI/ML': '#f472b6',
  'DevOps': '#fb923c',
};

export function ConceptsSection({ concepts }: Props) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const found = concepts.filter(c => c.found);
  const notFound = concepts.filter(c => !c.found);

  const toggle = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const categories = [...new Set(found.map(c => c.category))];

  return (
    <div className="fade-in space-y-6">
      <div className="card" style={{ borderLeft: '3px solid var(--green)' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          <strong style={{ color: 'var(--green)' }}>{found.length} concepts detected</strong> in this codebase.
          Click any concept to see a simple explanation, why it&apos;s used, and how it&apos;s applied in this project.
        </p>
      </div>

      {categories.map(category => {
        const catConcepts = found.filter(c => c.category === category);
        const color = CATEGORY_COLORS[category] || 'var(--accent)';
        return (
          <div key={category}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <div style={{ width: '3px', height: '18px', background: color, borderRadius: '2px' }} />
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{category}</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {catConcepts.map(concept => (
                <ConceptCard key={concept.id} concept={concept} isExpanded={!!expanded[concept.id]} onToggle={() => toggle(concept.id)} color={color} />
              ))}
            </div>
          </div>
        );
      })}

      {notFound.length > 0 && (
        <div>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '12px' }}>
            Not Detected in This Project
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {notFound.map(c => (
              <div key={c.id} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 12px', borderRadius: '8px',
                background: 'var(--surface)', border: '1px solid var(--border)',
                opacity: 0.5,
              }}>
                <Circle size={12} style={{ color: 'var(--text-muted)' }} />
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ConceptCard({ concept, isExpanded, onToggle, color }: {
  concept: Concept; isExpanded: boolean; onToggle: () => void; color: string;
}) {
  return (
    <div className="card-sm" style={{ cursor: 'pointer', border: `1px solid ${isExpanded ? color + '40' : 'var(--border)'}` }} onClick={onToggle}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <CheckCircle size={18} style={{ color, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{concept.name}</span>
            <span style={{ fontSize: '11px', color, background: `${color}18`, padding: '2px 8px', borderRadius: '100px' }}>
              {concept.category}
            </span>
          </div>
          {!isExpanded && (
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: '1.4' }}>
              {concept.simpleExplanation.slice(0, 100)}...
            </p>
          )}
        </div>
        <ChevronDown
          size={16}
          style={{ color: 'var(--text-muted)', transform: isExpanded ? 'rotate(180deg)' : '', transition: 'transform 0.2s', flexShrink: 0 }}
        />
      </div>

      {isExpanded && (
        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }} onClick={e => e.stopPropagation()}>
          <Section label="What is it?" color={color}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>{concept.simpleExplanation}</p>
          </Section>
          <Section label="Why is it used here?" color={color}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>{concept.whyUsed}</p>
          </Section>
          <Section label="How it works in this project" color={color}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>{concept.howUsed}</p>
          </Section>
          {concept.relatedFiles && concept.relatedFiles.length > 0 && (
            <div style={{ marginTop: '12px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
                Related Files
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                {concept.relatedFiles.map(f => (
                  <span key={f} style={{ fontSize: '11px', fontFamily: 'DM Mono, monospace', background: 'var(--surface)', border: '1px solid var(--border)', padding: '2px 8px', borderRadius: '4px', color: 'var(--text-secondary)' }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ label, color, children }: { label: string; color: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ fontSize: '11px', fontWeight: 600, color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
        {label}
      </div>
      {children}
    </div>
  );
}
