'use client';
import React from 'react';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function Logo({ size = 'md', showText = true }: Props) {
  const dims = { sm: 28, md: 36, lg: 48 };
  const fontSizes = { sm: 15, md: 19, lg: 26 };
  const d = dims[size];
  const fs = fontSizes[size];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size === 'sm' ? 6 : 8 }}>
      {/* Icon — brain + code brackets */}
      <svg width={d} height={d} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Rounded square background */}
        <rect width="36" height="36" rx="8" fill="#0ea5e9"/>
        {/* Brain outline - left lobe */}
        <path
          d="M10 14c0-2.2 1.6-4 3.5-4 .4 0 .8.07 1.1.2C15.1 8.9 16.4 8 18 8c1.6 0 2.9.9 3.4 2.2.3-.13.7-.2 1.1-.2C24.4 10 26 11.8 26 14c0 .9-.3 1.7-.7 2.4.4.6.7 1.4.7 2.2 0 1.5-.8 2.8-2 3.5v.4c0 1.7-1.4 3-3 3h-4c-1.6 0-3-1.4-3-3v-.4C12.8 21.4 12 20.1 12 18.6c0-.8.3-1.6.7-2.2-.4-.7-.7-1.5-.7-2.4z"
          fill="rgba(255,255,255,0.15)"
          stroke="white"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Code brackets  <  |>  */}
        <text
          x="18"
          y="21"
          textAnchor="middle"
          fill="white"
          fontSize="9"
          fontWeight="800"
          fontFamily="monospace"
          letterSpacing="-0.5"
        >
          {'</>'} 
        </text>
      </svg>

      {showText && (
        <span style={{ fontSize: fs, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.02em', fontFamily: 'DM Sans, sans-serif' }}>
          <span style={{ color: 'var(--text-primary)' }}>Code</span>
          <span style={{ color: '#0ea5e9' }}>Intel</span>
        </span>
      )}
    </div>
  );
}
