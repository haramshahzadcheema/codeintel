'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Layers, GitBranch, Server } from 'lucide-react';
import type { ArchitectureResult } from '@/lib/analysis/architectureAnalyzer';

interface Props { architecture: ArchitectureResult; }

export function ArchitectureSection({ architecture }: Props) {
  return (
    <div className="fade-in space-y-6">
      {/* Pattern overview */}
      <div className="card">
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
              Architecture Pattern
            </div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>{architecture.pattern}</div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{architecture.description}</p>
          </div>
          {architecture.entryPoints.length > 0 && (
            <div style={{ minWidth: '180px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                Entry Points
              </div>
              {architecture.entryPoints.map(ep => (
                <div key={ep} style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--accent)', background: 'var(--accent-dim)', padding: '4px 10px', borderRadius: '6px', marginBottom: '4px', display: 'inline-block' }}>
                  {ep}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Layers */}
      {architecture.layers.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={16} style={{ color: 'var(--accent)' }} />
            Application Layers
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {architecture.layers.map((layer, i) => (
              <div key={layer.name} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                {/* Layer number */}
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: 'var(--surface-2)', border: '1px solid var(--border-light)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)',
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, paddingTop: '2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{layer.name}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>— {layer.role}</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {layer.files.map(f => (
                      <span key={f} style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', color: 'var(--text-muted)', background: 'var(--surface)', border: '1px solid var(--border)', padding: '2px 8px', borderRadius: '4px' }}>
                        {f.split('/').pop()}
                      </span>
                    ))}
                    {layer.files.length === 5 && <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>+more</span>}
                  </div>
                </div>
                {/* Connector line */}
                {i < architecture.layers.length - 1 && (
                  <div style={{ position: 'absolute', marginLeft: '13px', marginTop: '28px', width: '2px', height: '12px', background: 'var(--border-light)' }} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* System Flow Diagram */}
      <div className="card">
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <GitBranch size={16} style={{ color: 'var(--accent)' }} />
          System Architecture Diagram
        </h3>
        <MermaidDiagram diagram={architecture.mermaidDiagram} id="system-diagram" />
      </div>

      {/* Request Flow */}
      <div className="card">
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Server size={16} style={{ color: 'var(--green)' }} />
          Request Lifecycle Flow
        </h3>
        <MermaidDiagram diagram={architecture.requestFlowDiagram} id="request-flow" />
      </div>

      {/* Config files */}
      {architecture.configFiles.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
            Configuration Files
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {architecture.configFiles.map(f => (
              <span key={f} style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--text-secondary)', background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '4px 10px', borderRadius: '6px' }}>
                {f}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MermaidDiagram({ diagram, id }: { diagram: string; id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      try {
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: 'dark',
          themeVariables: {
            background: '#111318',
            primaryColor: '#1a3a6b',
            primaryTextColor: '#e8ecf4',
            primaryBorderColor: '#2a3045',
            lineColor: '#4f9cf9',
            secondaryColor: '#181c24',
            tertiaryColor: '#0a0b0d',
            edgeLabelBackground: '#111318',
            clusterBkg: '#181c24',
            titleColor: '#e8ecf4',
            activationBorderColor: '#4f9cf9',
            actorBkg: '#1a3a6b',
            actorTextColor: '#e8ecf4',
            actorBorder: '#4f9cf9',
            noteBkgColor: '#181c24',
            noteTextColor: '#8892aa',
          },
        });
        const uniqueId = `mermaid-${id}-${Date.now()}`;
        const { svg } = await mermaid.render(uniqueId, diagram);
        if (!cancelled && ref.current) {
          ref.current.innerHTML = svg;
        }
      } catch (e) {
        if (!cancelled) setError(true);
      }
    };
    render();
    return () => { cancelled = true; };
  }, [diagram, id]);

  if (error) {
    return (
      <div style={{ padding: '16px', background: 'var(--surface-2)', borderRadius: '8px', border: '1px dashed var(--border)' }}>
        <pre style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', margin: 0 }}>
          {diagram}
        </pre>
      </div>
    );
  }

  return (
    <div ref={ref} className="mermaid-container" style={{ background: 'var(--surface-2)', borderRadius: '10px', padding: '20px', minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Rendering diagram...</div>
    </div>
  );
}
