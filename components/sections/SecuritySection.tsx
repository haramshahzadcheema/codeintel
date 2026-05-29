'use client';
import React from 'react';
import { ShieldCheck, ShieldAlert, ShieldX, AlertTriangle, Info } from 'lucide-react';
import type { SecurityResult, SecurityFinding } from '@/lib/analysis/securityAnalyzer';

interface Props { security: SecurityResult; }

const SEVERITY_CONFIG = {
  critical: { color: '#f06c6c', bg: 'var(--red-dim)', label: 'Critical', icon: ShieldX },
  high: { color: '#f5a623', bg: 'var(--yellow-dim)', label: 'High', icon: AlertTriangle },
  medium: { color: '#f5a623', bg: 'var(--yellow-dim)', label: 'Medium', icon: AlertTriangle },
  low: { color: '#4f9cf9', bg: 'var(--accent-dim)', label: 'Low', icon: Info },
  info: { color: '#3ecf8e', bg: 'var(--green-dim)', label: 'Info', icon: ShieldCheck },
};

const STATUS_CONFIG = {
  secure: { color: '#3ecf8e', label: 'Secure', icon: ShieldCheck },
  warning: { color: '#f5a623', label: 'Warning', icon: AlertTriangle },
  missing: { color: '#f06c6c', label: 'Not Found', icon: ShieldX },
  detected: { color: '#4f9cf9', label: 'Detected', icon: Info },
};

export function SecuritySection({ security }: Props) {
  const scoreColor = security.score >= 75 ? '#3ecf8e' : security.score >= 50 ? '#f5a623' : '#f06c6c';

  const secure = security.findings.filter(f => f.status === 'secure').length;
  const warnings = security.findings.filter(f => f.status === 'warning').length;
  const missing = security.findings.filter(f => f.status === 'missing').length;

  return (
    <div className="fade-in space-y-6">
      {/* Score header */}
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--surface) 0%, var(--surface-2) 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
          {/* Score circle */}
          <div style={{ position: 'relative', width: '96px', height: '96px', flexShrink: 0 }}>
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle cx="48" cy="48" r="38" fill="none" stroke="var(--border-light)" strokeWidth="8" />
              <circle
                cx="48" cy="48" r="38" fill="none"
                stroke={scoreColor} strokeWidth="8"
                strokeDasharray={`${(security.score / 100) * 238.76} 238.76`}
                strokeLinecap="round"
                transform="rotate(-90 48 48)"
                style={{ transition: 'stroke-dasharray 1s ease' }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '22px', fontWeight: 700, color: scoreColor, lineHeight: 1 }}>{security.score}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>/ 100</span>
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <span style={{ fontSize: '28px', fontWeight: 700, color: scoreColor }}>Grade {security.grade}</span>
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '12px' }}>
              {security.summary}
            </p>
            <div style={{ display: 'flex', gap: '16px' }}>
              <MiniStat label="Secure" value={secure} color="#3ecf8e" />
              <MiniStat label="Warnings" value={warnings} color="#f5a623" />
              <MiniStat label="Missing" value={missing} color="#f06c6c" />
            </div>
          </div>
        </div>
      </div>

      {/* Findings */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {security.findings.map(finding => (
          <FindingCard key={finding.id} finding={finding} />
        ))}
      </div>
    </div>
  );
}

function FindingCard({ finding }: { finding: SecurityFinding }) {
  const statusCfg = STATUS_CONFIG[finding.status];
  const severityCfg = SEVERITY_CONFIG[finding.severity];
  const StatusIcon = statusCfg.icon;

  return (
    <div className="card-sm" style={{ borderLeft: `3px solid ${statusCfg.color}` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <StatusIcon size={18} style={{ color: statusCfg.color, flexShrink: 0, marginTop: '1px' }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{finding.name}</span>
            <span style={{ fontSize: '11px', color: statusCfg.color, background: `${statusCfg.color}18`, padding: '2px 8px', borderRadius: '100px', fontWeight: 600 }}>
              {statusCfg.label}
            </span>
            {finding.status !== 'secure' && finding.severity !== 'info' && (
              <span style={{ fontSize: '11px', color: severityCfg.color, background: severityCfg.bg, padding: '2px 8px', borderRadius: '100px', border: `1px solid ${severityCfg.color}30` }}>
                {severityCfg.label} Risk
              </span>
            )}
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: finding.recommendation ? '8px' : 0 }}>
            {finding.details}
          </p>
          {finding.recommendation && (
            <div style={{ background: 'var(--yellow-dim)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: '6px', padding: '8px 12px', marginTop: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#f5a623', display: 'block', marginBottom: '2px' }}>
                💡 Recommendation
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{finding.recommendation}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '20px', fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{label}</div>
    </div>
  );
}
