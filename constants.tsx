
import React from 'react';

export const COLORS = {
  primary: '#f9bc01',
  secondary: '#2b2b2b',
  bg: '#0d1117',
  card: '#161b22',
  green: '#10b981',
  red: '#ef4444',
  violet: '#8b5cf6',
  gold: '#fbbf24'
};

export const GameIcons = {
  WinGo: (className: string) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    </svg>
  ),
  Wallet: (className: string) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M16 8h.01M16 12h.01M16 16h.01" />
    </svg>
  )
};
