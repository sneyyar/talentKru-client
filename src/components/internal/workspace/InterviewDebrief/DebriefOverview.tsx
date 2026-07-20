import React, { useState } from 'react';
import { Search, ChevronRight, Clock, CheckCircle } from 'lucide-react';

interface DebriefItem {
  id: string;
  candidateName: string;
  role: string;
  requisition: string;
  department: string;
  submittedDate: string;
  reviewers: string[];
  status: 'Pending Alignment' | 'Completed' | 'In Progress';
  consensus: 'Strong Hire' | 'Discrepancy (Tech Depth)' | 'Consensus (Hire)';
}

interface DebriefOverviewProps {
  onSelect: (id: string) => void;
}

export const DebriefOverview: React.FC<DebriefOverviewProps> = ({ onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Pending' | 'Completed'>('All');

  const debriefs: DebriefItem[] = [
    {
      id: 'sarah_jenkins',
      candidateName: 'Sarah Jenkins',
      role: 'Backend Architect',
      requisition: 'Senior Backend Engineer',
      department: 'Core Platform',
      submittedDate: 'Oct 27, 2026',
      reviewers: ['AC', 'BL', 'CD'],
      status: 'Pending Alignment',
      consensus: 'Discrepancy (Tech Depth)'
    },
    {
      id: 'jane_doe',
      candidateName: 'Jane Doe',
      role: 'Senior Frontend Developer',
      requisition: 'Frontend Lead',
      department: 'Consumer Experience',
      submittedDate: 'Oct 26, 2026',
      reviewers: ['AC', 'BL', 'CD', 'ES'],
      status: 'Completed',
      consensus: 'Strong Hire'
    },
    {
      id: 'alex_mercer',
      candidateName: 'Alex Mercer',
      role: 'AI Engineer',
      requisition: 'ML Scientist',
      department: 'Search & Recommendation',
      submittedDate: 'Oct 28, 2026',
      reviewers: ['BL', 'CD'],
      status: 'In Progress',
      consensus: 'Consensus (Hire)'
    }
  ];

  const filteredDebriefs = debriefs.filter(item => {
    const matchesSearch = 
      item.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.requisition.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeFilter === 'All') return matchesSearch;
    if (activeFilter === 'Pending') return matchesSearch && item.status !== 'Completed';
    if (activeFilter === 'Completed') return matchesSearch && item.status === 'Completed';
    return matchesSearch;
  });

  const getStatusStyle = (status: DebriefItem['status']) => {
    switch (status) {
      case 'Completed':
        return { background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' };
      case 'Pending Alignment':
        return { background: '#fffbeb', color: '#92400e', border: '1px solid #fde68a' };
      default:
        return { background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' };
    }
  };

  const getConsensusStyle = (consensus: DebriefItem['consensus']) => {
    if (consensus.includes('Discrepancy')) {
      return { background: '#fffbeb', color: '#b45309' };
    }
    return { background: '#ecfdf5', color: '#047857' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%', maxWidth: '1440px', margin: '0 auto', padding: '1.5rem', boxSizing: 'border-box' }}>
      
      {/* Header */}
      <header style={{ marginTop: '1rem' }}>
        <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Interview Debriefs</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: 500 }}>
          Align with interview panels, review scores, and log hiring decisions for loop completions.
        </p>
      </header>

      {/* Control Bar: Filters & Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Status Filter Tabs */}
        <div style={{ 
          display: 'inline-flex', 
          background: 'var(--bg-secondary)', 
          padding: '4px', 
          borderRadius: '8px', 
          border: '1px solid var(--border-color)' 
        }}>
          {(['All', 'Pending', 'Completed'] as const).map(tab => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                style={{
                  background: isActive ? 'var(--bg-card)' : 'transparent',
                  border: 'none',
                  padding: '6px 16px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  color: isActive ? 'var(--accent-purple)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 'bold' : 500,
                  borderRadius: '6px',
                  boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search candidate or role..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '0.5rem 0.75rem 0.5rem 2.25rem',
              fontSize: '0.875rem',
              outline: 'none',
              transition: 'border-color 0.15s ease'
            }}
          />
        </div>
      </div>

      {/* Debrief List Card */}
      <div 
        className="glass-panel" 
        style={{ 
          background: 'var(--bg-card)', 
          borderRadius: '12px', 
          border: '1px solid var(--border-color)',
          boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.05)',
          overflow: 'hidden'
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ 
              background: 'rgba(23, 45, 160, 0.04)', 
              borderBottom: '1px solid var(--border-color)',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              <th style={{ padding: '1rem' }}>Candidate</th>
              <th style={{ padding: '1rem' }}>Role & Department</th>
              <th style={{ padding: '1rem' }}>Reviewers</th>
              <th style={{ padding: '1rem' }}>AI Consensus</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem', width: '48px' }}></th>
            </tr>
          </thead>
          <tbody>
            {filteredDebriefs.length > 0 ? (
              filteredDebriefs.map(item => (
                <tr 
                  key={item.id}
                  onClick={() => onSelect(item.id)}
                  style={{ 
                    borderBottom: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(27, 109, 254, 0.03)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Candidate Cell */}
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <div style={{ 
                        width: '36px', 
                        height: '36px', 
                        borderRadius: '6px', 
                        background: 'var(--accent-purple-glow)', 
                        color: 'var(--accent-purple)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontWeight: 'bold', 
                        fontSize: '0.875rem',
                        border: '1px solid var(--border-color)' 
                      }}>
                        {item.candidateName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-primary)' }}>{item.candidateName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Submitted {item.submittedDate}</div>
                      </div>
                    </div>
                  </td>

                  {/* Role Cell */}
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-primary)' }}>{item.role}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.department}</div>
                  </td>

                  {/* Reviewers Cell */}
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {item.reviewers.map((rev, idx) => (
                        <div 
                          key={idx}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            fontSize: '10px',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          {rev}
                        </div>
                      ))}
                    </div>
                  </td>

                  {/* AI Consensus Cell */}
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 'bold', 
                      padding: '4px 8px', 
                      borderRadius: '4px',
                      ...getConsensusStyle(item.consensus)
                    }}>
                      {item.consensus}
                    </span>
                  </td>

                  {/* Status Cell */}
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 'bold', 
                      padding: '4px 8px', 
                      borderRadius: '4px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      ...getStatusStyle(item.status)
                    }}>
                      {item.status === 'Completed' ? <CheckCircle size={12} /> : <Clock size={12} />}
                      {item.status}
                    </span>
                  </td>

                  {/* Chevron Link Cell */}
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                    <ChevronRight size={16} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No candidate debriefs found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
