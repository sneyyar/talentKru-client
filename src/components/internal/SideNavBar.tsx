import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import logo from '../../assets/talentkru-logo.svg';
import symbol from '../../assets/talentkru-symbol.svg';

export interface NavItem {
  key: string;
  label: string;
  icon: React.ComponentType<{ size: number; style?: React.CSSProperties }>;
  render: () => React.ReactNode;
}

interface SideNavBarProps {
  items: NavItem[];
  activeTab: string;
  onNavigate: (key: string) => void;
}

export const SideNavBar: React.FC<SideNavBarProps> = ({ items, activeTab, onNavigate }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getBtnStyle = (tabName: string) => ({
    justifyContent: isCollapsed ? 'center' : 'flex-start',
    background: activeTab === tabName ? 'var(--nav-active-bg)' : 'transparent',
    color: activeTab === tabName ? 'var(--nav-text)' : 'var(--nav-text-muted)',
    width: '100%',
    padding: isCollapsed ? '0.75rem 0' : '0.75rem 1rem',
    borderRadius: '8px',
    position: 'relative' as const,
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem'
  });

  const renderNavButton = (item: NavItem) => {
    const isActive = activeTab === item.key;
    const Icon = item.icon;
    return (
      <button 
        key={item.key}
        className={`btn btn-text ${isActive ? 'active' : ''}`}
        style={getBtnStyle(item.key)}
        onClick={() => onNavigate(item.key)}
        title={item.label}
      >
        {/* Active Indicator Bar */}
        {isActive && (
          <div style={{
            position: 'absolute',
            left: 0,
            top: '20%',
            height: '60%',
            width: '4px',
            background: 'var(--accent-rose)',
            borderRadius: '0 4px 4px 0'
          }} />
        )}
        <Icon size={18} style={{ minWidth: '18px' }} />
        {!isCollapsed && <span>{item.label}</span>}
      </button>
    );
  };

  return (
    <aside 
      style={{ 
        width: isCollapsed ? '64px' : '260px', 
        background: 'var(--nav-bg)', 
        color: 'var(--nav-text)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex', 
        flexDirection: 'column',
        transition: 'width 0.2s ease-in-out',
        flexShrink: 0
      }}
    >
      {/* Collapse Toggle */}
      <div style={{ display: 'flex', justifyContent: isCollapsed ? 'center' : 'flex-end', padding: '1rem' }}>
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={{ 
            background: 'var(--bg-card)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '50%', 
            width: '32px', 
            height: '32px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            cursor: 'pointer', 
            color: 'var(--text-secondary)',
            transition: 'all 0.15s ease',
            boxShadow: 'var(--shadow-sm)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-color-hover)';
            e.currentTarget.style.background = 'var(--bg-secondary)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-color)';
            e.currentTarget.style.background = 'var(--bg-card)';
          }}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', flex: 1, overflowY: 'auto', padding: isCollapsed ? '0 0.5rem' : '0 1rem' }}>
        {/* Nav Links */}
        <nav aria-label="Main Navigation" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {items.map(item => renderNavButton(item))}
        </nav>
      </div>

      {/* Logo at bottom */}
      <div style={{ padding: '1.5rem 1rem', display: 'flex', justifyContent: 'center' }}>
        <img 
          src={isCollapsed ? symbol : logo} 
          alt="TalentKru.ai" 
          style={{ 
            height: '2rem', 
            width: 'auto', 
            objectFit: 'contain',
            maxWidth: '100%',
            overflow: 'hidden'
          }} 
        />
      </div>
    </aside>
  );
};
