import { useState, useEffect } from 'react';
import { db, type User } from './services/db';
import { InternalApp } from './components/internal/InternalApp';
import { CandidatePortal } from './components/candidate/CandidatePortal';
import { Login } from './components/Login';
import { Sparkles, Users, Lock, Check, X } from 'lucide-react';
import './App.css';

interface Toast {
  id: string;
  msg: string;
  type: 'success' | 'info' | 'error';
}

function App() {
  // Global States
  const [appMode, setAppMode] = useState<'internal' | 'candidate'>('internal');
  const [users, setUsers] = useState<User[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('talentkru_is_logged_in') === 'true';
  });
  const [selectedUserId, setSelectedUserId] = useState<string>(() => {
    return localStorage.getItem('talentkru_logged_in_user_id') || '20000000-0000-0000-0000-000000000005';
  });
  const [prefillEmail, setPrefillEmail] = useState('');
  const [prefillPassword, setPrefillPassword] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showConsole, setShowConsole] = useState<boolean>(true);

  // Load database users
  useEffect(() => {
    setUsers(db.getUsers());
  }, []);

  // Global Toast function
  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts(prev => [...prev, { id, msg, type }]);
    
    // Auto dismiss after 3.5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const handleLoginSuccess = (user: User) => {
    setUsers(prevUsers => {
      if (!prevUsers.some(u => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase())) {
        const updated = [...prevUsers, user];
        db.saveUsers(updated);
        return updated;
      }
      return prevUsers;
    });
    setSelectedUserId(user.id);
    setIsLoggedIn(true);
    localStorage.setItem('talentkru_is_logged_in', 'true');
    localStorage.setItem('talentkru_logged_in_user_id', user.id);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('talentkru_is_logged_in');
    localStorage.removeItem('talentkru_logged_in_user_id');
    showToast("Logged out successfully", "info");
  };

  // Get active internal user details
  const activeUser = users.find(u => u.id === selectedUserId) || users[0];

  return (
    <div className="app-container" style={{ background: 'var(--bg-primary)', height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      
      {/* DEVELOPER PERSONA SWITCHER BAR */}
      {showConsole && (
        <section className="persona-switcher-bar" aria-label="Developer Persona Switcher">
          <div className="flex-row" style={{ gap: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={14} /> SIMULATOR CONSOLE
            </span>
            <div style={{ height: '14px', width: '1px', background: 'var(--border-color)' }}></div>
            <div className="persona-select-container">
              <button 
                className={`persona-btn ${appMode === 'internal' ? 'active' : ''}`}
                onClick={() => {
                  setAppMode('internal');
                  showToast("Switched to Internal Hiring App view", "info");
                }}
              >
                <Users size={12} /> Internal Hiring App
              </button>
              <button 
                className={`persona-btn ${appMode === 'candidate' ? 'active' : ''}`}
                onClick={() => {
                  setAppMode('candidate');
                  showToast("Switched to Candidate Portal view", "info");
                }}
              >
                <Lock size={12} /> Candidate Portal
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {appMode === 'internal' && (
              isLoggedIn && activeUser ? (
                <div className="flex-row" style={{ gap: '0.75rem' }}>
                  <label htmlFor="persona-select" style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: 0 }}>
                    Testing Persona:
                  </label>
                  <select
                    id="persona-select"
                    value={selectedUserId}
                    onChange={(e) => {
                      setSelectedUserId(e.target.value);
                      localStorage.setItem('talentkru_logged_in_user_id', e.target.value);
                      const userObj = users.find(u => u.id === e.target.value);
                      showToast(`Impersonating ${userObj?.name} (${userObj?.role})`, 'info');
                    }}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      fontSize: '0.8rem',
                      minHeight: '28px',
                      height: '28px',
                      padding: '0 0.5rem',
                      width: 'auto',
                      borderRadius: '4px'
                    }}
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.name} — {u.role}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex-row" style={{ gap: '0.75rem' }}>
                  <label htmlFor="demo-select" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 0 }}>
                    Demo Accounts Selector:
                  </label>
                  <select
                    id="demo-select"
                    value={prefillEmail}
                    onChange={(e) => {
                      const emailVal = e.target.value;
                      setPrefillEmail(emailVal);
                      if (emailVal) {
                        if (emailVal.endsWith('@wexinc-demo.local')) {
                          setPrefillPassword("TestPassword123!");
                        } else {
                          setPrefillPassword("password123");
                        }
                        const userObj = users.find(u => u.email === emailVal);
                        showToast(`Autofilled credentials for ${userObj?.name || emailVal}`, 'info');
                      } else {
                        setPrefillPassword('');
                      }
                    }}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      fontSize: '0.8rem',
                      minHeight: '28px',
                      height: '28px',
                      padding: '0 0.5rem',
                      width: 'auto',
                      borderRadius: '4px'
                    }}
                  >
                    <option value="">-- Select Demo Account --</option>
                    {users.map(u => (
                      <option key={u.id} value={u.email}>
                        {u.name} — {u.role}
                      </option>
                    ))}
                  </select>
                </div>
              )
            )}

            {appMode === 'candidate' && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 'bold' }}>✓ Web Link Sandbox</span> • Simulate candidates filling out parameters
              </div>
            )}

            <div style={{ height: '14px', width: '1px', background: 'var(--border-color)' }}></div>

            {/* Hide button */}
            <button 
              onClick={() => setShowConsole(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px',
                borderRadius: '4px'
              }}
              title="Hide Console"
              onMouseOver={(e) => e.currentTarget.style.color = '#ffffff'}
              onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              <X size={16} />
            </button>
          </div>
        </section>
      )}

      {/* ACTIVE APP ROUTER CONTAINER */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {appMode === 'internal' ? (
          isLoggedIn ? (
            activeUser ? (
              <InternalApp currentUser={activeUser} onToast={showToast} onLogout={handleLogout} />
            ) : (
              <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                Loading session...
              </div>
            )
          ) : (
            <Login 
              onLoginSuccess={(user) => {
                setPrefillEmail('');
                setPrefillPassword('');
                handleLoginSuccess(user);
              }} 
              onToast={showToast} 
              prefillEmail={prefillEmail}
              prefillPassword={prefillPassword}
            />
          )
        ) : (
          <CandidatePortal onToast={showToast} />
        )}
      </div>

      {/* FLOATING SHOW CONSOLE TOGGLE BUTTON */}
      {!showConsole && (
        <button
          onClick={() => setShowConsole(true)}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            background: '#1b1b1c',
            border: '1px solid var(--border-color)',
            color: '#ffffff',
            borderRadius: '20px',
            padding: '8px 16px',
            fontSize: '0.75rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            zIndex: 999,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: 'var(--shadow-lg)',
            transition: 'transform 0.15s ease'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <Sparkles size={12} style={{ color: '#a5b4fc' }} />
          Show Simulator
        </button>
      )}

      {/* TOAST SYSTEM CONTAINER */}
      <div className="toast-container" aria-live="polite">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`toast ${toast.type === 'success' ? 'toast-success' : toast.type === 'error' ? 'toast-error' : ''}`}
            role="alert"
          >
            {toast.type === 'success' && <Check size={16} style={{ color: 'var(--accent-emerald)' }} />}
            {toast.type === 'error' && <X style={{ color: 'var(--accent-rose)' }} />}
            {toast.type === 'info' && <Sparkles size={16} style={{ color: 'var(--accent-purple)' }} />}
            <span>{toast.msg}</span>
          </div>
        ))}
      </div>
      
    </div>
  );
}

export default App;
