import React, { useState, useEffect } from 'react';
import { 
  db, type Candidate, type Requisition, type Questionnaire, type QuestionnaireResponse, type AvailabilitySlot, type Interview 
} from '../../services/db';
import { 
  Lock, Check, Play, Plus, X 
} from 'lucide-react';

interface CandidatePortalProps {
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const CandidatePortal: React.FC<CandidatePortalProps> = ({ onToast }) => {
  // Portal Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [tokenInput, setTokenInput] = useState('token_jane_doe');
  const [emailInput, setEmailInput] = useState('jane.doe@example.com');
  const [activeCandidate, setActiveCandidate] = useState<Candidate | null>(null);

  // Portal Navigation Tabs
  const [activeTab, setActiveTab] = useState<'dashboard' | 'questionnaires' | 'availability' | 'schedule'>('dashboard');

  // Database States
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);
  const [responses, setResponses] = useState<QuestionnaireResponse[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  // Form states
  const [activeQ, setActiveQ] = useState<Questionnaire | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [autosaveText, setAutosaveText] = useState<string | null>(null);

  // Slot editor states
  const [slotDate, setSlotDate] = useState('2026-06-15');
  const [slotStartTime, setSlotStartTime] = useState('09:00');
  const [slotEndTime, setSlotEndTime] = useState('10:00');
  const [slotTimezone, setSlotTimezone] = useState('America/Los_Angeles');
  const [slotType, setSlotType] = useState<AvailabilitySlot['type']>('ManagerScreen');

  // Load candidate resources
  useEffect(() => {
    if (activeCandidate) {
      setRequisitions(db.getRequisitions());
      setQuestionnaires(db.getQuestionnaires());
      
      const allResponses = db.getQuestionnaireResponses();
      const candResponses = allResponses.filter(r => r.candidateId === activeCandidate.id);
      setResponses(candResponses);

      const allSlots = db.getAvailabilitySlots();
      setSlots(allSlots[activeCandidate.id] || []);

      const allInterviews = db.getInterviews();
      const journeys = db.getJourneys().filter(j => j.candidateId === activeCandidate.id);
      const candInterviews = allInterviews.filter(i => journeys.some(j => j.id === i.journeyId));
      setInterviews(candInterviews);
    }
  }, [activeCandidate]);

  const refreshPortalData = () => {
    if (activeCandidate) {
      const allResponses = db.getQuestionnaireResponses();
      setResponses(allResponses.filter(r => r.candidateId === activeCandidate.id));

      const allSlots = db.getAvailabilitySlots();
      setSlots(allSlots[activeCandidate.id] || []);
    }
  };

  // ----------------------------------------------------
  // AUTHENTICATION FLOW
  // ----------------------------------------------------
  const handlePortalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput || !emailInput) {
      onToast("Please fill in the invitation token and your email.", 'error');
      return;
    }

    const cands = db.getCandidates();
    // Verify if email matches a candidate in database
    const matched = cands.find(c => c.email.toLowerCase() === emailInput.trim().toLowerCase());
    
    if (matched) {
      setActiveCandidate(matched);
      setIsAuthenticated(true);
      onToast(`Logged in successfully as ${matched.name}!`, 'success');
    } else {
      onToast("Validation failed. Check token or email spelling.", 'error');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveCandidate(null);
    setActiveQ(null);
  };

  // ----------------------------------------------------
  // QUESTIONNAIRE AUTOSAVE & SUBMIT
  // ----------------------------------------------------
  const startQuestionnaire = (q: Questionnaire) => {
    const existingResp = responses.find(r => r.questionnaireId === q.id);
    if (existingResp) {
      setAnswers(existingResp.answers);
      if (existingResp.status === 'Submitted') {
        onToast("This questionnaire has already been submitted.", 'info');
      }
    } else {
      setAnswers({});
    }
    setActiveQ(q);
  };

  const handleAnswerChange = (qId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  // Blur triggers autosave
  const handleInputBlur = (questionnaireId: string) => {
    if (!activeCandidate) return;
    setAutosaveText("Autosaving draft...");

    const allResponses = db.getQuestionnaireResponses();
    const idx = allResponses.findIndex(r => r.candidateId === activeCandidate.id && r.questionnaireId === questionnaireId);
    
    const draftResponse: QuestionnaireResponse = {
      id: `resp_${activeCandidate.id}_${questionnaireId}`,
      candidateId: activeCandidate.id,
      questionnaireId,
      answers,
      status: 'Draft',
      updatedAt: new Date().toISOString()
    };

    if (idx >= 0) {
      allResponses[idx] = draftResponse;
    } else {
      allResponses.push(draftResponse);
    }

    db.saveQuestionnaireResponses(allResponses);
    setTimeout(() => {
      setAutosaveText("Draft autosaved!");
      setTimeout(() => setAutosaveText(null), 1500);
      refreshPortalData();
    }, 600);
  };

  const handleSubmitQuestionnaire = (e: React.FormEvent, questionnaireId: string) => {
    e.preventDefault();
    if (!activeCandidate) return;

    // Check if required questions are answered
    const qObj = questionnaires.find(q => q.id === questionnaireId);
    if (qObj) {
      const missing = qObj.questions.filter(q => q.required && !answers[q.id]);
      if (missing.length > 0) {
        onToast(`Please fill out required fields: ${missing.map(q => q.text).join(', ')}`, 'error');
        return;
      }
    }

    const allResponses = db.getQuestionnaireResponses();
    const idx = allResponses.findIndex(r => r.candidateId === activeCandidate.id && r.questionnaireId === questionnaireId);
    
    const submitResponse: QuestionnaireResponse = {
      id: `resp_${activeCandidate.id}_${questionnaireId}`,
      candidateId: activeCandidate.id,
      questionnaireId,
      answers,
      status: 'Submitted',
      updatedAt: new Date().toISOString()
    };

    if (idx >= 0) {
      allResponses[idx] = submitResponse;
    } else {
      allResponses.push(submitResponse);
    }

    db.saveQuestionnaireResponses(allResponses);
    onToast("Questionnaire submitted successfully! Editing is now disabled.", 'success');
    setActiveQ(null);
    refreshPortalData();
  };

  // ----------------------------------------------------
  // AVAILABILITY SLOTS SCHEDULER
  // ----------------------------------------------------
  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCandidate) return;

    const allSlots = db.getAvailabilitySlots();
    const candSlots = allSlots[activeCandidate.id] || [];

    // Check overlaps
    const overlap = candSlots.some(s => s.date === slotDate && s.startTime === slotStartTime);
    if (overlap) {
      onToast("This time slot overlaps with an existing availability entry.", 'error');
      return;
    }

    const newSlot: AvailabilitySlot = {
      id: `slot_${Date.now()}`,
      date: slotDate,
      startTime: slotStartTime,
      endTime: slotEndTime,
      timezone: slotTimezone,
      type: slotType
    };

    candSlots.push(newSlot);
    allSlots[activeCandidate.id] = candSlots;
    db.saveAvailabilitySlots(allSlots);
    onToast("Availability slot added!", 'success');
    refreshPortalData();
  };

  const handleRemoveSlot = (slotId: string) => {
    if (!activeCandidate) return;
    const allSlots = db.getAvailabilitySlots();
    const candSlots = allSlots[activeCandidate.id] || [];
    const updated = candSlots.filter(s => s.id !== slotId);
    allSlots[activeCandidate.id] = updated;
    db.saveAvailabilitySlots(allSlots);
    onToast("Availability slot removed.", 'info');
    refreshPortalData();
  };

  // ----------------------------------------------------
  // RENDERING SECTIONS
  // ----------------------------------------------------

  // Challenge Login screen
  if (!isAuthenticated || !activeCandidate) {
    return (
      <div style={{ display: 'flex', minHeight: '90vh', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
        <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ background: 'var(--accent-purple-glow)', width: '48px', height: '48px', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-purple)', marginBottom: '0.75rem' }}>
              <Lock size={24} />
            </div>
            <h2>TalentKru Candidate Portal</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Authenticate with your token URL parameters.
            </p>
          </div>

          <form onSubmit={handlePortalLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label htmlFor="portal-token">Invitation Token:</label>
              <input 
                id="portal-token"
                type="text" 
                placeholder="token_xxxx_xxxx" 
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="portal-email">Confirm Email Address:</label>
              <input 
                id="portal-email"
                type="email" 
                placeholder="jane.doe@example.com" 
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Verify & Enter Portal
            </button>
          </form>

          <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '1.5rem', paddingTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <p><strong>Demo Tip:</strong> Use the default entries to test. Change candidate emails to check different applications.</p>
          </div>
        </div>
      </div>
    );
  }

  // Active candidate pipeline progress
  const journey = db.getJourneys().find(j => j.candidateId === activeCandidate.id);
  const activeReq = journey ? requisitions.find(r => r.id === journey.requisitionId) : null;

  return (
    <div className="app-container" style={{ maxWidth: '1000px', margin: '0 auto', padding: '1.5rem' }}>
      {/* Header */}
      <header className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>Welcome, {activeCandidate.name}!</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Candidate Portal • {activeCandidate.email}
          </p>
        </div>
        <button className="btn btn-secondary" onClick={handleLogout} style={{ minHeight: '38px', padding: '0.25rem 0.75rem', fontSize: '0.85rem' }}>
          Logout
        </button>
      </header>

      {/* Navigation tabs */}
      <nav aria-label="Portal Navigation" className="flex-row" style={{ gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', flexWrap: 'wrap' }}>
        <button 
          className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ minHeight: '36px', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          onClick={() => { setActiveTab('dashboard'); setActiveQ(null); }}
        >
          Applications
        </button>
        <button 
          className={`btn ${activeTab === 'questionnaires' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ minHeight: '36px', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          onClick={() => { setActiveTab('questionnaires'); setActiveQ(null); }}
        >
          Questionnaires
        </button>
        <button 
          className={`btn ${activeTab === 'availability' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ minHeight: '36px', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          onClick={() => { setActiveTab('availability'); setActiveQ(null); }}
        >
          Set Availability
        </button>
        <button 
          className={`btn ${activeTab === 'schedule' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ minHeight: '36px', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          onClick={() => { setActiveTab('schedule'); setActiveQ(null); }}
        >
          My Interviews
        </button>
      </nav>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {activeReq ? (
            <div className="glass-panel">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Active Application</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{activeReq.title} ({activeReq.department})</p>
              
              {/* Progress Steps tracker */}
              <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                {/* Visual bar behind */}
                <div style={{ position: 'absolute', top: '16px', left: '10%', right: '10%', height: '2px', background: 'var(--border-color)', zIndex: 0 }}></div>
                
                {/* Steps */}
                {(['Sourced', 'RecruiterScreen', 'ManagerScreen', 'LoopInterview', 'Hired'] as const).map((stage, idx) => {
                  const currentStages = ['Sourced', 'RecruiterScreen', 'ManagerScreen', 'LoopInterview', 'Decision', 'Complete', 'Hired'];
                  const journeyIdx = currentStages.indexOf(activeCandidate.globalStatus);
                  const stageIdx = currentStages.indexOf(stage);
                  
                  const isCompleted = journeyIdx >= stageIdx && activeCandidate.globalStatus !== 'Rejected';
                  const isActive = activeCandidate.globalStatus === stage;

                  return (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, flex: 1 }}>
                      <div 
                        style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '50%', 
                          background: isCompleted ? 'var(--accent-purple)' : 'var(--bg-tertiary)', 
                          border: `2px solid ${isActive ? 'var(--accent-purple)' : 'var(--border-color)'}`,
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          color: isCompleted ? 'white' : 'var(--text-muted)',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          boxShadow: isActive ? 'var(--shadow-glow)' : 'none'
                        }}
                      >
                        {isCompleted ? <Check size={16} /> : idx + 1}
                      </div>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.5rem', fontWeight: isActive ? 'bold' : 'normal', color: isActive ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {stage === 'RecruiterScreen' ? 'Recruiter' : stage === 'ManagerScreen' ? 'Manager' : stage === 'LoopInterview' ? 'Loop' : stage}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Status explanation */}
              <div style={{ marginTop: '2rem', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <p style={{ fontSize: '0.85rem' }}>
                  <strong>Current Status:</strong>{' '}
                  {activeCandidate.globalStatus === 'Sourced' && "Your resume was received. Our team will review it shortly."}
                  {activeCandidate.globalStatus === 'RecruiterScreen' && "Your application is under recruiter screen. We are preparing details."}
                  {activeCandidate.globalStatus === 'ManagerScreen' && "Next Step: Hiring Manager call. Please configure your availability slots."}
                  {activeCandidate.globalStatus === 'LoopInterview' && "You are advanced to the technical/behavioral loop panel."}
                  {activeCandidate.globalStatus === 'Hired' && "Congratulations! You have been offered a role at TalentKru!"}
                  {activeCandidate.globalStatus === 'Rejected' && "Thank you for interviewing. We've decided to proceed with other profiles."}
                </p>
              </div>
            </div>
          ) : (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--text-muted)' }}>No active applications linked to this portal session.</p>
            </div>
          )}
        </div>
      )}

      {/* QUESTIONNAIRES TAB */}
      {activeTab === 'questionnaires' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {activeQ ? (
            // Form filler
            <div className="glass-panel">
              <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem' }}>{activeQ.title}</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{activeQ.description}</p>
                </div>
                <button className="btn btn-text" onClick={() => setActiveQ(null)}>
                  <X size={18} /> Cancel
                </button>
              </div>

              {/* Autosave feedback badge */}
              {autosaveText && (
                <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--accent-purple)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--accent-purple)', width: 'fit-content', marginBottom: '1rem' }}>
                  {autosaveText}
                </div>
              )}

              <form onSubmit={(e) => handleSubmitQuestionnaire(e, activeQ.id)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {activeQ.questions.map(q => {
                  const isSubmitted = responses.find(r => r.questionnaireId === activeQ.id)?.status === 'Submitted';
                  return (
                    <div key={q.id}>
                      <label htmlFor={`q-${q.id}`}>{q.text} {q.required && <span style={{ color: 'var(--accent-rose)' }}>*</span>}</label>
                      
                      {q.type === 'FreeText' && (
                        <textarea 
                          id={`q-${q.id}`}
                          rows={4}
                          value={answers[q.id] || ''}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          onBlur={() => handleInputBlur(activeQ.id)}
                          disabled={isSubmitted}
                          required={q.required}
                        />
                      )}

                      {q.type === 'Dropdown' && (
                        <select
                          id={`q-${q.id}`}
                          value={answers[q.id] || ''}
                          onChange={(e) => {
                            handleAnswerChange(q.id, e.target.value);
                            // Set immediate autosave on select change
                            setTimeout(() => handleInputBlur(activeQ.id), 200);
                          }}
                          disabled={isSubmitted}
                          required={q.required}
                        >
                          <option value="">Select an option...</option>
                          {q.options?.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                        </select>
                      )}

                      {q.type === 'MultipleChoice' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.25rem' }}>
                          {q.options?.map((opt, i) => (
                            <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', marginBottom: 0, fontWeight: 'normal', cursor: isSubmitted ? 'not-allowed' : 'pointer' }}>
                              <input 
                                type="radio" 
                                name={`mc-${q.id}`} 
                                value={opt} 
                                checked={answers[q.id] === opt}
                                onChange={(e) => {
                                  handleAnswerChange(q.id, e.target.value);
                                  setTimeout(() => handleInputBlur(activeQ.id), 200);
                                }}
                                disabled={isSubmitted}
                                required={q.required}
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex-row" style={{ justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveQ(null)}>
                    Back
                  </button>
                  {responses.find(r => r.questionnaireId === activeQ.id)?.status !== 'Submitted' && (
                    <button type="submit" className="btn btn-primary">
                      Submit Response
                    </button>
                  )}
                </div>
              </form>
            </div>
          ) : (
            // Questionnaires List
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {questionnaires.map(q => {
                const resp = responses.find(r => r.questionnaireId === q.id);
                return (
                  <div key={q.id} className="glass-panel flex-between">
                    <div>
                      <h3>{q.title}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{q.description}</p>
                    </div>
                    <div className="flex-row" style={{ gap: '1rem' }}>
                      <span className={`badge badge-${resp ? resp.status.toLowerCase() : 'pending'}`}>
                        {resp ? resp.status : 'Awaiting'}
                      </span>
                      <button className="btn btn-secondary" onClick={() => startQuestionnaire(q)}>
                        {resp?.status === 'Submitted' ? 'View' : 'Start'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* AVAILABILITY SCHEDULER TAB */}
      {activeTab === 'availability' && (
        <div className="grid-2">
          {/* Add slot */}
          <div className="glass-panel">
            <h2>Add Availability Slot</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              Please input date/times when you are available for calls.
            </p>
            <form onSubmit={handleAddSlot} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label htmlFor="slot-date">Date:</label>
                <input 
                  id="slot-date"
                  type="date" 
                  value={slotDate} 
                  onChange={(e) => setSlotDate(e.target.value)} 
                  required 
                />
              </div>
              <div className="grid-2">
                <div>
                  <label htmlFor="slot-start">Start Time:</label>
                  <input 
                    id="slot-start"
                    type="time" 
                    value={slotStartTime} 
                    onChange={(e) => setSlotStartTime(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label htmlFor="slot-end">End Time:</label>
                  <input 
                    id="slot-end"
                    type="time" 
                    value={slotEndTime} 
                    onChange={(e) => setSlotEndTime(e.target.value)} 
                    required 
                  />
                </div>
              </div>
              <div>
                <label htmlFor="slot-timezone">Timezone:</label>
                <select 
                  id="slot-timezone"
                  value={slotTimezone} 
                  onChange={(e) => setSlotTimezone(e.target.value)}
                >
                  <option value="America/Los_Angeles">Pacific (PT)</option>
                  <option value="America/Denver">Mountain (MT)</option>
                  <option value="America/Chicago">Central (CT)</option>
                  <option value="America/New_York">Eastern (ET)</option>
                </select>
              </div>
              <div>
                <label htmlFor="slot-type">Interview Stage Type:</label>
                <select 
                  id="slot-type"
                  value={slotType} 
                  onChange={(e) => setSlotType(e.target.value as any)}
                >
                  <option value="RecruiterScreen">Recruiter Screen</option>
                  <option value="ManagerScreen">Hiring Manager Screen</option>
                  <option value="LoopInterview">Full Loop / Panels</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                <Plus size={16} /> Save Slot
              </button>
            </form>
          </div>

          {/* Current slots list */}
          <div className="glass-panel">
            <h2>Current Availability Slots</h2>
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '380px', overflowY: 'auto' }}>
              {slots.map(slot => (
                <div key={slot.id} className="flex-between" style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div>
                    <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{slot.date}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {slot.startTime} - {slot.endTime} ({slot.timezone})
                    </p>
                    <span className="badge badge-blue" style={{ fontSize: '0.7rem', marginTop: '0.25rem' }}>{slot.type}</span>
                  </div>
                  <button className="btn btn-text btn-danger" style={{ minHeight: 'auto', padding: '0.25rem' }} onClick={() => handleRemoveSlot(slot.id)}>
                    <X size={16} />
                  </button>
                </div>
              ))}
              {slots.length === 0 && (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No availability slots set. Add slots to enable recruiter scheduling.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE/MEETINGS VIEW TAB */}
      {activeTab === 'schedule' && (
        <div className="glass-panel">
          <h2>Your Scheduled Interviews</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            List of upcoming calls. When the time comes, click the meet link to join the video round directly.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {interviews.map(i => (
              <div key={i.id} className="flex-between" style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem' }}>{i.type} Round</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Date: {i.date} | Time: {i.startTime} - {i.endTime} ({i.timezone})
                  </p>
                  <span className={`badge badge-${i.status.toLowerCase()}`} style={{ marginTop: '0.5rem' }}>{i.status}</span>
                </div>
                {i.meetingLink && i.status === 'Scheduled' && (
                  <a href={i.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary">
                    <Play size={14} fill="currentColor" /> Join Zoom Meeting
                  </a>
                )}
              </div>
            ))}
            {interviews.length === 0 && (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No interviews scheduled yet. Once slots match reviewer times, links will show here.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
