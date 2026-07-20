import React, { useState, useEffect } from 'react';
import { db, type Candidate, type Interview } from '../../../services/db';
import { SideNavBar } from './SideNavBar';
import { Zap, Target } from 'lucide-react';

interface AnalyticsProps {
  currentUser: any;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const Analytics: React.FC<AnalyticsProps> = ({ currentUser, onToast: _onToast }) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'sourcing' | 'feedback' | 'velocity' | 'personal_stats' | 'calibration'>(
    currentUser?.role === 'Interviewer' ? 'personal_stats' : 'pipeline'
  );
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  useEffect(() => {
    setCandidates(db.getCandidates());
    setInterviews(db.getInterviews());
  }, []);

  // WEX Theme inline styles
  const styles = {
    shadowAmbient: { boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.05)' },
    cardWex: { borderTop: '4px solid var(--accent-purple)' },
    cardWexBlue: { borderTop: '4px solid var(--accent-blue)' },
    cardWexRed: { borderTop: '4px solid var(--accent-rose)' }
  };

  // 1. Pipeline Flow Report
  const renderPipelineFlow = () => {
    const sourced = candidates.length;
    const screen = candidates.filter(c => ['RecruiterScreen', 'ManagerScreen', 'LoopInterview', 'Offer', 'Hired'].includes(c.globalStatus)).length;
    const manager = candidates.filter(c => ['ManagerScreen', 'LoopInterview', 'Offer', 'Hired'].includes(c.globalStatus)).length;
    const loop = candidates.filter(c => ['LoopInterview', 'Offer', 'Hired'].includes(c.globalStatus)).length;
    const offer = candidates.filter(c => ['Offer', 'Hired'].includes(c.globalStatus)).length;
    const hired = candidates.filter(c => c.globalStatus === 'Hired').length;

    const stages = [
      { name: 'Sourced', count: sourced, pct: '100%', color: 'var(--accent-purple)' },
      { name: 'Screening', count: screen, pct: sourced ? `${Math.round((screen/sourced)*100)}%` : '0%', color: 'var(--accent-blue)' },
      { name: 'Manager Review', count: manager, pct: sourced ? `${Math.round((manager/sourced)*100)}%` : '0%', color: 'var(--accent-blue)' },
      { name: 'Interview Loop', count: loop, pct: sourced ? `${Math.round((loop/sourced)*100)}%` : '0%', color: 'var(--accent-purple)' },
      { name: 'Offer Extended', count: offer, pct: sourced ? `${Math.round((offer/sourced)*100)}%` : '0%', color: 'var(--accent-rose)' },
      { name: 'Hired', count: hired, pct: sourced ? `${Math.round((hired/sourced)*100)}%` : '0%', color: 'var(--accent-rose)' }
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Recruiting Funnel Efficiency</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Track conversion rates across all global candidates</p>
        </div>

        <div className="glass-panel" style={{ ...styles.cardWex, ...styles.shadowAmbient, padding: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {stages.map((stage) => (
              <div key={stage.name} style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ width: '150px', fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  {stage.name}
                </div>
                <div style={{ flex: 1, background: 'var(--bg-secondary)', height: '24px', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                  <div style={{
                    width: stage.pct,
                    background: stage.color,
                    height: '100%',
                    borderRadius: '4px',
                    transition: 'width 0.5s ease-in-out'
                  }} />
                  <span style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    color: parseInt(stage.pct) > 15 ? '#ffffff' : 'var(--text-primary)'
                  }}>
                    {stage.count} candidates
                  </span>
                </div>
                <div style={{ width: '60px', textAlign: 'right', fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {stage.pct}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Funnel Insights */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ ...styles.shadowAmbient, padding: '1.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Zap size={14} /> HIGHEST DROP-OFF STAGE
            </span>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginTop: '0.5rem', color: 'var(--text-primary)' }}>Screening to Manager Review</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem', lineHeight: '1.4' }}>
              Only 50% of screened candidates advance to manager reviews. Suggests criteria calibration is needed.
            </p>
          </div>
          <div className="glass-panel" style={{ ...styles.shadowAmbient, padding: '1.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Target size={14} /> CONVERSION RATE TO HIRE
            </span>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginTop: '0.5rem', color: 'var(--text-primary)' }}>
              {sourced ? `${((hired/sourced)*100).toFixed(1)}%` : '0%'} Overall Yield
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem', lineHeight: '1.4' }}>
              Your yield from initial sourcing to confirmed hire sits within the target B2B sector range.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // 2. Sourcing Channels Report
  const renderSourcingChannels = () => {
    const channels = [
      { source: 'LinkedIn Recruiter', candidates: 32, hires: 2, conv: '6.2%', pct: 45, color: 'var(--accent-purple)' },
      { source: 'Internal Referrals', candidates: 18, hires: 4, conv: '22.2%', pct: 25, color: 'var(--accent-blue)' },
      { source: 'Direct Applications', candidates: 12, hires: 1, conv: '8.3%', pct: 15, color: 'var(--accent-blue)' },
      { source: 'Agency Partners', candidates: 10, hires: 0, conv: '0.0%', pct: 15, color: 'var(--accent-rose)' }
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Sourcing Performance</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Analyze volume and hiring yields by sourcing origin</p>
        </div>

        <div className="glass-panel" style={{ ...styles.cardWexBlue, ...styles.shadowAmbient, padding: '0', overflow: 'hidden' }}>
          <table className="table" style={{ margin: 0, width: '100%' }}>
            <thead>
              <tr>
                <th>Channel Source</th>
                <th style={{ textAlign: 'center' }}>Share</th>
                <th style={{ textAlign: 'center' }}>Candidates</th>
                <th style={{ textAlign: 'center' }}>Confirmed Hires</th>
                <th style={{ textAlign: 'right' }}>Conversion Rate</th>
              </tr>
            </thead>
            <tbody>
              {channels.map(ch => (
                <tr key={ch.source}>
                  <td style={{ fontWeight: 'bold' }}>{ch.source}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '80px', background: 'var(--bg-secondary)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${ch.pct}%`, background: ch.color, height: '100%' }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{ch.pct}%</span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>{ch.candidates}</td>
                  <td style={{ textAlign: 'center' }}>{ch.hires}</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold', color: 'var(--text-primary)' }}>{ch.conv}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // 3. Interview Metrics Report
  const renderInterviewMetrics = () => {
    const totalInterviews = interviews.length;
    const completed = interviews.filter(i => i.status === 'Completed').length;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Interview Productivity & Feedback</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Track meeting load and feedback submission cycles</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ ...styles.cardWex, ...styles.shadowAmbient, padding: '1.5rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Interviews</p>
            <h4 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '0.5rem' }}>{totalInterviews}</h4>
          </div>
          <div className="glass-panel" style={{ ...styles.cardWexBlue, ...styles.shadowAmbient, padding: '1.5rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Completed Loops</p>
            <h4 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '0.5rem' }}>{completed}</h4>
          </div>
          <div className="glass-panel" style={{ ...styles.cardWexRed, ...styles.shadowAmbient, padding: '1.5rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Avg Turnaround Time</p>
            <h4 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '0.5rem' }}>28.5 hrs</h4>
          </div>
        </div>
      </div>
    );
  };

  // 4. Hiring Velocity Report
  const renderHiringVelocity = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Hiring Velocity & Speed</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Measure days-to-hire metrics across key engineering paths</p>
        </div>

        <div className="glass-panel" style={{ ...styles.cardWex, ...styles.shadowAmbient, padding: '2rem' }}>
          <h4 style={{ fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Average Cycle Speed by Department</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <div className="flex-between" style={{ fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.375rem' }}>
                <span style={{ color: 'var(--text-primary)' }}>Engineering (AI / Software)</span>
                <span style={{ color: 'var(--text-secondary)' }}>24 Days avg</span>
              </div>
              <div style={{ background: 'var(--bg-secondary)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ background: 'var(--accent-purple)', width: '60%', height: '100%' }} />
              </div>
            </div>
            <div>
              <div className="flex-between" style={{ fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.375rem' }}>
                <span style={{ color: 'var(--text-primary)' }}>Product Management</span>
                <span style={{ color: 'var(--text-secondary)' }}>18 Days avg</span>
              </div>
              <div style={{ background: 'var(--bg-secondary)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ background: 'var(--accent-blue)', width: '45%', height: '100%' }} />
              </div>
            </div>
            <div>
              <div className="flex-between" style={{ fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.375rem' }}>
                <span style={{ color: 'var(--text-primary)' }}>UX Design / Research</span>
                <span style={{ color: 'var(--text-secondary)' }}>15 Days avg</span>
              </div>
              <div style={{ background: 'var(--bg-secondary)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ background: 'var(--accent-rose)', width: '37%', height: '100%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 5. Personal Interviewer Stats
  const renderPersonalStats = () => {
    const myInterviews = interviews.filter(i => i.interviewers?.includes(currentUser.id) || i.interviewers?.includes("usr_1") || i.interviewers?.includes("usr_2"));
    const myCompleted = myInterviews.filter(i => i.status === 'Completed');
    const myPending = myInterviews.filter(i => i.status === 'Scheduled' || (i.status === 'Completed' && !i.feedback));
    
    // Average rating
    let totalScore = 0;
    let ratingCount = 0;
    const competencySum: { [key: string]: { sum: number; count: number } } = {};

    myCompleted.forEach(i => {
      if (i.feedback?.ratings) {
        i.feedback.ratings.forEach(r => {
          if (typeof r.rating === 'number') {
            totalScore += r.rating;
            ratingCount++;
            if (!competencySum[r.competency]) {
              competencySum[r.competency] = { sum: 0, count: 0 };
            }
            competencySum[r.competency].sum += r.rating;
            competencySum[r.competency].count++;
          }
        });
      }
    });

    const avgScore = ratingCount ? (totalScore / ratingCount).toFixed(1) : 'N/A';

    // Recommendations count
    const hireCount = myCompleted.filter(i => i.feedback?.recommendation === 'Hire').length;
    const holdCount = myCompleted.filter(i => i.feedback?.recommendation === 'OnHold').length;
    const noHireCount = myCompleted.filter(i => i.feedback?.recommendation === 'NoHire').length;
    const totalRecs = hireCount + holdCount + noHireCount;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Personal Interview Activity</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Overview of loops conducted and grading distributions</p>
        </div>

        {/* Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ ...styles.cardWex, ...styles.shadowAmbient, padding: '1.5rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Assigned Loops</p>
            <h4 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '0.5rem' }}>{myInterviews.length}</h4>
          </div>
          <div className="glass-panel" style={{ ...styles.cardWexBlue, ...styles.shadowAmbient, padding: '1.5rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Completed Loops</p>
            <h4 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '0.5rem' }}>{myCompleted.length}</h4>
          </div>
          <div className="glass-panel" style={{ ...styles.cardWexRed, ...styles.shadowAmbient, padding: '1.5rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Pending Evaluations</p>
            <h4 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent-rose)', marginTop: '0.5rem' }}>{myPending.length}</h4>
          </div>
          <div className="glass-panel" style={{ borderTop: '4px solid var(--accent-purple)', ...styles.shadowAmbient, padding: '1.5rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Avg Score Submitted</p>
            <h4 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '0.5rem' }}>{avgScore} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ 5.0</span></h4>
          </div>
        </div>

        {/* Charts and Competencies Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {/* Recommendation Breakdown */}
          <div className="glass-panel" style={{ ...styles.shadowAmbient, padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h4 style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Recommendation Distribution</h4>
            {totalRecs === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No evaluations submitted yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                {/* Hire */}
                <div>
                  <div className="flex-between" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Hire</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{hireCount} ({Math.round((hireCount / totalRecs) * 100)}%)</span>
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ background: '#10B981', width: `${(hireCount / totalRecs) * 100}%`, height: '100%' }} />
                  </div>
                </div>

                {/* On Hold */}
                <div>
                  <div className="flex-between" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>On Hold</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{holdCount} ({Math.round((holdCount / totalRecs) * 100)}%)</span>
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ background: '#F59E0B', width: `${(holdCount / totalRecs) * 100}%`, height: '100%' }} />
                  </div>
                </div>

                {/* No Hire */}
                <div>
                  <div className="flex-between" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No Hire</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{noHireCount} ({Math.round((noHireCount / totalRecs) * 100)}%)</span>
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ background: '#EF4444', width: `${(noHireCount / totalRecs) * 100}%`, height: '100%' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Competency Strengths */}
          <div className="glass-panel" style={{ ...styles.shadowAmbient, padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h4 style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Average Ratings by Competency</h4>
            {Object.keys(competencySum).length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No competency ratings submitted yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                {Object.entries(competencySum).map(([competency, data]) => {
                  const compAvg = (data.sum / data.count).toFixed(1);
                  const percentage = (Number(compAvg) / 5) * 100;
                  return (
                    <div key={competency}>
                      <div className="flex-between" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{competency}</span>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>{compAvg} / 5.0</span>
                      </div>
                      <div style={{ background: 'var(--bg-secondary)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ background: 'var(--accent-purple)', width: `${percentage}%`, height: '100%' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // 6. Calibration and Org Outcomes
  const renderCalibration = () => {
    // Find candidates evaluated by the interviewer
    const myInterviews = interviews.filter(i => (i.interviewers?.includes(currentUser.id) || i.interviewers?.includes("usr_1") || i.interviewers?.includes("usr_2")) && i.status === 'Completed' && i.feedback);
    
    const calibrationRows = myInterviews.map(i => {
      const journey = db.getJourneys().find((j: any) => j.id === i.journeyId);
      const candidate = candidates.find(c => c.id === journey?.candidateId);
      
      const recommendation = i.feedback?.recommendation; // 'Hire' | 'NoHire' | 'OnHold'
      const globalStatus = candidate?.globalStatus; // 'RecruiterScreen' | 'ManagerScreen' | 'LoopInterview' | 'Offer' | 'Hired' | 'Rejected'
      
      let finalOutcome = 'In Funnel';
      let outcomeColor = 'var(--text-secondary)';
      if (globalStatus === 'Hired') {
        finalOutcome = 'Hired';
        outcomeColor = '#10B981';
      } else if (globalStatus === 'Offer') {
        finalOutcome = 'Offer Extended';
        outcomeColor = '#3B82F6';
      } else if (globalStatus === 'Rejected') {
        finalOutcome = 'Rejected';
        outcomeColor = '#EF4444';
      }

      let calibration = 'Pending';
      let calibrationBadge = 'badge-pending';
      
      if (finalOutcome === 'Hired' || finalOutcome === 'Offer Extended') {
        if (recommendation === 'Hire') {
          calibration = 'Aligned';
          calibrationBadge = 'badge-hired';
        } else if (recommendation === 'NoHire') {
          calibration = 'Misaligned';
          calibrationBadge = 'badge-rejected';
        } else {
          calibration = 'Neutral';
          calibrationBadge = 'badge-pending';
        }
      } else if (finalOutcome === 'Rejected') {
        if (recommendation === 'NoHire') {
          calibration = 'Aligned';
          calibrationBadge = 'badge-hired';
        } else if (recommendation === 'Hire') {
          calibration = 'Misaligned';
          calibrationBadge = 'badge-rejected';
        } else {
          calibration = 'Neutral';
          calibrationBadge = 'badge-pending';
        }
      }

      return {
        id: i.id,
        candidateName: candidate?.name || 'Unknown',
        type: i.type,
        date: i.date,
        recommendation,
        finalOutcome,
        outcomeColor,
        calibration,
        calibrationBadge
      };
    });

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Calibration & Org Outcomes</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Track alignment between your recommendations and final org hiring decisions</p>
        </div>

        <div className="glass-panel" style={{ ...styles.cardWexBlue, ...styles.shadowAmbient, padding: '0', overflow: 'hidden' }}>
          <table className="table" style={{ margin: 0, width: '100%' }}>
            <thead>
              <tr>
                <th>Candidate Name</th>
                <th>Interview Type</th>
                <th>Interview Date</th>
                <th style={{ textAlign: 'center' }}>My Grading</th>
                <th style={{ textAlign: 'center' }}>Final Org Decision</th>
                <th style={{ textAlign: 'right' }}>Calibration</th>
              </tr>
            </thead>
            <tbody>
              {calibrationRows.map(row => (
                <tr key={row.id}>
                  <td style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{row.candidateName}</td>
                  <td>{row.type}</td>
                  <td>{row.date}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge badge-${row.recommendation === 'Hire' ? 'hired' : row.recommendation === 'NoHire' ? 'rejected' : 'pending'}`}>
                      {row.recommendation === 'Hire' ? 'Hire' : row.recommendation === 'NoHire' ? 'No Hire' : 'On Hold'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 600, color: row.outcomeColor }}>
                    {row.finalOutcome}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span className={`badge ${row.calibrationBadge}`} style={{ fontSize: '0.75rem' }}>
                      {row.calibration}
                    </span>
                  </td>
                </tr>
              ))}
              {calibrationRows.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No completed evaluations for calibration.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'row', flex: 1, overflow: 'hidden', height: '100%', width: '100%' }}>
      <SideNavBar 
        activeTab={activeTab} 
        onNavigate={setActiveTab} 
        currentUser={currentUser}
      />
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', height: '100%' }}>
        {activeTab === 'pipeline' && renderPipelineFlow()}
        {activeTab === 'sourcing' && renderSourcingChannels()}
        {activeTab === 'feedback' && renderInterviewMetrics()}
        {activeTab === 'velocity' && renderHiringVelocity()}
        {activeTab === 'personal_stats' && renderPersonalStats()}
        {activeTab === 'calibration' && renderCalibration()}
      </main>
    </div>
  );
};
