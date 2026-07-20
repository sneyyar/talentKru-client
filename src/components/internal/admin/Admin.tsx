import React, { useState, useEffect } from 'react';
import { db, type User, type Questionnaire } from '../../../services/db';
import { SideNavBar } from './SideNavBar';
import { Award, Plus, Check, X } from 'lucide-react';

interface AdminProps {
  currentUser: User;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const Admin: React.FC<AdminProps> = ({ currentUser: _currentUser, onToast }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'settings'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [skills, setSkills] = useState<{ name: string; category: string; deprecated: boolean }[]>([]);
  const [questionnaires, setQuestionnaires] = useState<any[]>([]);
  
  // Form states
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCat, setNewSkillCat] = useState('Frontend');
  const [newQTitle, setNewQTitle] = useState('');
  const [newQDesc, setNewQDesc] = useState('');

  // Organization settings states
  const [orgName, setOrgName] = useState('WEX Inc.');
  const [orgDomain, setOrgDomain] = useState('wexinc.com');
  const [ssoEnabled, setSsoEnabled] = useState(true);

  useEffect(() => {
    setUsers(db.getUsers());
    setSkills(db.getSkills());
    setQuestionnaires(db.getQuestionnaires());
  }, []);

  const refreshDB = () => {
    setUsers(db.getUsers());
    setSkills(db.getSkills());
    setQuestionnaires(db.getQuestionnaires());
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName) return;
    const currentSkills = db.getSkills();
    if (currentSkills.some(s => s.name.toLowerCase() === newSkillName.toLowerCase())) {
      onToast("Skill already exists in registry.", "error");
      return;
    }
    const updated = [...currentSkills, { name: newSkillName, category: newSkillCat, deprecated: false }];
    db.saveSkills(updated);
    onToast(`Added skill "${newSkillName}" to directory`, "success");
    setNewSkillName('');
    refreshDB();
  };

  const handleToggleDeprecateSkill = (name: string) => {
    const current = db.getSkills();
    const updated = current.map(s => s.name === name ? { ...s, deprecated: !s.deprecated } : s);
    db.saveSkills(updated);
    const skill = updated.find(s => s.name === name);
    onToast(skill?.deprecated ? `Deprecated skill "${name}"` : `Restored skill "${name}"`, "info");
    refreshDB();
  };

  const handleAddQuestionnaire = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQTitle) return;
    const qns = db.getQuestionnaires();
    const newQ: Questionnaire = {
      id: `q_${qns.length + 1}`,
      title: newQTitle,
      description: newQDesc,
      questions: [
        { id: "q1", text: "Relevant work history & projects", type: "FreeText", required: true },
        { id: "q2", text: "Core technical capabilities alignment", type: "FreeText", required: true }
      ]
    };
    db.saveQuestionnaires([...qns, newQ]);
    onToast(`Created template "${newQTitle}"`, "success");
    setNewQTitle('');
    setNewQDesc('');
    refreshDB();
  };

  const saveOrgSettings = () => {
    onToast("Organization settings saved successfully!", "success");
  };

  // 1. Users Tab
  const renderUsers = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Users & Team Management</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Configure team access controls and view interviewer activity</p>
        </div>

        <div className="grid-2" style={{ alignItems: 'flex-start' }}>
          {/* User Roles table */}
          <div className="glass-panel" style={{ borderTop: '4px solid var(--accent-purple)' }}>
            <h4 style={{ fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '1rem' }}>Team Members</h4>
            <div style={{ overflowX: 'auto' }}>
              <table className="table" style={{ width: '100%', margin: 0 }}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Department</th>
                    <th>System Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: '500' }}>{u.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{u.department || 'General'}</td>
                      <td>
                        <select 
                          value={u.role}
                          onChange={(e) => {
                            const updated = users.map(user => user.id === u.id ? { ...user, role: e.target.value as any } : user);
                            db.saveUsers(updated);
                            refreshDB();
                            onToast(`Updated role of ${u.name} to ${e.target.value}`, 'success');
                          }}
                          style={{ height: '30px', minHeight: '30px', padding: '0 0.5rem', width: 'auto', fontSize: '0.8rem' }}
                        >
                          <option value="Recruiter">Recruiter</option>
                          <option value="HiringManager">Hiring Manager</option>
                          <option value="Interviewer">Interviewer</option>
                          <option value="HRManager">HR Manager</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Gamified Leaderboard */}
          <div className="glass-panel" style={{ borderTop: '4px solid var(--accent-blue)' }}>
            <h4 style={{ fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '1rem' }}>Interviewer Gamified Leaderboard</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>Top interviewers based on feedback speed & loop completions</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="flex-between" style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div className="flex-row" style={{ gap: '0.75rem' }}>
                  <Award size={18} style={{ color: 'gold' }} />
                  <div>
                    <p style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-primary)' }}>Lila Martinez</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>HM & Technical Reviewer</p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="badge badge-open" style={{ background: 'var(--accent-purple-glow)', color: 'var(--accent-purple)', border: 'none' }}>Interview Hero</span>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>12 loops conducted</p>
                </div>
              </div>
              <div className="flex-between" style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div className="flex-row" style={{ gap: '0.75rem' }}>
                  <Award size={18} style={{ color: 'silver' }} />
                  <div>
                    <p style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-primary)' }}>Samir Patel</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Staff Architect</p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="badge badge-blue" style={{ background: 'var(--bg-secondary)', color: 'var(--accent-blue)', border: 'none' }}>Fast Responder</span>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>8 loops conducted</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 2. Roles & Privileges Tab
  const renderRoles = () => {
    const rolesList = ['Admin', 'Recruiter', 'HiringManager', 'Interviewer', 'HRManager'];
    const privileges = [
      { name: 'System Configuration & Org Settings', allowed: ['Admin'] },
      { name: 'Manage Team Members & Assign Roles', allowed: ['Admin'] },
      { name: 'Create & Deprecate Requisitions', allowed: ['Admin', 'Recruiter', 'HRManager'] },
      { name: 'Sourced Candidate Resume Ingest', allowed: ['Admin', 'Recruiter'] },
      { name: 'Schedule Interview Round Loops', allowed: ['Admin', 'Recruiter'] },
      { name: 'Conduct Interviews & Log Feedback', allowed: ['Admin', 'Recruiter', 'HiringManager', 'Interviewer'] },
      { name: 'View Analytics & Funnel Yields', allowed: ['Admin', 'Recruiter', 'HiringManager', 'HRManager'] }
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Roles & Privileges Matrix</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>View authorization states and task privileges per user role</p>
        </div>

        <div className="glass-panel" style={{ borderTop: '4px solid var(--accent-purple)', padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ width: '100%', margin: 0, borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '1rem' }}>Privilege Action</th>
                  {rolesList.map(r => (
                    <th key={r} style={{ textAlign: 'center', padding: '1rem' }}>{r}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {privileges.map((p, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ fontWeight: '500', padding: '1rem' }}>{p.name}</td>
                    {rolesList.map(role => {
                      const isAllowed = p.allowed.includes(role);
                      return (
                        <td key={role} style={{ textAlign: 'center', padding: '1rem' }}>
                          {isAllowed ? (
                            <Check size={18} style={{ color: 'var(--accent-blue)', margin: 'auto' }} />
                          ) : (
                            <X size={18} style={{ color: 'var(--text-muted)', margin: 'auto' }} />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // 3. Organization Settings Tab
  const renderOrgSettings = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Organization Settings & Configs</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Configure organizational branding metadata and templating setups</p>
        </div>

        <div className="grid-2" style={{ alignItems: 'flex-start' }}>
          {/* Org Profile */}
          <div className="glass-panel" style={{ borderTop: '4px solid var(--accent-purple)' }}>
            <h4 style={{ fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '1.25rem' }}>Org Profile Settings</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Organization Name</label>
                <input 
                  type="text" 
                  value={orgName} 
                  onChange={(e) => setOrgName(e.target.value)} 
                  style={{ marginTop: '0.25rem' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Workspace Domain</label>
                <input 
                  type="text" 
                  value={orgDomain} 
                  onChange={(e) => setOrgDomain(e.target.value)} 
                  style={{ marginTop: '0.25rem' }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                <input 
                  type="checkbox" 
                  id="sso-toggle" 
                  checked={ssoEnabled} 
                  onChange={(e) => setSsoEnabled(e.target.checked)} 
                  style={{ width: 'auto', cursor: 'pointer' }}
                />
                <label htmlFor="sso-toggle" style={{ fontWeight: 'bold', fontSize: '0.85rem', cursor: 'pointer', color: 'var(--text-primary)' }}>Enforce SSO Authentication</label>
              </div>
              <button onClick={saveOrgSettings} className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>Save Settings</button>
            </div>
          </div>

          {/* Skills Registry */}
          <div className="glass-panel" style={{ borderTop: '4px solid var(--accent-blue)' }}>
            <h4 style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Skills Registry</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Register new key competencies or deprecate older skill sets</p>
            <form onSubmit={handleAddSkill} className="flex-row" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
              <input 
                type="text" 
                placeholder="e.g. Go, GraphQL..." 
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                style={{ minHeight: '38px', fontSize: '0.85rem' }}
              />
              <select 
                value={newSkillCat} 
                onChange={(e) => setNewSkillCat(e.target.value)}
                style={{ minHeight: '38px', fontSize: '0.85rem', width: '120px' }}
              >
                <option value="Frontend">Frontend</option>
                <option value="AI/ML">AI/ML</option>
                <option value="Data Science">Data Science</option>
                <option value="Product">Product</option>
              </select>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem', minHeight: '38px' }}>
                <Plus size={16} />
              </button>
            </form>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
              {skills.map((s, idx) => (
                <div key={idx} className="flex-between" style={{ padding: '0.5rem', background: 'var(--bg-secondary)', borderRadius: '6px' }}>
                  <span style={{ textDecoration: s.deprecated ? 'line-through' : 'none', color: s.deprecated ? 'var(--text-muted)' : 'var(--text-primary)', fontSize: '0.85rem' }}>
                    {s.name} ({s.category})
                  </span>
                  <button 
                    className={`btn ${s.deprecated ? 'btn-success' : 'btn-danger'}`} 
                    style={{ padding: '0.1rem 0.5rem', minHeight: '26px', fontSize: '0.75rem' }}
                    onClick={() => handleToggleDeprecateSkill(s.name)}
                  >
                    {s.deprecated ? 'Restore' : 'Deprecate'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Questionnaire Templates */}
          <div className="glass-panel" style={{ borderTop: '4px solid var(--accent-rose)', gridColumn: 'span 2' }}>
            <h4 style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Questionnaire Template Editor</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Create structured forms to send candidates pre-interview</p>
            <form onSubmit={handleAddQuestionnaire} className="grid-3" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label>Template Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. Backend Architecture Screening..."
                  value={newQTitle} 
                  onChange={(e) => setNewQTitle(e.target.value)}
                />
              </div>
              <div>
                <label>Brief Description</label>
                <input 
                  type="text" 
                  placeholder="Details of the questionnaire..."
                  value={newQDesc} 
                  onChange={(e) => setNewQDesc(e.target.value)}
                />
              </div>
              <div style={{ gridColumn: 'span 3', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">Create Template</button>
              </div>
            </form>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
              {questionnaires.map(q => (
                <div key={q.id} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <p style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{q.title}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{q.description}</p>
                  <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Default Questions:</p>
                    <ol style={{ paddingLeft: '1.25rem', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {q.questions.map((qn: any, i: number) => (
                        <li key={i}>{qn.text} ({qn.type})</li>
                      ))}
                    </ol>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'row', flex: 1, overflow: 'hidden', height: '100%', width: '100%' }}>
      <SideNavBar 
        activeTab={activeTab} 
        onNavigate={setActiveTab} 
      />
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', height: '100%' }}>
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'roles' && renderRoles()}
        {activeTab === 'settings' && renderOrgSettings()}
      </main>
    </div>
  );
};
