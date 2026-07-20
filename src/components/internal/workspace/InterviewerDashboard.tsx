import React from 'react';
import { Calendar, Clock, Edit3, Settings, ClipboardList, CheckCircle, Video } from 'lucide-react';
import { type User } from '../../../services/db';

interface InterviewerDashboardProps {
  currentUser: User;
  onNavigateTab: (tab: string) => void;
}

export const InterviewerDashboard: React.FC<InterviewerDashboardProps> = ({ currentUser, onNavigateTab }) => {
  const styles = {
    cardWex: { borderTop: '4px solid var(--accent-purple)' },
    cardWexGreen: { borderTop: '4px solid var(--accent-emerald)' },
    cardWexBlue: { borderTop: '4px solid var(--accent-blue)' },
    cardWexRed: { borderTop: '4px solid var(--accent-rose)' },
    shadowAmbient: { boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.05)' }
  };

  // Safe mock preferences in case they are missing on User
  const preferences = currentUser.preferences || {
    maxInterviewsPerDay: 2,
    maxInterviewsPerWeek: 6,
    preferredDays: ["Tuesday", "Thursday"],
    preferredTimes: ["10:00-12:00", "14:00-16:00"]
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', width: '100%', maxWidth: '1440px', margin: '0 auto', padding: '1.5rem', boxSizing: 'border-box' }}>
      
      {/* Header */}
      <header style={{ marginTop: '1rem' }}>
        <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Good morning, {currentUser.name.split(' ')[0]}.</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: 500 }}>Here is your committed schedule and loop alignment tasks today.</p>
      </header>

      {/* KPI Stats Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        
        {/* Card 1: Committed Interviews */}
        <div 
          onClick={() => onNavigateTab('my_interviews')}
          className="glass-panel glass-panel-interactive" 
          style={{ ...styles.cardWexBlue, ...styles.shadowAmbient, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px', cursor: 'pointer', padding: '1.25rem' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ background: 'var(--accent-blue-glow)', color: 'var(--accent-blue)', padding: '0.5rem', borderRadius: '8px' }}>
              <Calendar size={22} />
            </div>
            <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1 }}>2</span>
          </div>
          <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>upcoming interviews</p>
        </div>

        {/* Card 2: Pending Feedbacks */}
        <div 
          onClick={() => onNavigateTab('feedback')}
          className="glass-panel glass-panel-interactive" 
          style={{ ...styles.cardWexRed, ...styles.shadowAmbient, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px', cursor: 'pointer', padding: '1.25rem' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ background: 'var(--accent-rose-glow)', color: 'var(--accent-rose)', padding: '0.5rem', borderRadius: '8px' }}>
              <Edit3 size={22} />
            </div>
            <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1 }}>1</span>
          </div>
          <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>feedback forms pending</p>
        </div>

        {/* Card 3: Invitation Requests */}
        <div 
          onClick={() => onNavigateTab('my_interviews')}
          className="glass-panel glass-panel-interactive" 
          style={{ ...styles.cardWex, ...styles.shadowAmbient, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px', cursor: 'pointer', padding: '1.25rem' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ background: 'var(--accent-purple-glow)', color: 'var(--accent-purple)', padding: '0.5rem', borderRadius: '8px' }}>
              <ClipboardList size={22} />
            </div>
            <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1 }}>1</span>
          </div>
          <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>new slot requests</p>
        </div>

      </div>

      {/* Grid: Schedule and Preferences */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* Left Column: Today's Schedule */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Today's committed sessions</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            {/* Session 1 */}
            <div className="glass-panel" style={{ ...styles.shadowAmbient, padding: '1.5rem', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CheckCircle size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h4 style={{ fontWeight: 'bold', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Sarah Jenkins — Coding Round</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: '2px 8px', borderRadius: '999px' }}>Finished 10:30 AM</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>Senior Backend Architect Loop</p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button 
                    onClick={() => onNavigateTab('feedback')}
                    style={{
                      background: 'var(--accent-rose)',
                      color: '#ffffff',
                      border: 'none',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    Submit Feedback Form
                  </button>
                </div>
              </div>
            </div>

            {/* Session 2 */}
            <div className="glass-panel" style={{ ...styles.shadowAmbient, padding: '1.5rem', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent-blue-glow)', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h4 style={{ fontWeight: 'bold', fontSize: '0.95rem', color: 'var(--text-primary)' }}>Alex Mercer — ML & Algorithms</h4>
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--accent-blue)' }}>2:30 PM (In 1 hour)</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>AI Engineer Loop</p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <a 
                    href="https://zoom.us/mock" 
                    target="_blank" 
                    rel="noreferrer"
                    style={{
                      background: 'var(--accent-blue)',
                      color: '#ffffff',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      textDecoration: 'none'
                    }}
                  >
                    <Video size={12} /> Launch Zoom Meeting
                  </a>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Right Column: Preferences Panel */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Preferences</h3>
          
          <div className="glass-panel" style={{ ...styles.shadowAmbient, padding: '1.5rem', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Settings size={18} color="var(--text-muted)" />
              <h4 style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-primary)' }}>Availability Settings</h4>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Daily limits: </span>
                <strong style={{ color: 'var(--text-primary)' }}>Max {preferences.maxInterviewsPerDay} interviews / day</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Weekly limits: </span>
                <strong style={{ color: 'var(--text-primary)' }}>Max {preferences.maxInterviewsPerWeek} interviews / week</strong>
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Preferred Days:</span>
                <div style={{ display: 'flex', gap: '4px', marginTop: '0.25rem' }}>
                  {preferences.preferredDays.map((day, idx) => (
                    <span key={idx} style={{ padding: '2px 8px', background: 'var(--bg-secondary)', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--text-primary)', fontWeight: 'bold' }}>{day}</span>
                  ))}
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Preferred Hours:</span>
                <div style={{ display: 'flex', gap: '4px', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                  {preferences.preferredTimes.map((time, idx) => (
                    <span key={idx} style={{ padding: '2px 8px', background: 'rgba(27, 109, 254, 0.08)', color: 'var(--accent-blue)', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>{time}</span>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={() => onNavigateTab('availability')}
              style={{
                width: '100%',
                background: 'none',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                padding: '6px',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color-hover)';
                e.currentTarget.style.background = 'var(--bg-secondary)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              Configure availability
            </button>
          </div>
        </section>

      </div>

    </div>
  );
};
