import React, { useState } from 'react';

export interface ScorecardTabItem {
  readonly key: string;
  readonly label: string;
  readonly bullets: string[];
}

interface ScorecardDetailPanelProps {
  items: readonly ScorecardTabItem[];
}

export const ScorecardDetailPanel: React.FC<ScorecardDetailPanelProps> = ({ items }) => {
  const [activeTabKey, setActiveTabKey] = useState<string>(items[0]?.key || '');

  const activeItem = items.find(item => item.key === activeTabKey) || items[0];

  return (
    <div style={{ padding: '1.25rem', background: '#F5F8FF', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
      <div style={{ 
        display: 'inline-flex', 
        gap: '4px', 
        background: 'rgba(27, 109, 254, 0.1)', 
        padding: '4px', 
        borderRadius: '8px', 
        marginBottom: '1rem',
        flexWrap: 'wrap'
      }}>
        {items.map(item => {
          const isActive = activeTabKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTabKey(item.key)}
              style={{
                background: isActive ? '#ffffff' : 'transparent',
                border: 'none',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: '0.75rem',
                color: isActive ? 'var(--accent-purple)' : 'var(--text-secondary)',
                fontWeight: isActive ? 'bold' : 500,
                borderRadius: '6px',
                boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.6' }}>
        {activeItem?.bullets.map((bullet, idx) => (
          <li key={idx}>{bullet}</li>
        ))}
      </ul>
    </div>
  );
};
