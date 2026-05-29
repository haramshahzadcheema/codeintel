'use client';
import React, { useState } from 'react';
import { ChevronDown, BookOpen, Target, TrendingUp } from 'lucide-react';
import type { InterviewResult, InterviewQuestion } from '@/lib/analysis/interviewGenerator';

interface Props { interview: InterviewResult; }

const DIFFICULTY_CONFIG = {
  beginner: { color: '#3ecf8e', label: 'Beginner' },
  intermediate: { color: '#f5a623', label: 'Intermediate' },
  advanced: { color: '#f06c6c', label: 'Advanced' },
};

const PRIORITY_CONFIG = {
  high: { color: '#f06c6c', label: 'High Priority' },
  medium: { color: '#f5a623', label: 'Medium' },
  low: { color: '#4f9cf9', label: 'Good to Know' },
};

export function InterviewSection({ interview }: Props) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');

  const toggle = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const filteredQuestions = interview.questions.filter(q =>
    filter === 'all' || q.difficulty === filter
  );

  return (
    <div className="fade-in space-y-6">
      {/* Header */}
      <div className="card" style={{ borderLeft: '3px solid var(--purple)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Target size={18} style={{ color: 'var(--purple)' }} />
          <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {interview.questions.length} Interview Questions Generated
          </span>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Questions are tailored to this specific codebase. Each includes a sample answer and follow-up questions.
        </p>
      </div>

      {/* Topic tags */}
      <div className="card">
        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
          Key Topics to Study
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {interview.topics.map(topic => (
            <span key={topic} className="badge badge-purple">{topic}</span>
          ))}
        </div>
      </div>

      {/* Study Guide */}
      <div className="card">
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BookOpen size={16} style={{ color: 'var(--accent)' }} />
          Study Guide
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {interview.studyGuide.map(item => {
            const cfg = PRIORITY_CONFIG[item.priority];
            return (
              <div key={item.topic} className="card-sm" style={{ borderLeft: `2px solid ${cfg.color}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{item.topic}</span>
                  <span style={{ fontSize: '11px', color: cfg.color, background: `${cfg.color}18`, padding: '2px 8px', borderRadius: '100px' }}>
                    {cfg.label}
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Questions filter */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={16} style={{ color: 'var(--accent)' }} />
            Interview Questions
          </h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(level => (
              <button
                key={level}
                onClick={() => setFilter(level)}
                style={{
                  padding: '4px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500,
                  cursor: 'pointer', border: '1px solid var(--border)',
                  background: filter === level ? 'var(--surface-2)' : 'transparent',
                  color: filter === level ? 'var(--text-primary)' : 'var(--text-muted)',
                  transition: 'all 0.15s',
                }}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filteredQuestions.map((q, i) => (
            <QuestionCard key={q.id} question={q} index={i + 1} isExpanded={!!expanded[q.id]} onToggle={() => toggle(q.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function QuestionCard({ question, index, isExpanded, onToggle }: {
  question: InterviewQuestion; index: number; isExpanded: boolean; onToggle: () => void;
}) {
  const diffCfg = DIFFICULTY_CONFIG[question.difficulty];

  return (
    <div className="card-sm" style={{ cursor: 'pointer', border: `1px solid ${isExpanded ? 'var(--border-light)' : 'var(--border)'}` }} onClick={onToggle}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
          background: 'var(--surface)', border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)',
        }}>
          {index}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', color: diffCfg.color, background: `${diffCfg.color}18`, padding: '2px 8px', borderRadius: '100px', fontWeight: 600 }}>
              {diffCfg.label}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--surface)', padding: '2px 8px', borderRadius: '100px', border: '1px solid var(--border)' }}>
              {question.category}
            </span>
          </div>
          <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', lineHeight: '1.5' }}>
            {question.question}
          </p>
        </div>
        <ChevronDown
          size={16}
          style={{ color: 'var(--text-muted)', transform: isExpanded ? 'rotate(180deg)' : '', transition: 'transform 0.2s', flexShrink: 0, marginTop: '2px' }}
        />
      </div>

      {isExpanded && (
        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }} onClick={e => e.stopPropagation()}>
          <div style={{ background: 'var(--surface)', borderRadius: '8px', padding: '16px', marginBottom: '12px', borderLeft: '3px solid var(--accent)' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
              Sample Answer
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
              {question.sampleAnswer}
            </p>
          </div>
          {question.followUps.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                Likely Follow-up Questions
              </div>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '6px', margin: 0, paddingLeft: 0, listStyle: 'none' }}>
                {question.followUps.map((fq, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '1px' }}>→</span>
                    {fq}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
