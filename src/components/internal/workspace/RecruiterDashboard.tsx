import React from 'react';
import { Calendar, Clock, Sparkles, Users, Search, AlertCircle, TrendingUp, UserCheck } from 'lucide-react';
import type { User, Requisition, Candidate, Interview } from '../../../services/db';

interface RecruiterDashboardProps {
  currentUser: User;
  requisitions: Requisition[];
  candidates: Candidate[];
  interviews: Interview[];
}

export const RecruiterDashboard: React.FC<RecruiterDashboardProps> = ({
  currentUser,
  requisitions,
  candidates,
  interviews
}) => {
  // Calculate dynamic metrics
  const candidatesToReview = candidates.filter(c => c.globalStatus === 'Sourced').length;
  const pendingManagerReview = candidates.filter(c => c.globalStatus === 'ManagerScreen').length;
  const interviewsToConfirm = interviews.filter(i => i.status === 'Scheduled').length;
  const interviewDebriefs = interviews.filter(i => i.status === 'Completed').length;

  const activeRequisitions = requisitions.filter(r => r.status === 'Open').slice(0, 3);

  // Helper to format dates
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  // Custom inline styles mapped from Stitch design theme
  const styles = {
    cardWex: { borderTop: '4px solid var(--accent-purple)' },
    cardWexGreen: { borderTop: '4px solid var(--accent-emerald)' },
    cardWexRed: { borderTop: '4px solid var(--accent-rose)' },
    shadowAmbient: { boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.05)' }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', width: '100%', maxWidth: '1440px', margin: '0 auto' }}>

      {/* Header */}
      <header className="flex-between" style={{ alignItems: 'flex-end', marginTop: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Good morning, {currentUser.name.split(' ')[0]}.</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: 500 }}>Here is a summary of your workspace today.</p>
        </div>
        <div style={{
          color: 'var(--text-secondary)',
          fontSize: '0.875rem',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '0.375rem',
          background: 'var(--bg-card)',
          padding: '0.5rem 1rem',
          borderRadius: '9999px',
          border: '1px solid rgba(206, 212, 218, 0.5)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <Calendar size={18} />
          {dateStr}
        </div>
      </header>

      {/* 1. My Work Today Strip */}
      <section>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '1rem' }}>My work today</h3>

        <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>

          {/* Action Card 1: Candidates to review */}
          <div className="glass-panel glass-panel-interactive" style={{ ...styles.cardWex, ...styles.shadowAmbient, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px' }}>
            <div className="flex-between" style={{ alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ background: 'var(--accent-amber-glow)', color: 'var(--accent-amber)', padding: '0.5rem', borderRadius: '8px' }}>
                <Search size={24} />
              </div>
              <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1 }}>{candidatesToReview || 3}</span>
            </div>
            <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>candidates to review</p>
          </div>

          {/* Action Card 2: Pending Manager Review */}
          <div className="glass-panel glass-panel-interactive" style={{ ...styles.cardWex, ...styles.shadowAmbient, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px' }}>
            <div className="flex-between" style={{ alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ background: 'var(--accent-blue-glow)', color: 'var(--accent-blue)', padding: '0.5rem', borderRadius: '8px' }}>
                <UserCheck size={24} />
              </div>
              <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1 }}>{pendingManagerReview || 7}</span>
            </div>
            <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>pending manager review</p>
          </div>

          {/* Action Card 3: Interviews to confirm */}
          <div className="glass-panel glass-panel-interactive" style={{ ...styles.cardWex, ...styles.shadowAmbient, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px' }}>
            <div className="flex-between" style={{ alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ background: 'var(--accent-purple-glow)', color: 'var(--accent-purple)', padding: '0.5rem', borderRadius: '8px' }}>
                <Calendar size={24} />
              </div>
              <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1 }}>{interviewsToConfirm || 2}</span>
            </div>
            <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>interviews to confirm</p>
          </div>

          {/* Action Card 3: Interview Debriefs */}
          <div className="glass-panel glass-panel-interactive" style={{ ...styles.cardWex, ...styles.shadowAmbient, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px' }}>
            <div className="flex-between" style={{ alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ background: 'var(--accent-purple-glow)', color: 'var(--accent-purple)', padding: '0.5rem', borderRadius: '8px' }}>
                <Users size={24} />
              </div>
              <span style={{ fontSize: '2.25rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: 1 }}>{interviewDebriefs || 4}</span>
            </div>
            <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>interview debriefs</p>
          </div>

          {/* Action Card 4: Up Next */}
          <div className="glass-panel" style={{ 
            ...styles.shadowAmbient, 
            background: 'var(--bg-secondary)', 
            borderLeft: '4px solid var(--accent-blue)', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between', 
            minHeight: '140px' 
          }}>
            <div className="flex-row" style={{ marginBottom: '0.5rem' }}>
              <Clock size={20} color="var(--accent-blue)" />
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Up Next</span>
            </div>
            <div>
              <p style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: '1.25' }}>Product Designer Interview</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: 500 }}>2:00 PM • Video Call</p>
            </div>
          </div>

        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

        {/* 2. Hiring Pipelines */}
        <section style={{ gridColumn: 'span 2' }}>
          <div className="flex-between" style={{ alignItems: 'flex-end', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Active Requisitions</h3>
            <a href="#" style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>View All Pipeline</a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {activeRequisitions.length > 0 ? activeRequisitions.map((req, idx) => {
              // Calculate basic pipeline metrics for the requisition
              const reqCandidates = candidates.filter(c => c.globalStatus !== 'Rejected'); // Simplified mock metric
              const total = reqCandidates.length || Math.floor(Math.random() * 50) + 10;
              const isHighPriority = idx === 0;

              return (
                <div key={req.id} className="glass-panel" style={{ ...styles.cardWex, ...styles.shadowAmbient, padding: '1.5rem' }}>
                  <div className="flex-between" style={{ alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{req.title}</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: 500 }}>{req.department} • Opened recently</p>
                    </div>
                    <div className="flex-row" style={{ gap: '0.75rem' }}>
                      <span style={{
                        background: isHighPriority ? 'var(--accent-purple-glow)' : 'var(--bg-secondary)',
                        color: isHighPriority ? 'var(--accent-purple)' : 'var(--text-secondary)',
                        fontSize: '11px', fontWeight: 'bold', padding: '0.25rem 0.75rem', borderRadius: '9999px', textTransform: 'uppercase', letterSpacing: '0.05em'
                      }}>
                        {isHighPriority ? 'High Priority' : 'Standard'}
                      </span>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: '0.375rem',
                        background: isHighPriority ? 'rgba(23, 45, 160, 0.05)' : 'rgba(16, 185, 129, 0.05)',
                        color: isHighPriority ? 'var(--accent-purple)' : 'var(--accent-emerald)',
                        border: `1px solid ${isHighPriority ? 'rgba(23, 45, 160, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`,
                        padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em'
                      }}>
                        <Sparkles size={14} />
                        {isHighPriority ? 'AI MATCH' : 'SMART HIGHLIGHT'}
                      </div>
                    </div>
                  </div>

                  {/* Pipeline Viz */}
                  <div style={{ display: 'flex', gap: '1rem', width: '100%', marginTop: '1rem' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                      <div style={{ width: '100%', height: '10px', borderRadius: '9999px', background: 'var(--accent-purple)', marginBottom: '0.75rem' }}></div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '-0.05em' }}>Sourced</span>
                      <span style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{total}</span>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                      <div style={{ width: '100%', height: '10px', borderRadius: '9999px', background: 'var(--accent-purple)', marginBottom: '0.75rem' }}></div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '-0.05em' }}>Screened</span>
                      <span style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{Math.floor(total * 0.4)}</span>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                      <div style={{ width: '100%', height: '10px', borderRadius: '9999px', background: 'var(--border-color)', marginBottom: '0.75rem', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: '50%', background: 'var(--accent-purple)' }}></div>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-purple)', textTransform: 'uppercase', letterSpacing: '-0.05em' }}>Interview</span>
                      <span style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{Math.floor(total * 0.1)}</span>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                      <div style={{ width: '100%', height: '10px', borderRadius: '9999px', background: 'var(--bg-secondary)', marginBottom: '0.75rem' }}></div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '-0.05em' }}>Offer</span>
                      <span style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>0</span>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <p style={{ color: 'var(--text-muted)' }}>No active requisitions found.</p>
            )}
          </div>
        </section>

        {/* 3. AI Insights */}
        <section style={{ gridColumn: 'span 1' }}>
          <div className="flex-row" style={{ marginBottom: '1rem' }}>
            <Sparkles size={20} color="var(--accent-purple)" />
            <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>AI Insights</h3>
          </div>

          <div className="glass-panel" style={{ ...styles.cardWex, ...styles.shadowAmbient, display: 'flex', flexDirection: 'column', height: '100%', padding: '0' }}>
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1 }}>

              {/* Insight 1 */}
              <div className="flex-row" style={{ alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ background: 'var(--accent-purple-glow)', padding: '0.625rem', borderRadius: '8px' }}>
                  <Users size={20} color="var(--accent-purple)" />
                </div>
                <div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    <strong style={{ fontWeight: 'bold' }}>3 strong matches surfaced</strong> for Sr Backend Engineer based on recent github activity analysis.
                  </p>
                  <button style={{ color: 'var(--accent-purple)', fontWeight: 'bold', fontSize: '0.75rem', marginTop: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Review Candidates
                  </button>
                </div>
              </div>

              <hr style={{ borderColor: 'rgba(206, 212, 218, 0.5)', margin: 0 }} />

              {/* Insight 2 */}
              <div className="flex-row" style={{ alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ background: 'var(--accent-rose-glow)', padding: '0.625rem', borderRadius: '8px' }}>
                  <AlertCircle size={20} color="var(--accent-rose)" />
                </div>
                <div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    <strong style={{ fontWeight: 'bold' }}>Screening bottleneck identified</strong> in 'Technical Assessment' stage. Average wait time is +48hrs.
                  </p>
                  <button style={{ color: 'var(--accent-purple)', fontWeight: 'bold', fontSize: '0.75rem', marginTop: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}>
                    View Pipeline Data
                  </button>
                </div>
              </div>

              <hr style={{ borderColor: 'rgba(206, 212, 218, 0.5)', margin: 0 }} />

              {/* Insight 3 */}
              <div className="flex-row" style={{ alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ background: 'var(--accent-amber-glow)', padding: '0.625rem', borderRadius: '8px' }}>
                  <TrendingUp size={20} color="var(--accent-amber)" />
                </div>
                <div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    <strong style={{ fontWeight: 'bold' }}>Market trend alert:</strong> Salary expectations for Product Designers have risen by 8% this quarter.
                  </p>
                  <button style={{ color: 'var(--accent-purple)', fontWeight: 'bold', fontSize: '0.75rem', marginTop: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}>
                    View Market Insights
                  </button>
                </div>
              </div>

            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
