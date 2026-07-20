import React, { useState } from 'react';
import { Search, Bell, HelpCircle, Settings, ChevronDown, User as UserIcon, LogOut, Lock } from 'lucide-react';
import type { User } from '../../services/db';
import wexLogo from '../../assets/wex-logo-solid.png';

interface TopNavBarProps {
  currentUser: User;
  onLogout?: () => void;
  globalArea: 'workspace' | 'analytics' | 'admin';
  onAreaChange: (area: 'workspace' | 'analytics' | 'admin') => void;
  onToast?: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({ currentUser, onLogout, globalArea, onAreaChange, onToast }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const isAdmin = currentUser.role === 'Admin';

  const handleAdminClick = () => {
    if (isAdmin) {
      onAreaChange('admin');
    } else {
      onToast?.("Access Restricted: You need Org Admin privileges to enter the Admin panel.", "error");
    }
  };

  return (
    <header style={{ 
      display: 'flex', 
      alignItems: 'center', 
      height: '64px', 
      background: 'rgba(255, 255, 255, 0.8)', 
      backdropFilter: 'blur(12px)',
      borderTop: '4px solid var(--accent-rose)',
      borderBottom: '1px solid var(--border-color)', 
      padding: '0 1.5rem', 
      width: '100%',
      zIndex: 30,
      flexShrink: 0
    }}>
      {/* Client Branding */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.75rem', 
        width: '236px', 
        boxSizing: 'border-box',
        borderRight: '1px solid var(--border-color)', 
        paddingRight: '1.5rem', 
        marginRight: '2rem',
        flexShrink: 0 
      }}>
        <img alt="WEX Inc. Logo" src={wexLogo} style={{ height: '2rem', width: 'auto', objectFit: 'contain' }} />
        <span style={{ fontWeight: 'bold', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>WEX Inc. (Demo)</span>
      </div>

      {/* Main Navigation Links */}
      <nav style={{ display: 'flex', gap: '2rem', marginRight: 'auto' }}>
        <button 
          onClick={() => onAreaChange('workspace')}
          style={{ 
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            fontSize: '0.95rem',
            color: globalArea === 'workspace' ? 'var(--accent-purple)' : 'var(--text-secondary)', 
            fontWeight: globalArea === 'workspace' ? 'bold' : 500, 
            borderBottom: globalArea === 'workspace' ? '2px solid var(--accent-purple)' : 'none', 
            height: '64px', 
            display: 'flex', 
            alignItems: 'center' 
          }}
        >
          Workspace
        </button>
        <button 
          onClick={() => onAreaChange('analytics')}
          style={{ 
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            fontSize: '0.95rem',
            color: globalArea === 'analytics' ? 'var(--accent-purple)' : 'var(--text-secondary)', 
            fontWeight: globalArea === 'analytics' ? 'bold' : 500, 
            borderBottom: globalArea === 'analytics' ? '2px solid var(--accent-purple)' : 'none', 
            height: '64px', 
            display: 'flex', 
            alignItems: 'center' 
          }}
        >
          Analytics
        </button>
        <button 
          onClick={handleAdminClick}
          style={{ 
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: isAdmin ? 'pointer' : 'not-allowed',
            fontSize: '0.95rem',
            color: globalArea === 'admin' ? 'var(--accent-purple)' : 'var(--text-secondary)', 
            fontWeight: globalArea === 'admin' ? 'bold' : 500, 
            borderBottom: globalArea === 'admin' ? '2px solid var(--accent-purple)' : 'none', 
            height: '64px', 
            display: 'flex', 
            alignItems: 'center',
            opacity: isAdmin ? 1 : 0.55,
            gap: '4px'
          }}
        >
          {!isAdmin && <Lock size={12} />}
          Admin
        </button>
      </nav>

      {/* Search Bar */}
      <div style={{ flex: 1, maxWidth: '28rem', margin: '0 2rem' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={18} style={{ position: 'absolute', left: '0.75rem', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search candidates, requisitions..." 
            style={{ 
              width: '100%', 
              background: 'rgba(248, 249, 250, 0.5)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '8px', 
              padding: '0.5rem 1rem 0.5rem 2.5rem', 
              fontSize: '0.875rem',
              color: 'var(--text-primary)',
              minHeight: '36px'
            }} 
          />
        </div>
      </div>

      {/* Trailing Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', borderRight: '1px solid var(--border-color)', paddingRight: '1rem' }}>
          <button className="btn btn-text" style={{ padding: '0.5rem', borderRadius: '50%', minHeight: 'auto' }}>
            <Bell size={20} color="var(--text-secondary)" />
          </button>
          <button className="btn btn-text" style={{ padding: '0.5rem', borderRadius: '50%', minHeight: 'auto' }}>
            <HelpCircle size={20} color="var(--text-secondary)" />
          </button>
          <button className="btn btn-text" style={{ padding: '0.5rem', borderRadius: '50%', minHeight: 'auto' }}>
            <Settings size={20} color="var(--text-secondary)" />
          </button>
        </div>

        {/* User Profile & Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem', position: 'relative' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-primary)', margin: 0, lineHeight: 1.2 }}>{currentUser.name.split(' ')[0]}</p>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500, margin: 0 }}>{currentUser.role}</p>
          </div>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.25rem', 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              padding: 0, 
              color: 'var(--text-secondary)' 
            }}
          >
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <img src={currentUser.avatar} alt="User avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <ChevronDown size={14} />
          </button>

          {isDropdownOpen && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '0.5rem',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              boxShadow: 'var(--shadow-md)',
              minWidth: '150px',
              zIndex: 100,
              padding: '0.5rem 0'
            }}>
              <button 
                onClick={() => {
                  alert('Profile Details:\n\nName: ' + currentUser.name + '\nRole: ' + currentUser.role + '\nEmail: ' + currentUser.email);
                  setIsDropdownOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '0.5rem 1rem',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  color: 'var(--text-primary)'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'none'}
              >
                <UserIcon size={14} /> Profile
              </button>
              <button 
                onClick={() => {
                  setIsDropdownOpen(false);
                  if (onLogout) onLogout();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '0.5rem 1rem',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  color: 'var(--accent-rose)'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'none'}
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
