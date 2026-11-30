import React, { useState, useEffect } from 'react';
import { db, type User } from '../services/db';
import { API_ENDPOINTS } from '../config/api';
import { Mail, Lock, Eye, EyeOff, Key, X } from 'lucide-react';
import redLogo from '../assets/talentkru-red-logo.svg';
import './Login.css';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  prefillEmail?: string;
  prefillPassword?: string;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, onToast, prefillEmail, prefillPassword }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showSSOModal, setShowSSOModal] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Sync prefill credentials
  useEffect(() => {
    if (prefillEmail !== undefined) {
      setEmail(prefillEmail);
    }
  }, [prefillEmail]);

  useEffect(() => {
    if (prefillPassword !== undefined) {
      setPassword(prefillPassword);
    }
  }, [prefillPassword]);

  // Load database users to show in SSO modal and demo helper
  useEffect(() => {
    setUsers(db.getUsers());
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      onToast("Please enter your email", "error");
      return;
    }
    if (!password) {
      onToast("Please enter your password", "error");
      return;
    }

    setLoading(true);
    try {
      // 1. Attempt login via TalentKru Local MCP REST API
      const tokenUrl = API_ENDPOINTS.token;
      const formBody = new URLSearchParams();
      formBody.append('username', email.trim());
      formBody.append('password', password);

      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
      });

      if (response.ok) {
        const tokenData = await response.json();
        const accessToken = tokenData.access_token;
        const refreshToken = tokenData.refresh_token;

        // Save tokens to localStorage
        localStorage.setItem('talentkru_mcp_access_token', accessToken);
        localStorage.setItem('talentkru_mcp_refresh_token', refreshToken);

        // Decode JWT payload to get roles
        let localRole: User['role'] = 'Interviewer';
        try {
          const payload = JSON.parse(atob(accessToken.split('.')[1]));
          const mcpRole = payload.roles?.[0] || 'Interviewer';
          localRole = mcpRole === 'Administrator' ? 'Admin' : mcpRole as User['role'];
        } catch (err) {
          console.error("Failed to parse JWT payload:", err);
        }

        // 2. Fetch User Profile from server
        const profileUrl = API_ENDPOINTS.currentUser;
        const profileResponse = await fetch(profileUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        });

        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          const matchedUser: User = {
            id: profileData.user_id,
            name: `${profileData.given_name} ${profileData.last_name}`,
            email: profileData.email,
            role: localRole,
            avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`,
            department: "Engineering"
          };

          if (rememberMe) {
            localStorage.setItem('talentkru_remembered_email', email.trim());
          } else {
            localStorage.removeItem('talentkru_remembered_email');
          }

          onToast(`Welcome back, ${matchedUser.name}!`, "success");
          onLoginSuccess(matchedUser);
          setLoading(false);
          return;
        } else {
          onToast("Failed to fetch user profile from server.", "error");
        }
      } else if (response.status === 401 || response.status === 422) {
        // Fall back to local mock checks if demo credentials are used
        const matchedUser = users.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase()
        );
        if (matchedUser && password === "password123") {
          if (rememberMe) {
            localStorage.setItem('talentkru_remembered_email', email.trim());
          } else {
            localStorage.removeItem('talentkru_remembered_email');
          }
          onToast(`Welcome back (Demo), ${matchedUser.name}!`, "success");
          onLoginSuccess(matchedUser);
          setLoading(false);
          return;
        }

        const errData = await response.json().catch(() => ({}));
        const errorDetail = errData.detail || "Invalid credentials or validation error";
        onToast(typeof errorDetail === 'string' ? errorDetail : "Invalid email or password", "error");
      } else {
        throw new Error("Server responded with error status: " + response.status);
      }
    } catch (error) {
      console.warn("TalentKru Local MCP Login failed, falling back to local simulation:", error);
      // Fallback to local simulation
      const matchedUser = users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );

      if (matchedUser) {
        if (rememberMe) {
          localStorage.setItem('talentkru_remembered_email', email.trim());
        } else {
          localStorage.removeItem('talentkru_remembered_email');
        }
        onToast(`Welcome back, ${matchedUser.name}!`, "success");
        onLoginSuccess(matchedUser);
      } else {
        onToast("User not found. Try 'sarah.j@talentkru.ai' or click a demo account below.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  // Load remembered email if present
  useEffect(() => {
    const savedEmail = localStorage.getItem('talentkru_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);



  const handleSSOLogin = (user: User) => {
    onToast(`SSO authentication successful as ${user.name}`, "success");
    onLoginSuccess(user);
    setShowSSOModal(false);
  };

  return (
    <div className="login-container">
      <main className="login-card">
        {/* Brand / Logo */}
        <div className="login-logo-container">
          <img src={redLogo} alt="TalentKru.ai" style={{ height: '3rem', width: 'auto' }} />
        </div>

        {/* Header */}
        <div className="login-header-centered">
          <h2>Welcome back</h2>
          <p>Sign in to your intelligent workspace.</p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleLoginSubmit}>
          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="login-email">Work Email</label>
            <div className="input-icon-container">
              <span className="input-icon">
                <Mail size={18} />
              </span>
              <input
                id="login-email"
                className="login-input"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-icon-container">
              <span className="input-icon">
                <Lock size={18} />
              </span>
              <input
                id="login-password"
                className="login-input"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  minHeight: 'auto',
                  display: 'flex',
                  alignItems: 'center'
                }}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Actions Row */}
          <div className="login-actions-row">
            <div className="remember-me-container" onClick={() => setRememberMe(!rememberMe)}>
              <input
                className="remember-me-checkbox"
                type="checkbox"
                id="remember-me"
                checked={rememberMe}
                onChange={() => {}} // Click on parent container handles state toggle
              />
              <label className="remember-me-label" htmlFor="remember-me" onClick={(e) => e.preventDefault()}>
                Remember me
              </label>
            </div>
            <button
              type="button"
              className="forgot-password-link"
              onClick={() => onToast("Password reset link simulation sent!", "info")}
            >
              Forgot password?
            </button>
          </div>

          {/* Submit Button */}
          <button 
            className="login-btn login-btn-primary" 
            type="submit" 
            style={{ marginTop: '0.75rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign in to Workspace'}
          </button>

          {/* SSO Button */}
          <button
            className="login-btn login-btn-sso"
            type="button"
            onClick={() => setShowSSOModal(true)}
          >
            <Key size={18} />
            Sign in with SSO
          </button>
        </form>

        {/* Footer Subtext */}
        <p className="login-footer-text">
          Don't have an account?{' '}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onToast("Please contact admin@talentkru.ai for access.", "info");
            }}
          >
            Contact your admin
          </a>
        </p>
      </main>

      {/* SSO Selection Modal Backdrop */}
      {showSSOModal && (
        <div className="sso-overlay" onClick={() => setShowSSOModal(false)}>
          <div className="sso-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
              <h3>SSO Login Simulator</h3>
              <button
                onClick={() => setShowSSOModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  minHeight: 'auto',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={20} />
              </button>
            </div>
            <p>Simulating enterprise single sign-on. Select an active TalentKru directory profile to authenticate instantly:</p>
            <div className="sso-options-list">
              {users.map((user) => (
                <button
                  key={user.id}
                  className="sso-user-item"
                  onClick={() => handleSSOLogin(user)}
                >
                  <img className="sso-user-avatar" src={user.avatar} alt={user.name} />
                  <div className="sso-user-details">
                    <span className="sso-user-name">{user.name}</span>
                    <span className="sso-user-role-dept">
                      {user.role} • {user.department || 'Management'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
