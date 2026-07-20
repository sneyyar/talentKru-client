import React, { useState } from 'react';
import { 
  Plus, Users, CheckCircle, Mail, Clock, Sparkles, Video, Trash2,
  Shield, Globe, HelpCircle, Minus, Lock, Briefcase
} from 'lucide-react';

interface InterviewAvailabilityProps {
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const InterviewAvailability: React.FC<InterviewAvailabilityProps> = ({ onToast }) => {
  // Selection states
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['System Design', 'Behavioral', 'Coding Interview']);
  const [timezone, setTimezone] = useState('America/Los_Angeles');
  
  const [weeklyAvailability, setWeeklyAvailability] = useState<{
    [key: string]: { enabled: boolean; blocks: { start: string; end: string }[] };
  }>({
    Monday: { enabled: true, blocks: [{ start: '10:00 AM', end: '05:00 PM' }] },
    Tuesday: { enabled: true, blocks: [{ start: '09:00 AM', end: '05:00 PM' }] },
    Wednesday: { enabled: true, blocks: [{ start: '09:00 AM', end: '12:00 PM' }, { start: '02:00 PM', end: '06:00 PM' }] },
    Thursday: { enabled: true, blocks: [{ start: '10:00 AM', end: '05:00 PM' }] },
    Friday: { enabled: true, blocks: [{ start: '09:00 AM', end: '05:00 PM' }] },
    Saturday: { enabled: false, blocks: [] },
    Sunday: { enabled: false, blocks: [] }
  });

  const [pacing, setPacing] = useState<'Back-to-back' | '30 min gap'>('30 min gap');
  const [maxPerWeek, setMaxPerWeek] = useState(10);
  const [maxPerDay, setMaxPerDay] = useState(3);
  const [minLeadTime, setMinLeadTime] = useState(2);
  const [maxLeadTime, setMaxLeadTime] = useState(21);
  const [overallStatus, setOverallStatus] = useState<'Available' | 'Paused' | 'Inactive'>('Available');
  const [selectedLevels, setSelectedLevels] = useState<string[]>(['L3', 'L4', 'L5', 'L6', 'L7']);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeOptions = [
    '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', 
    '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', 
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', 
    '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM'
  ];

  const interviewTypeOptions = [
    { id: 'System Design', label: 'System Design', desc: 'Architecture & scalability assessment', icon: Sparkles },
    { id: 'Behavioral', label: 'Behavioral', desc: 'Culture fit & past experiences', icon: Users },
    { id: 'HM Screen', label: 'HM Screen', desc: 'Hiring Manager initial chat', icon: Mail },
    { id: 'Coding Interview', label: 'Coding Interview', desc: 'Live coding & algorithms', icon: Video },
    { id: 'Technical Screen', label: 'Technical Screen', desc: 'General technical knowledge', icon: Briefcase }
  ];

  const handleToggleType = (typeId: string) => {
    if (selectedTypes.includes(typeId)) {
      setSelectedTypes(selectedTypes.filter(t => t !== typeId));
    } else {
      setSelectedTypes([...selectedTypes, typeId]);
    }
  };

  const handleToggleDay = (day: string) => {
    setWeeklyAvailability(prev => {
      const current = prev[day];
      return {
        ...prev,
        [day]: {
          enabled: !current.enabled,
          blocks: !current.enabled ? [{ start: '09:00 AM', end: '05:00 PM' }] : []
        }
      };
    });
  };

  const handleAddBlock = (day: string) => {
    setWeeklyAvailability(prev => {
      const current = prev[day];
      const lastBlock = current.blocks[current.blocks.length - 1];
      const newStart = lastBlock ? lastBlock.end : '09:00 AM';
      const idx = timeOptions.indexOf(newStart);
      const newEnd = idx !== -1 && idx + 4 < timeOptions.length ? timeOptions[idx + 4] : timeOptions[timeOptions.length - 1];
      
      return {
        ...prev,
        [day]: {
          ...current,
          blocks: [...current.blocks, { start: newStart, end: newEnd }]
        }
      };
    });
  };

  const handleRemoveBlock = (day: string, blockIndex: number) => {
    setWeeklyAvailability(prev => {
      const current = prev[day];
      return {
        ...prev,
        [day]: {
          ...current,
          blocks: current.blocks.filter((_, idx) => idx !== blockIndex)
        }
      };
    });
  };

  const handleUpdateBlock = (day: string, blockIndex: number, field: 'start' | 'end', value: string) => {
    setWeeklyAvailability(prev => {
      const current = prev[day];
      const updatedBlocks = current.blocks.map((block, idx) => {
        if (idx === blockIndex) {
          return { ...block, [field]: value };
        }
        return block;
      });
      return {
        ...prev,
        [day]: {
          ...current,
          blocks: updatedBlocks
        }
      };
    });
  };

  const handleSavePreferences = () => {
    onToast("Interview preferences and availability saved successfully!", "success");
  };

  const BriefcaseIcon = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
    </svg>
  );

  const styles = {
    cardWex: { borderTop: '4px solid var(--accent-purple)' },
    cardWexBlue: { borderTop: '4px solid var(--accent-blue)' },
    cardWexGreen: { borderTop: '4px solid var(--accent-emerald)' },
    cardWexRed: { borderTop: '4px solid var(--accent-rose)' },
    shadowAmbient: { boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.05)' }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', width: '100%', maxWidth: '1440px', margin: '0 auto', paddingBottom: '3rem' }}>
      
      {/* Header aligned exactly like Recruiter Dashboard */}
      <header className="flex-between" style={{ alignItems: 'flex-start', marginTop: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Interview Preferences</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: 500 }}>
            Configure your availability schedule, qualifications, and protection guidelines.
          </p>
        </div>
        
        {/* Overall Status Widget styled like Date/Status pills */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          background: 'var(--bg-card)',
          padding: '0.5rem 1rem',
          borderRadius: '9999px',
          border: '1px solid rgba(206, 212, 218, 0.5)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Overall Status:</span>
          <div style={{ display: 'flex', background: 'var(--bg-secondary)', padding: '2px', borderRadius: '6px' }}>
            {(['Available', 'Paused', 'Inactive'] as const).map(status => {
              const isActive = overallStatus === status;
              const dotColor = status === 'Available' ? '#10B981' : status === 'Paused' ? '#F59E0B' : '#94A3B8';
              return (
                <button
                  key={status}
                  onClick={() => setOverallStatus(status)}
                  style={{
                    border: 'none',
                    padding: '4px 10px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    borderRadius: '4px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: isActive ? 'var(--bg-card)' : 'transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                    transition: 'all 0.15s ease',
                    minHeight: 'unset'
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: dotColor }} />
                  {status}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Card 1: Who you can interview (Seniority Levels) */}
      <div className="glass-panel" style={{ ...styles.cardWex, ...styles.shadowAmbient, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={18} color="var(--accent-purple)" /> Who you can interview
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Select the candidate levels you are qualified to interview. <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Note: You cannot select levels above your current seniority (Sr. Staff).</span>
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {['L3 (Entry)', 'L4 (Software Engineer)', 'L5 (Senior)', 'L6 (Staff)', 'L7 (Sr. Staff)'].map(levelLabel => {
            const levelId = levelLabel.split(' ')[0];
            const isChecked = selectedLevels.includes(levelId);
            return (
              <label 
                key={levelId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  border: isChecked ? '1px solid var(--accent-purple)' : '1px solid var(--border-color)',
                  background: isChecked ? 'rgba(168, 85, 247, 0.05)' : 'var(--bg-card)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  transition: 'all 0.15s ease'
                }}
              >
                <input 
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {
                    if (isChecked) {
                      setSelectedLevels(selectedLevels.filter(l => l !== levelId));
                    } else {
                      setSelectedLevels([...selectedLevels, levelId]);
                    }
                  }}
                  style={{
                    accentColor: 'var(--accent-purple)',
                    cursor: 'pointer'
                  }}
                />
                {levelLabel}
              </label>
            );
          })}
          
          {/* Restricted L8 pill */}
          <div 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '6px 16px',
              borderRadius: '20px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-secondary)',
              opacity: 0.5,
              cursor: 'not-allowed',
              fontSize: '0.85rem',
              fontWeight: 500,
              color: 'var(--text-muted)'
            }}
            title="Restricted: Level above your current seniority"
          >
            <Lock size={12} />
            <span>L8 (Principal)</span>
          </div>
        </div>
      </div>

      {/* Card 2: What you can do (Competency choices) */}
      <div className="glass-panel" style={{ ...styles.cardWexBlue, ...styles.shadowAmbient, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={18} color="var(--accent-blue)" /> What you can do
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Select the types of interviews you are qualified and willing to conduct.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
          {interviewTypeOptions.map(option => {
            const isChecked = selectedTypes.includes(option.id);
            const Icon = option.icon;
            return (
              <label 
                key={option.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '1rem',
                  borderRadius: '10px',
                  border: isChecked ? '2px solid var(--accent-blue)' : '1px solid var(--border-color)',
                  background: isChecked ? 'rgba(59, 130, 246, 0.04)' : 'var(--bg-card)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: isChecked ? '0 2px 10px rgba(59, 130, 246, 0.05)' : 'none',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{
                    padding: '6px',
                    borderRadius: '6px',
                    background: isChecked ? 'var(--accent-blue)' : 'var(--bg-secondary)',
                    color: isChecked ? '#ffffff' : 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {option.id === 'Technical Screen' ? <BriefcaseIcon size={16} /> : <Icon size={16} />}
                  </div>
                  <input 
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleToggleType(option.id)}
                    style={{
                      width: '16px',
                      height: '16px',
                      accentColor: 'var(--accent-blue)',
                      cursor: 'pointer'
                    }}
                  />
                </div>
                <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{option.label}</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{option.desc}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Card 3: When you can do it (Weekly Recurring availability scheduler) */}
      <div className="glass-panel" style={{ ...styles.cardWexGreen, ...styles.shadowAmbient, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="var(--accent-emerald)" /> When you can do it
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Set your weekly recurring availability for interviews.
            </p>
          </div>

          {/* Timezone Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '6px 12px', boxShadow: 'var(--shadow-sm)' }}>
            <Globe size={14} color="var(--text-secondary)" />
            <select 
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '0.8rem',
                color: 'var(--text-primary)',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
              <option value="America/New_York">Eastern Time (US & Canada)</option>
              <option value="UTC">Greenwich Mean Time (UTC)</option>
              <option value="Europe/Paris">Central European Time (CET)</option>
            </select>
          </div>
        </div>

        {/* Schedule List */}
        <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
          {days.map((day, idx) => {
            const info = weeklyAvailability[day];
            const isLast = idx === days.length - 1;
            return (
              <div 
                key={day}
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  padding: '1.25rem 1.5rem',
                  borderBottom: isLast ? 'none' : '1px solid var(--border-color)',
                  background: info.enabled ? 'var(--bg-card)' : 'rgba(15, 23, 42, 0.01)',
                  opacity: info.enabled ? 1 : 0.6,
                  transition: 'all 0.15s ease',
                  gap: '1.5rem'
                }}
              >
                {/* Toggle and Day Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '130px', flexShrink: 0, paddingTop: '4px' }}>
                  <div
                    onClick={() => handleToggleDay(day)}
                    style={{
                      width: '38px',
                      minWidth: '38px',
                      height: '20px',
                      borderRadius: '10px',
                      background: info.enabled ? 'var(--accent-emerald)' : 'var(--border-color)',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'background 0.2s ease',
                      padding: 0,
                      flexShrink: 0,
                      display: 'inline-block'
                    }}
                  >
                    <div style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      background: '#ffffff',
                      position: 'absolute',
                      top: '3px',
                      left: info.enabled ? '21px' : '3px',
                      transition: 'left 0.2s ease',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
                    }} />
                  </div>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: info.enabled ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{day}</span>
                </div>

                {/* Blocks and Add Action */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {!info.enabled ? (
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', paddingTop: '4px' }}>Unavailable</span>
                  ) : info.blocks.length === 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', paddingTop: '4px' }}>
                      <button
                        onClick={() => handleAddBlock(day)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-emerald)',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: 0,
                          minHeight: 'unset'
                        }}
                      >
                        <Plus size={14} /> Add block
                      </button>
                    </div>
                  ) : (
                    <>
                      {info.blocks.map((block, blockIdx) => (
                        <div key={blockIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
                          {/* Dropdowns Row */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <select 
                              value={block.start}
                              onChange={(e) => handleUpdateBlock(day, blockIdx, 'start', e.target.value)}
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.825rem',
                                border: '1px solid var(--border-color)',
                                borderRadius: '6px',
                                background: 'var(--bg-primary)',
                                color: 'var(--text-primary)',
                                outline: 'none',
                                minWidth: '105px'
                              }}
                            >
                              {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>-</span>
                            <select 
                              value={block.end}
                              onChange={(e) => handleUpdateBlock(day, blockIdx, 'end', e.target.value)}
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.825rem',
                                border: '1px solid var(--border-color)',
                                borderRadius: '6px',
                                background: 'var(--bg-primary)',
                                color: 'var(--text-primary)',
                                outline: 'none',
                                minWidth: '105px'
                              }}
                            >
                              {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                          
                          {/* Delete button */}
                          <button
                            onClick={() => handleRemoveBlock(day, blockIdx)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-secondary)',
                              cursor: 'pointer',
                              padding: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              borderRadius: '4px',
                              marginLeft: 'auto',
                              minHeight: 'unset'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.color = 'var(--accent-rose)'}
                            onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                            title="Delete block"
                          >
                            <Trash2 size={14} />
                          </button>

                          {/* Render Add block to the right of the last delete button */}
                          {blockIdx === info.blocks.length - 1 && (
                            <button
                              onClick={() => handleAddBlock(day)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--accent-emerald)',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: 0,
                                minHeight: 'unset',
                                marginLeft: '1rem',
                                flexShrink: 0
                              }}
                            >
                              <Plus size={14} /> Add block
                            </button>
                          )}
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Card 4: How you protect your time */}
      <div className="glass-panel" style={{ ...styles.cardWexRed, ...styles.shadowAmbient, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} color="var(--accent-rose)" /> How you protect your time
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Set constraints to prevent burnout and ensure you have time to prepare and score.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', flexWrap: 'wrap' }}>
          {/* Pacing Control */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <strong style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pacing</strong>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Minimum time needed between interviews</p>
            </div>

            <div style={{ display: 'flex', background: 'var(--bg-secondary)', padding: '3px', borderRadius: '8px', width: 'fit-content' }}>
              <button
                onClick={() => setPacing('Back-to-back')}
                style={{
                  border: 'none',
                  padding: '6px 16px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  background: pacing === 'Back-to-back' ? 'var(--bg-card)' : 'transparent',
                  color: pacing === 'Back-to-back' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: pacing === 'Back-to-back' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.15s ease',
                  minHeight: 'unset'
                }}
              >
                Back-to-back
              </button>
              <button
                onClick={() => setPacing('30 min gap')}
                style={{
                  border: 'none',
                  padding: '6px 16px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  background: pacing === '30 min gap' ? 'var(--bg-card)' : 'transparent',
                  color: pacing === '30 min gap' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: pacing === '30 min gap' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.15s ease',
                  minHeight: 'unset'
                }}
              >
                30 min gap
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(244, 63, 94, 0.04)', border: '1px solid rgba(244, 63, 94, 0.12)', borderRadius: '8px', padding: '10px 12px' }}>
              <HelpCircle size={14} color="var(--accent-rose)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <p style={{ fontSize: '0.725rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                A 30-minute gap is recommended for Technical Screens to allow time to complete scorecards before the next candidate.
              </p>
            </div>
          </div>

          {/* Limits Control */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <strong style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Limits</strong>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Cap the volume of interviews</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.25rem' }}>
              {/* Weekly Limit Row */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Weekly Limit</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'var(--bg-primary)', overflow: 'hidden', height: '34px', width: '110px' }}>
                    <button
                      onClick={() => setMaxPerWeek(Math.max(1, maxPerWeek - 1))}
                      style={{
                        width: '32px',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRight: '1px solid var(--border-color)',
                        minHeight: 'unset',
                        padding: 0
                      }}
                    >
                      <Minus size={12} />
                    </button>
                    <input 
                      type="number"
                      value={maxPerWeek}
                      onChange={(e) => setMaxPerWeek(Math.max(1, Math.min(40, Number(e.target.value))))}
                      style={{
                        flex: 1,
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        color: 'var(--text-primary)',
                        outline: 'none',
                        padding: 0
                      }}
                    />
                    <button
                      onClick={() => setMaxPerWeek(Math.min(40, maxPerWeek + 1))}
                      style={{
                        width: '32px',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderLeft: '1px solid var(--border-color)',
                        minHeight: 'unset',
                        padding: 0
                      }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>interviews / week</span>
                </div>
              </div>

              {/* Daily Limit Row */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Daily Limit</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'var(--bg-primary)', overflow: 'hidden', height: '34px', width: '110px' }}>
                    <button
                      onClick={() => setMaxPerDay(Math.max(1, maxPerDay - 1))}
                      style={{
                        width: '32px',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRight: '1px solid var(--border-color)',
                        minHeight: 'unset',
                        padding: 0
                      }}
                    >
                      <Minus size={12} />
                    </button>
                    <input 
                      type="number"
                      value={maxPerDay}
                      onChange={(e) => setMaxPerDay(Math.max(1, Math.min(8, Number(e.target.value))))}
                      style={{
                        flex: 1,
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        color: 'var(--text-primary)',
                        outline: 'none',
                        padding: 0
                      }}
                    />
                    <button
                      onClick={() => setMaxPerDay(Math.min(8, maxPerDay + 1))}
                      style={{
                        width: '32px',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderLeft: '1px solid var(--border-color)',
                        minHeight: 'unset',
                        padding: 0
                      }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>interviews / day</span>
                </div>
              </div>
            </div>
          </div>

          {/* Lead Time Control */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <strong style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lead Time</strong>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Notice required for requests</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.25rem' }}>
              {/* Minimum Lead Time */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Minimum Notice</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'var(--bg-primary)', overflow: 'hidden', height: '34px', width: '110px' }}>
                    <button
                      onClick={() => setMinLeadTime(Math.max(0, minLeadTime - 1))}
                      style={{
                        width: '32px',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRight: '1px solid var(--border-color)',
                        minHeight: 'unset',
                        padding: 0
                      }}
                    >
                      <Minus size={12} />
                    </button>
                    <input 
                      type="number"
                      value={minLeadTime}
                      onChange={(e) => setMinLeadTime(Math.max(0, Number(e.target.value)))}
                      style={{
                        flex: 1,
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        color: 'var(--text-primary)',
                        outline: 'none',
                        padding: 0
                      }}
                    />
                    <button
                      onClick={() => setMinLeadTime(minLeadTime + 1)}
                      style={{
                        width: '32px',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderLeft: '1px solid var(--border-color)',
                        minHeight: 'unset',
                        padding: 0
                      }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>days min notice</span>
                </div>
              </div>

              {/* Maximum Lead Time */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Maximum Horizon</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'var(--bg-primary)', overflow: 'hidden', height: '34px', width: '110px' }}>
                    <button
                      onClick={() => setMaxLeadTime(Math.max(minLeadTime + 1, maxLeadTime - 1))}
                      style={{
                        width: '32px',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRight: '1px solid var(--border-color)',
                        minHeight: 'unset',
                        padding: 0
                      }}
                    >
                      <Minus size={12} />
                    </button>
                    <input 
                      type="number"
                      value={maxLeadTime}
                      onChange={(e) => setMaxLeadTime(Math.max(minLeadTime + 1, Number(e.target.value)))}
                      style={{
                        flex: 1,
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        color: 'var(--text-primary)',
                        outline: 'none',
                        padding: 0
                      }}
                    />
                    <button
                      onClick={() => setMaxLeadTime(maxLeadTime + 1)}
                      style={{
                        width: '32px',
                        height: '100%',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderLeft: '1px solid var(--border-color)',
                        minHeight: 'unset',
                        padding: 0
                      }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>days max horizon</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '1rem' }}>
        <button
          onClick={() => {
            onToast("Changes discarded.", "info");
          }}
          style={{
            background: 'none',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            cursor: 'pointer',
            minHeight: '38px'
          }}
          onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'none'}
        >
          Cancel
        </button>
        <button
          onClick={handleSavePreferences}
          style={{
            background: 'var(--accent-purple)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            minHeight: '38px'
          }}
          onMouseOver={(e) => e.currentTarget.style.background = 'var(--accent-purple-hover)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'var(--accent-purple)'}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};
