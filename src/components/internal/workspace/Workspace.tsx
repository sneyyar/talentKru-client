import React, { useState, useEffect } from 'react';
import { 
  db, type Requisition, type Candidate, type InterviewJourney, type Interview, type User, type Feedback 
} from '../../../services/db';
import { 
  Search, Plus, Upload, Briefcase, Users, Calendar, CheckCircle, 
  AlertTriangle, MapPin, Mail, Clock, ArrowLeft, Sparkles, ChevronRight, Play,
  BarChart2, Edit3, MessageSquare, Video, Pencil
} from 'lucide-react';
import { RecruiterDashboard } from './RecruiterDashboard';
import { SideNavBar } from '../SideNavBar';
import { InterviewerDashboard } from './InterviewerDashboard';
import { InterviewDebriefs } from './InterviewDebrief/InterviewDebriefs';
import { InterviewAvailability } from './InterviewAvailability';

interface WorkspaceProps {
  currentUser: User;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({ currentUser, onToast }) => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'dashboard' | 'requisitions' | 'candidates' | 'interviews' | 'my_interviews' | 'feedback' | 'debriefs' | 'availability'>('dashboard');
  
  // Database States
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [journeys, setJourneys] = useState<InterviewJourney[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [questionnaires, setQuestionnaires] = useState<any[]>([]);
  const [qResponses, setQResponses] = useState<any[]>([]);

  // Selection states

  const [interviewInvites, setInterviewInvites] = useState([
    { id: 'inv_1', candidateName: 'Maya Lin', role: 'Senior Frontend Engineer', date: '2026-06-29', time: '2:00 PM - 3:00 PM', status: 'Pending', level: 'L5', department: 'Engineering', resumeUrl: 'https://talentkru.s3.amazonaws.com/resumes/maya_lin_resume.pdf', respondBy: 'Jun 29, 2026, 4:00 PM' }
  ]);
  const [committedInterviews, setCommittedInterviews] = useState([
    { id: 'c_1', name: 'Sarah Jenkins', role: 'Backend Architect', round: 'Coding Interview', date: '2026-06-28', time: '9:30 AM - 10:30 AM', status: 'Completed', level: 'L7', department: 'Engineering', resumeUrl: 'https://talentkru.s3.amazonaws.com/resumes/sarah_jenkins_resume.pdf' },
    { id: 'c_2', name: 'Alex Mercer', role: 'AI Engineer', round: 'System Design', date: '2026-06-28', time: '2:30 PM - 3:30 PM', status: 'Scheduled', zoom: 'https://zoom.us/mock', level: 'L6', department: 'Engineering', resumeUrl: 'https://talentkru.s3.amazonaws.com/resumes/alex_mercer_resume.pdf' },
    { id: 'c_3', name: 'Carlos Santana', role: 'Product Manager', round: 'Case Study', date: '2026-06-30', time: '11:00 AM - 12:00 PM', status: 'Scheduled', zoom: 'https://zoom.us/mock', level: 'L6', department: 'Product Management', resumeUrl: 'https://talentkru.s3.amazonaws.com/resumes/carlos_santana_resume.pdf' }
  ]);

  const [editingInterviewId, setEditingInterviewId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState<string>('');

  // Interviewer Feedback workflow states
  const [feedbackCandidate, setFeedbackCandidate] = useState<string | null>(null);
  const [interviewerFeedbackRec, setInterviewerFeedbackRec] = useState<'Hire' | 'NoHire' | 'OnHold'>('Hire');
  const [interviewerRatingComm, setInterviewerRatingComm] = useState(4);
  const [interviewerNotesComm, setInterviewerNotesComm] = useState('');
  const [interviewerRatingTech, setInterviewerRatingTech] = useState(4);
  const [interviewerNotesTech, setInterviewerNotesTech] = useState('');
  const [interviewerFeedbackSummary, setInterviewerFeedbackSummary] = useState('');
  const [isFeedbackSubmitted, setIsFeedbackSubmitted] = useState(false);

  const [selectedReq, setSelectedReq] = useState<Requisition | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

  // Req Detail Sub-tab
  const [reqTab, setReqTab] = useState<'pipeline' | 'matches' | 'interviews' | 'questionnaires'>('pipeline');

  // Search & Filter
  const [reqFilter, setReqFilter] = useState('');
  const [candSearch, setCandSearch] = useState('');
  const [candStatusFilter, setCandStatusFilter] = useState('All');

  // Forms states
  const [showCreateReqModal, setShowCreateReqModal] = useState(false);
  const [newReqTitle, setNewReqTitle] = useState('');
  const [newReqDept, setNewReqDept] = useState('Engineering');
  const [newReqLoc, setNewReqLoc] = useState('San Francisco, CA (Hybrid)');
  const [newReqHM, setNewReqHM] = useState('David Chen');
  const [newReqSkills, setNewReqSkills] = useState('React, TypeScript, CSS Layouts');

  const [showUploadResumeModal, setShowUploadResumeModal] = useState(false);
  const [uploadCandName, setUploadCandName] = useState('');
  const [uploadCandEmail, setUploadCandEmail] = useState('');
  const [uploadCandLoc, setUploadCandLoc] = useState('');
  const [uploadCandSkills, setUploadCandSkills] = useState('');
  const [uploadTargetReqId, setUploadTargetReqId] = useState('');

  // Scheduling states
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [schedulingJourney, setSchedulingJourney] = useState<InterviewJourney | null>(null);
  const [scheduleType, setScheduleType] = useState<Interview['type']>('Technical');
  const [scheduleDate, setScheduleDate] = useState('2026-06-15');
  const [scheduleTime, setScheduleTime] = useState('10:00');
  const [scheduleInterviewerId, setScheduleInterviewerId] = useState('usr_5');

  // Feedback states
  const [zoomTranscript, setZoomTranscript] = useState('');
  const [ratingComm, setRatingComm] = useState(3);
  const [notesComm, setNotesComm] = useState('');
  const [ratingTech, setRatingTech] = useState(3);
  const [notesTech, setNotesTech] = useState('');
  const [feedbackRec, setFeedbackRec] = useState<Feedback['recommendation']>('Hire');
  const [feedbackSummary, setFeedbackSummary] = useState('');


  // Load Database
  useEffect(() => {
    setRequisitions(db.getRequisitions());
    setCandidates(db.getCandidates());
    setJourneys(db.getJourneys());
    setInterviews(db.getInterviews());
    setUsers(db.getUsers());
    setQuestionnaires(db.getQuestionnaires());
    setQResponses(db.getQuestionnaireResponses());
  }, []);

  const refreshDB = () => {
    setRequisitions(db.getRequisitions());
    setCandidates(db.getCandidates());
    setJourneys(db.getJourneys());
    setInterviews(db.getInterviews());
    setUsers(db.getUsers());
    setQuestionnaires(db.getQuestionnaires());
    setQResponses(db.getQuestionnaireResponses());
  };

  // ----------------------------------------------------
  // BUSINESS HANDLERS
  // ----------------------------------------------------

  const handleCreateRequisition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReqTitle) return;
    const reqs = db.getRequisitions();
    const newReq: Requisition = {
      id: `req_${reqs.length + 1}`,
      title: newReqTitle,
      department: newReqDept,
      location: newReqLoc,
      hiringManager: newReqHM,
      recruiter: currentUser.name,
      status: 'Open',
      openRoles: 1,
      skills: newReqSkills.split(',').map(s => s.trim())
    };
    reqs.push(newReq);
    db.saveRequisitions(reqs);
    onToast(`Requisition "${newReqTitle}" created successfully!`, 'success');
    refreshDB();
    setShowCreateReqModal(false);
    setNewReqTitle('');
  };

  const handleResumeIngest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadCandName || !uploadCandEmail) {
      onToast("Please input Candidate Name and Email.", 'error');
      return;
    }

    // Add candidate
    const newCand = db.addCandidate({
      name: uploadCandName,
      email: uploadCandEmail,
      location: uploadCandLoc || "San Francisco, CA",
      skills: uploadCandSkills.split(',').map(s => s.trim())
    });

    // Link Requisition & create journey
    if (uploadTargetReqId) {
      db.createJourney(newCand.id, uploadTargetReqId);
    }

    onToast(`Parsed resume for ${uploadCandName} and matched!`, 'success');
    refreshDB();
    setShowUploadResumeModal(false);
    setUploadCandName('');
    setUploadCandEmail('');
    setUploadCandLoc('');
    setUploadCandSkills('');
  };

  const handleAdvanceStage = (journeyId: string, nextStage: Candidate['globalStatus']) => {
    db.transitionJourneyStage(journeyId, nextStage, currentUser.name, `Advanced to ${nextStage}`);
    onToast(`Advanced candidate stage to ${nextStage}!`, 'success');
    refreshDB();
    if (selectedCandidate) {
      setSelectedCandidate(db.getCandidates().find(c => c.id === selectedCandidate.id) || null);
    }
  };

  const handleOpenScheduleModal = (journey: InterviewJourney) => {
    setSchedulingJourney(journey);
    const candidate = candidates.find(c => c.id === journey.candidateId);
    const slots = db.getAvailabilitySlots()[candidate?.id || ''] || [];
    // Pre-populate time if possible
    if (slots.length > 0) {
      setScheduleDate(slots[0].date);
      setScheduleTime(slots[0].startTime);
    }
    setShowScheduleModal(true);
  };

  const handleScheduleInterview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingJourney) return;

    const ints = db.getInterviews();
    const interviewer = users.find(u => u.id === scheduleInterviewerId);
    const newInt: Interview = {
      id: `int_${ints.length + 1}`,
      journeyId: schedulingJourney.id,
      type: scheduleType,
      date: scheduleDate,
      startTime: scheduleTime,
      endTime: `${parseInt(scheduleTime.split(':')[0]) + 1}:00`, // mock 1 hour loop
      timezone: 'America/Los_Angeles',
      interviewers: [scheduleInterviewerId],
      status: 'Scheduled',
      meetingLink: `https://zoom.us/j/${Math.floor(1000000000 + Math.random() * 9000000000)}`
    };

    ints.push(newInt);
    db.saveInterviews(ints);
    onToast(`Scheduled ${scheduleType} interview with ${interviewer?.name}!`, 'success');
    refreshDB();
    setShowScheduleModal(false);
  };

  const handleGenerateFeedbackDraft = () => {
    if (!zoomTranscript) {
      onToast("Please paste Zoom transcript first.", 'error');
      return;
    }
    const draft = db.generateMockAIDraft(zoomTranscript);
    if (draft.ratings && draft.ratings.length >= 2) {
      setRatingComm(draft.ratings[0].rating);
      setNotesComm(draft.ratings[0].notes);
      setRatingTech(draft.ratings[1].rating);
      setNotesTech(draft.ratings[1].notes);
    }
    setFeedbackRec(draft.recommendation || 'Hire');
    setFeedbackSummary(draft.summaryNotes || '');
    onToast("AI feedback draft generated successfully!", 'success');
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInterview) return;

    const ints = db.getInterviews();
    const interview = ints.find(i => i.id === selectedInterview.id);
    if (!interview) return;

    interview.status = 'Completed';
    interview.feedback = {
      recommendation: feedbackRec,
      ratings: [
        { competency: "Communication & Sync", rating: ratingComm, notes: notesComm },
        { competency: "Technical Architecture", rating: ratingTech, notes: notesTech }
      ],
      summaryNotes: feedbackSummary,
      transcriptText: zoomTranscript,
      submittedAt: new Date().toISOString(),
      submittedBy: currentUser.name
    };

    db.saveInterviews(ints);
    onToast("Interview ratings and feedback saved!", 'success');
    refreshDB();
    setSelectedInterview(interview);
    // Reset feedback fields
    setZoomTranscript('');
    setNotesComm('');
    setNotesTech('');
    setFeedbackSummary('');
  };



  // ----------------------------------------------------
  // HELPER CALCULATIONS
  // ----------------------------------------------------

  const getJourneyForCandidate = (candId: string) => journeys.find(j => j.candidateId === candId);
  const getCandidateForJourney = (jrnId: string) => {
    const jrn = journeys.find(j => j.id === jrnId);
    return candidates.find(c => c.id === jrn?.candidateId);
  };
  const getReqForJourney = (jrnId: string) => {
    const jrn = journeys.find(j => j.id === jrnId);
    return requisitions.find(r => r.id === jrn?.requisitionId);
  };

  // ----------------------------------------------------
  // COMPONENT RENDERS
  // ----------------------------------------------------

  // 1. DASHBOARD
  const renderDashboard = () => {
    if (currentUser.role === 'Recruiter') {
      return (
        <RecruiterDashboard 
          currentUser={currentUser}
          requisitions={requisitions}
          candidates={candidates}
          interviews={interviews}
        />
      );
    }

    const pendingAvailability = candidates.filter(c => c.globalStatus === 'ManagerScreen');
    const pendingFeedback = interviews.filter(i => i.status === 'Scheduled' && new Date(i.date) < new Date());

    return (
      <div className="flex-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '2rem' }}>
        <div className="flex-between">
          <div>
            <h1 style={{ fontSize: '2rem' }}>Hello, {currentUser.name}!</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Here is your TalentKru.ai recruiting metrics summary for today.</p>
          </div>
          <div className="flex-row">
            <button className="btn btn-secondary" onClick={() => setShowUploadResumeModal(true)}>
              <Upload size={18} /> Ingest Resume
            </button>
            <button className="btn btn-primary" onClick={() => setShowCreateReqModal(true)}>
              <Plus size={18} /> Create Requisition
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid-3">
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'var(--accent-purple-glow)', padding: '0.75rem', borderRadius: '8px', color: 'var(--accent-purple)' }}>
              <Briefcase size={24} />
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Open Requisitions</p>
              <h3>{requisitions.filter(r => r.status === 'Open').length} Jobs</h3>
            </div>
          </div>
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'var(--accent-emerald-glow)', padding: '0.75rem', borderRadius: '8px', color: 'var(--accent-emerald)' }}>
              <Users size={24} />
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Candidates</p>
              <h3>{candidates.length} In-Process</h3>
            </div>
          </div>
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'var(--accent-blue-glow)', padding: '0.75rem', borderRadius: '8px', color: 'var(--accent-blue)' }}>
              <Calendar size={24} />
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Interviews Conducted</p>
              <h3>{interviews.filter(i => i.status === 'Completed').length} Completed</h3>
            </div>
          </div>
        </div>

        {/* Alerts & Tasks */}
        <div className="grid-2">
          {/* Alerts panel */}
          <div className="glass-panel">
            <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={18} className="badge-pending" style={{ background: 'none', border: 'none' }} /> Pending Tasks & Alerts
            </h3>
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {pendingAvailability.map(c => {
                const slots = db.getAvailabilitySlots()[c.id] || [];
                return (
                  <div key={c.id} className="flex-between" style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px' }}>
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{c.name} Awaiting Schedule</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {slots.length > 0 ? `${slots.length} availability slots submitted` : 'No availability slots yet'}
                      </p>
                    </div>
                    {slots.length > 0 && (
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.25rem 0.5rem', minHeight: '32px', fontSize: '0.8rem' }}
                        onClick={() => {
                          const j = journeys.find(jn => jn.candidateId === c.id);
                          if (j) handleOpenScheduleModal(j);
                        }}
                      >
                        Schedule
                      </button>
                    )}
                  </div>
                );
              })}
              {pendingFeedback.map(i => {
                const j = journeys.find(jn => jn.id === i.journeyId);
                const c = candidates.find(cand => cand.id === j?.candidateId);
                return (
                  <div key={i.id} className="flex-between" style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px' }}>
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>Leave Feedback: {c?.name}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{i.type} on {i.date} {i.startTime}</p>
                    </div>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.25rem 0.5rem', minHeight: '32px', fontSize: '0.8rem' }}
                      onClick={() => {
                        setSelectedInterview(i);
                        setActiveTab('interviews');
                      }}
                    >
                      Rate
                    </button>
                  </div>
                );
              })}
              {pendingAvailability.length === 0 && pendingFeedback.length === 0 && (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>All tasks completed!</p>
              )}
            </div>
          </div>

          {/* Active Job Pipelines summary */}
          <div className="glass-panel">
            <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>Pipeline Summary</h3>
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {requisitions.map(r => {
                const reqJourneys = journeys.filter(j => j.requisitionId === r.id);
                return (
                  <div 
                    key={r.id} 
                    className="flex-between" 
                    style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px', cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedReq(r);
                      setActiveTab('requisitions');
                      setReqTab('pipeline');
                    }}
                  >
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{r.title}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.department} • {r.location}</p>
                    </div>
                    <div className="flex-row" style={{ gap: '0.5rem' }}>
                      <span className="badge badge-blue">{reqJourneys.length} candidates</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Unified "My Interviews" view combining upcoming scheduled interviews and requests grouped by date
  const renderMyInterviews = () => {
    const unifiedItems = [
      ...committedInterviews.filter(c => c.status === 'Scheduled').map(c => ({
        id: c.id,
        candidateName: c.name,
        role: c.role,
        round: c.round,
        date: c.date,
        time: c.time,
        isRequest: false,
        status: c.status,
        zoom: c.zoom,
        level: (c as any).level || 'L5',
        department: (c as any).department || 'Engineering',
        resumeUrl: (c as any).resumeUrl || '#',
        respondBy: undefined
      })),
      ...interviewInvites.map(i => ({
        id: i.id,
        candidateName: i.candidateName,
        role: i.role,
        round: 'Panel / Technical',
        date: i.date,
        time: i.time,
        isRequest: true,
        status: 'Pending',
        zoom: undefined,
        level: (i as any).level || 'L5',
        department: (i as any).department || 'Engineering',
        resumeUrl: (i as any).resumeUrl || '#',
        respondBy: (i as any).respondBy
      }))
    ];

    const uniqueDates = Array.from(new Set(unifiedItems.map(item => item.date))).sort();

    const formatDateLabel = (dateStr: string) => {
      try {
        const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
        return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', options);
      } catch {
        return dateStr;
      }
    };

    const isLaunchEnabled = (dateStr: string, timeStr: string) => {
      try {
        const [startRaw, endRaw] = timeStr.split(' - ');
        
        const parseTime = (raw: string) => {
          const [time, modifier] = raw.split(' ');
          let [hours, minutes] = time.split(':').map(Number);
          if (modifier === 'PM' && hours < 12) hours += 12;
          if (modifier === 'AM' && hours === 12) hours = 0;
          return { hours, minutes };
        };

        const start = parseTime(startRaw);
        const end = parseTime(endRaw);

        const now = new Date();
        
        const startDateTime = new Date(dateStr + 'T12:00:00');
        startDateTime.setHours(start.hours, start.minutes, 0, 0);

        const endDateTime = new Date(dateStr + 'T12:00:00');
        endDateTime.setHours(end.hours, end.minutes, 0, 0);

        const tenMinutesBeforeStart = new Date(startDateTime.getTime() - 10 * 60 * 1000);

        return now >= tenMinutesBeforeStart && now <= endDateTime;
      } catch {
        return false;
      }
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
        <header>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>My Interviews</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Review your committed schedule and respond to new requests in chronological order.
          </p>
        </header>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {uniqueDates.map(date => {
            const itemsOnDate = unifiedItems.filter(item => item.date === date);
            return (
              <div key={date} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h3 style={{ 
                  fontSize: '0.9rem', 
                  fontWeight: 'bold', 
                  color: 'var(--accent-purple)', 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.05em',
                  borderBottom: '1px solid var(--border-color)',
                  paddingBottom: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <Calendar size={16} /> {formatDateLabel(date)}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {itemsOnDate.map(item => (
                    <div 
                      key={item.id} 
                      className="glass-panel" 
                      style={{ 
                        position: 'relative',
                        padding: '1.25rem 1.5rem', 
                        background: 'var(--bg-card)', 
                        borderRadius: '12px', 
                        border: '1px solid var(--border-color)', 
                        borderLeft: item.isRequest ? '4px solid var(--accent-rose)' : '4px solid var(--accent-blue)',
                        display: 'flex', 
                        flexDirection: 'column',
                        gap: '0.75rem',
                        boxShadow: '0px 2px 8px rgba(15, 23, 42, 0.02)'
                      }}
                    >
                      {/* SLA badge moved to top-right of panel to keep panel short */}
                      {item.isRequest && item.respondBy && (
                        <div style={{
                          position: 'absolute',
                          top: '1rem',
                          right: '1.5rem',
                          fontSize: '0.725rem',
                          color: 'var(--accent-rose)',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: 'rgba(244, 63, 94, 0.06)',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          border: '1px solid rgba(244, 63, 94, 0.15)'
                        }}>
                          <Clock size={11} /> Respond by: {item.respondBy.replace(', 2026', '')}
                        </div>
                      )}

                      {/* Top Row content */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: item.isRequest ? '0.5rem' : '0' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '100px', borderRight: '1px solid var(--border-color)', paddingRight: '1rem' }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{item.time.split(' - ')[0]}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.time.split(' - ')[1]}</span>
                          </div>

                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <h4 style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--text-primary)', margin: 0 }}>{item.candidateName}</h4>
                              <span style={{ 
                                fontSize: '0.75rem', 
                                fontWeight: 'bold', 
                                padding: '2px 8px', 
                                borderRadius: '4px',
                                background: item.isRequest ? 'rgba(244, 63, 94, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                color: item.isRequest ? 'var(--accent-rose)' : 'var(--accent-blue)'
                              }}>
                                {item.isRequest ? 'Awaiting Response' : 'Accepted'}
                              </span>
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{item.role} • {item.round}</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.4rem', fontSize: '0.725rem' }}>
                              <span style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-color)', fontWeight: 500 }}>
                                Level: {item.level}
                              </span>
                              <span style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-color)', fontWeight: 500 }}>
                                Dept: {item.department}
                              </span>
                              <a 
                                href={item.resumeUrl} 
                                target="_blank" 
                                rel="noreferrer" 
                                style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                                onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'}
                                onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}
                              >
                                View Resume ↗
                              </a>
                            </div>
                          </div>
                        </div>

                        <div>
                          {item.isRequest ? (
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              <button 
                                onClick={() => {
                                  setInterviewInvites(prev => prev.filter(inv => inv.id !== item.id));
                                  setCommittedInterviews([
                                    ...committedInterviews,
                                    {
                                      id: `c_new_${Date.now()}`,
                                      name: item.candidateName,
                                      role: item.role,
                                      round: item.round,
                                      date: item.date,
                                      time: item.time,
                                      status: 'Scheduled',
                                      zoom: 'https://zoom.us/mock',
                                      level: item.level,
                                      department: item.department,
                                      resumeUrl: item.resumeUrl
                                    }
                                  ]);
                                  onToast(`Accepted interview slot with ${item.candidateName}`, 'success');
                                }}
                                style={{
                                  background: 'var(--accent-emerald)',
                                  color: '#ffffff',
                                  border: 'none',
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  height: '32px'
                                }}
                              >
                                Accept Request
                              </button>
                              <button 
                                onClick={() => {
                                  setEditingInterviewId(item.id);
                                  setDeclineReason('');
                                }}
                                style={{
                                  background: 'none',
                                  border: '1px solid var(--border-color)',
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  fontSize: '0.75rem',
                                  color: 'var(--text-secondary)',
                                  cursor: 'pointer',
                                  height: '32px'
                                }}
                              >
                                Decline
                              </button>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              {item.status === 'Scheduled' && item.zoom ? (
                                <>
                                  {isLaunchEnabled(item.date, item.time) ? (
                                    <a 
                                      href={item.zoom} 
                                      target="_blank" 
                                      rel="noreferrer" 
                                      className="btn btn-secondary" 
                                      style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none', height: '32px', boxSizing: 'border-box' }}
                                    >
                                      <Video size={12} /> Launch Meeting
                                    </a>
                                  ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                                      <button 
                                        disabled
                                        className="btn btn-secondary" 
                                        style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px', opacity: 0.5, cursor: 'not-allowed', height: '32px', boxSizing: 'border-box' }}
                                        title="Link activates 10 minutes before the start time and remains active until the end time."
                                      >
                                        <Video size={12} /> Launch Meeting
                                      </button>
                                      <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Opens 10m before start</span>
                                    </div>
                                  )}
                                  
                                  <button
                                    onClick={() => {
                                      if (editingInterviewId === item.id) {
                                        setEditingInterviewId(null);
                                      } else {
                                        setEditingInterviewId(item.id);
                                        setDeclineReason('');
                                      }
                                    }}
                                    style={{
                                      background: 'none',
                                      border: '1px solid var(--border-color)',
                                      borderRadius: '6px',
                                      padding: '0 8px',
                                      cursor: 'pointer',
                                      color: 'var(--text-secondary)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      transition: 'all 0.15s ease',
                                      height: '32px',
                                      width: '32px',
                                      boxSizing: 'border-box'
                                    }}
                                    title="Edit / Decline Acceptance"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                </>
                              ) : (
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: '4px 10px', borderRadius: '4px' }}>
                                  Feedback Logged
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expandable sub-form for decline/cancel reasons */}
                      {editingInterviewId === item.id && (
                        <div style={{ 
                          borderTop: '1px solid var(--border-color)', 
                          paddingTop: '0.75rem', 
                          marginTop: '0.25rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.75rem',
                          width: '100%'
                        }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Reason for cancellation/decline *</label>
                            <input 
                              type="text"
                              value={declineReason}
                              onChange={(e) => setDeclineReason(e.target.value)}
                              placeholder="Please describe why you need to decline this accepted slot..."
                              style={{
                                width: '100%',
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '6px',
                                padding: '6px 10px',
                                fontSize: '0.85rem',
                                outline: 'none'
                              }}
                            />
                          </div>

                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <button
                              onClick={() => {
                                setEditingInterviewId(null);
                                setDeclineReason('');
                              }}
                              style={{
                                background: 'none',
                                border: '1px solid var(--border-color)',
                                borderRadius: '6px',
                                padding: '6px 12px',
                                fontSize: '0.75rem',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer'
                              }}
                            >
                              Cancel
                            </button>
                            <button
                              disabled={!declineReason.trim()}
                              onClick={() => {
                                if (item.isRequest) {
                                  // Decline pending request
                                  setInterviewInvites(prev => prev.filter(inv => inv.id !== item.id));
                                } else {
                                  // Decline accepted interview
                                  setCommittedInterviews(prev => prev.filter(c => c.id !== item.id));
                                }
                                onToast(`Declined interview with ${item.candidateName}. Reason: "${declineReason}"`, 'info');
                                setEditingInterviewId(null);
                                setDeclineReason('');
                              }}
                              style={{
                                background: 'var(--accent-rose)',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 12px',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                cursor: declineReason.trim() ? 'pointer' : 'not-allowed',
                                opacity: declineReason.trim() ? 1 : 0.5
                              }}
                            >
                              Confirm Decline
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {unifiedItems.length === 0 && (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No interviews or invitations scheduled for the future.
            </div>
          )}
        </div>
      </div>
    );
  };

  // Submit feedback forms view for interviewers
  const renderInterviewFeedback = () => {
    const pendingFeedbackInterviews = committedInterviews.filter(c => c.status === 'Completed');

    const handleFeedbackFormSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const targetInterview = committedInterviews.find(c => c.id === feedbackCandidate);
      onToast(`Loop feedback successfully logged for ${targetInterview?.name || 'Candidate'}!`, 'success');
      setIsFeedbackSubmitted(true);
      setTimeout(() => {
        setIsFeedbackSubmitted(false);
        // Set interview status to Rated
        setCommittedInterviews(prev => prev.map(c => {
          if (c.id === feedbackCandidate) {
            return { ...c, status: 'Rated' as any };
          }
          return c;
        }));
        setFeedbackCandidate(null);
        setInterviewerNotesComm('');
        setInterviewerNotesTech('');
        setInterviewerFeedbackSummary('');
      }, 2000);
    };

    const activeInterview = committedInterviews.find(c => c.id === feedbackCandidate);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', maxWidth: '800px', margin: '0 auto' }}>
        <header>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Candidate evaluation & feedback</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Complete loop competency ratings and summary reports.</p>
        </header>

        {!feedbackCandidate ? (
          <div className="glass-panel" style={{ background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Select candidate to evaluate</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {pendingFeedbackInterviews.length > 0 ? (
                pendingFeedbackInterviews.map(i => (
                  <div 
                    key={i.id}
                    onClick={() => setFeedbackCandidate(i.id)}
                    style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <div>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{i.name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{i.role} — {i.round} (Finished {i.date})</div>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-rose)', fontWeight: 'bold' }}>Pending Feedback</span>
                  </div>
                ))
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '1rem' }}>
                  No pending candidate evaluations found.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="glass-panel" style={{ background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <strong style={{ fontSize: '1.125rem', color: 'var(--text-primary)' }}>Evaluating: {activeInterview?.name}</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{activeInterview?.round} • {activeInterview?.date}</div>
              </div>
              <button onClick={() => setFeedbackCandidate(null)} style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', fontSize: '0.8rem', cursor: 'pointer' }}>Cancel</button>
            </div>

            {isFeedbackSubmitted ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#065f46' }}>
                <CheckCircle size={48} style={{ margin: '0 auto 1rem auto' }} />
                <h4 style={{ fontWeight: 'bold' }}>Feedback submitted!</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Thank you for helping align the hiring board.</p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                
                {/* Recommendation */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Overall Recommendation</label>
                  <select 
                    value={interviewerFeedbackRec}
                    onChange={(e) => setInterviewerFeedbackRec(e.target.value as any)}
                    style={{ padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.875rem', width: '200px' }}
                  >
                    <option value="Hire">Hire</option>
                    <option value="Strong Hire">Strong Hire</option>
                    <option value="NoHire">No Hire</option>
                    <option value="OnHold">Hold</option>
                  </select>
                </div>

                {/* Rating 1: Communication */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Communication & Collab</label>
                    <select 
                      value={interviewerRatingComm}
                      onChange={(e) => setInterviewerRatingComm(Number(e.target.value))}
                      style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                    >
                      {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}/5</option>)}
                    </select>
                  </div>
                  <textarea 
                    value={interviewerNotesComm}
                    onChange={(e) => setInterviewerNotesComm(e.target.value)}
                    placeholder="Provide constructive observations on team collaboration, listening, and clarity..."
                    style={{ width: '100%', height: '80px', borderRadius: '6px', border: '1px solid var(--border-color)', padding: '8px', fontSize: '0.85rem', outline: 'none' }}
                  />
                </div>

                {/* Rating 2: Tech Execution */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Technical Execution</label>
                    <select 
                      value={interviewerRatingTech}
                      onChange={(e) => setInterviewerRatingTech(Number(e.target.value))}
                      style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                    >
                      {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}/5</option>)}
                    </select>
                  </div>
                  <textarea 
                    value={interviewerNotesTech}
                    onChange={(e) => setInterviewerNotesTech(e.target.value)}
                    placeholder="Provide details on algorithmic speed, code quality, edge case coverage, and replication scenarios..."
                    style={{ width: '100%', height: '80px', borderRadius: '6px', border: '1px solid var(--border-color)', padding: '8px', fontSize: '0.85rem', outline: 'none' }}
                  />
                </div>

                {/* Summary Notes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Summary Evaluation Notes</label>
                  <textarea 
                    value={interviewerFeedbackSummary}
                    onChange={(e) => setInterviewerFeedbackSummary(e.target.value)}
                    placeholder="Provide a final hiring loop verdict explaining your decision reasoning..."
                    required
                    style={{ width: '100%', height: '100px', borderRadius: '6px', border: '1px solid var(--border-color)', padding: '8px', fontSize: '0.85rem', outline: 'none' }}
                  />
                </div>

                <button 
                  type="submit"
                  style={{
                    background: 'var(--accent-purple)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0.75rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    marginTop: '1rem'
                  }}
                >
                  Submit Interview Feedback
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    );
  };
  // 2. REQUISITIONS MANAGEMENT
  const renderRequisitions = () => {
    if (selectedReq) {
      // Requisition Detail View
      const reqJourneys = journeys.filter(j => j.requisitionId === selectedReq.id);
      const reqInterviews = interviews.filter(i => {
        const j = journeys.find(jn => jn.id === i.journeyId);
        return j?.requisitionId === selectedReq.id;
      });

      return (
        <div className="flex-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1.5rem' }}>
          <div>
            <button className="btn btn-text" onClick={() => setSelectedReq(null)} style={{ paddingLeft: 0 }}>
              <ArrowLeft size={16} /> Back to job list
            </button>
            <div className="flex-between" style={{ marginTop: '0.5rem' }}>
              <div>
                <h1 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {selectedReq.title}
                  <span className={`badge badge-${selectedReq.status.toLowerCase()}`}>{selectedReq.status}</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                  {selectedReq.department} • {selectedReq.location} • Hiring Manager: {selectedReq.hiringManager}
                </p>
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setShowUploadResumeModal(true);
                  setUploadTargetReqId(selectedReq.id);
                }}
              >
                <Upload size={16} /> Add Candidate
              </button>
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {selectedReq.skills.map((s, idx) => (
                <span key={idx} style={{ background: 'var(--bg-tertiary)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', border: '1px solid var(--border-color)' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Tab Sub-headers */}
          <div className="flex-row" style={{ borderBottom: '1px solid var(--border-color)', gap: '1.5rem' }}>
            <button 
              className={`btn btn-text ${reqTab === 'pipeline' ? 'active' : ''}`} 
              style={{ borderBottom: reqTab === 'pipeline' ? '2px solid var(--accent-purple)' : 'none', borderRadius: 0, paddingBottom: '0.75rem' }}
              onClick={() => setReqTab('pipeline')}
            >
              <Users size={16} /> Pipeline
            </button>
            <button 
              className={`btn btn-text ${reqTab === 'matches' ? 'active' : ''}`}
              style={{ borderBottom: reqTab === 'matches' ? '2px solid var(--accent-purple)' : 'none', borderRadius: 0, paddingBottom: '0.75rem' }}
              onClick={() => setReqTab('matches')}
            >
              <Sparkles size={16} /> AI Matches
            </button>
            <button 
              className={`btn btn-text ${reqTab === 'interviews' ? 'active' : ''}`}
              style={{ borderBottom: reqTab === 'interviews' ? '2px solid var(--accent-purple)' : 'none', borderRadius: 0, paddingBottom: '0.75rem' }}
              onClick={() => setReqTab('interviews')}
            >
              <Calendar size={16} /> Interviews
            </button>
          </div>

          {/* Sub-tab Content */}
          {reqTab === 'pipeline' && (
            <div className="kanban-board">
              {(['Sourced', 'RecruiterScreen', 'ManagerScreen', 'LoopInterview', 'Decision', 'Complete'] as const).map(stage => {
                const stageJourneys = reqJourneys.filter(j => j.currentStage === stage);
                return (
                  <div key={stage} className="kanban-column">
                    <div className="kanban-column-header">
                      <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{stage}</span>
                      <span className="badge badge-blue">{stageJourneys.length}</span>
                    </div>
                    <div className="kanban-cards-container">
                      {stageJourneys.map(j => {
                        const cand = candidates.find(c => c.id === j.candidateId);
                        if (!cand) return null;
                        return (
                          <div 
                            key={j.id} 
                            className="kanban-card"
                            onClick={() => {
                              setSelectedCandidate(cand);
                              setActiveTab('candidates');
                            }}
                          >
                            <p style={{ fontWeight: '600', fontSize: '0.85rem' }}>{cand.name}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cand.location}</p>
                            <div className="flex-between" style={{ marginTop: '0.5rem' }}>
                              <span className="badge-match-score" style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '2px', padding: '2px 8px' }}>
                                <Sparkles size={12} /> {db.computeMatchScore(cand, selectedReq).matchScore}% Match
                              </span>
                              {stage === 'ManagerScreen' && (
                                <button
                                  className="btn btn-primary"
                                  style={{ minHeight: '26px', padding: '0.1rem 0.4rem', fontSize: '0.75rem' }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenScheduleModal(j);
                                  }}
                                >
                                  Schedule
                                </button>
                              )}
                            </div>
                            
                            {/* Advance stage dropdown wrapper */}
                            <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
                              <select 
                                style={{ height: '26px', minHeight: '26px', fontSize: '0.7rem', padding: '0 0.5rem', width: 'auto' }}
                                value={stage}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => handleAdvanceStage(j.id, e.target.value as any)}
                              >
                                <option value="" disabled>Move to...</option>
                                <option value="RecruiterScreen">Recruiter Screen</option>
                                <option value="ManagerScreen">Manager Screen</option>
                                <option value="LoopInterview">Loop Interview</option>
                                <option value="Decision">Offer / Decision</option>
                                <option value="Hired">Hire</option>
                                <option value="Rejected">Reject</option>
                                <option value="OnHold">On Hold</option>
                              </select>
                            </div>
                          </div>
                        );
                      })}
                      {stageJourneys.length === 0 && (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', marginTop: '1rem' }}>No candidates</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {reqTab === 'matches' && (
            <div className="flex-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
              <h2>AI Ranked Candidates</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Matching is calculated based on skill sets alignment and candidate location parameters.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {candidates
                  .map(c => ({ candidate: c, match: db.computeMatchScore(c, selectedReq) }))
                  .sort((a, b) => b.match.matchScore - a.match.matchScore)
                  .map(({ candidate, match }) => {
                    const isLinked = reqJourneys.some(j => j.candidateId === candidate.id);
                    return (
                      <div key={candidate.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div className="flex-between">
                          <div className="flex-row" style={{ gap: '0.75rem' }}>
                            <h3 style={{ fontSize: '1.1rem' }}>{candidate.name}</h3>
                            <span className="badge-match-score" style={{ fontSize: '0.7rem', padding: '4px 10px' }}>
                              Score: {match.matchScore}%
                            </span>
                          </div>
                          <div>
                            {isLinked ? (
                              <span className="badge badge-open">Linked in Pipeline</span>
                            ) : (
                              <button 
                                className="btn btn-secondary" 
                                style={{ minHeight: '34px', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                onClick={() => {
                                  db.createJourney(candidate.id, selectedReq.id);
                                  onToast(`Linked ${candidate.name} to requisition!`, 'success');
                                  refreshDB();
                                }}
                              >
                                Link to Job
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Reasoning */}
                        <div className="ai-tonal-container">
                          <p style={{ fontWeight: '600', fontSize: '0.85rem', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Sparkles size={14} /> AI Recommendation
                          </p>
                          <p style={{ fontSize: '0.85rem', marginTop: '0.25rem', color: 'var(--text-primary)' }}>{match.reasoning.explanation}</p>
                          
                          <div className="grid-2" style={{ marginTop: '0.75rem' }}>
                            <div>
                              <p style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--accent-emerald)' }}>Key Strengths:</p>
                              <ul style={{ fontSize: '0.8rem', listStyle: 'inside', color: 'var(--text-secondary)' }}>
                                {match.reasoning.strengths.map((str, i) => <li key={i}>{str}</li>)}
                              </ul>
                            </div>
                            <div>
                              <p style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--accent-rose)' }}>Candidate Gaps:</p>
                              <ul style={{ fontSize: '0.8rem', listStyle: 'inside', color: 'var(--text-secondary)' }}>
                                {match.reasoning.gaps.map((gap, i) => <li key={i}>{gap}</li>)}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {reqTab === 'interviews' && (
            <div className="glass-panel">
              <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>Job Rounds Overview</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                {reqInterviews.map(i => {
                  const j = journeys.find(jn => jn.id === i.journeyId);
                  const c = candidates.find(cand => cand.id === j?.candidateId);
                  return (
                    <div key={i.id} className="flex-between" style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px' }}>
                      <div>
                        <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{i.type} Round • {c?.name}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Date: {i.date} {i.startTime} | Link: {i.meetingLink || 'N/A'}</p>
                      </div>
                      <span className={`badge badge-${i.status.toLowerCase()}`}>{i.status}</span>
                    </div>
                  );
                })}
                {reqInterviews.length === 0 && (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No interviews scheduled yet.</p>
                )}
              </div>
            </div>
          )}

          {reqTab === 'questionnaires' && (
            <div className="glass-panel">
              <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>Questionnaires Status</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                {reqJourneys.map(j => {
                  const cand = candidates.find(c => c.id === j.candidateId);
                  const resp = qResponses.find(r => r.candidateId === j.candidateId);
                  return (
                    <div key={j.id} className="flex-between" style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px' }}>
                      <div>
                        <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{cand?.name}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {resp ? `Submitted responses on ${new Date(resp.updatedAt).toLocaleDateString()}` : 'No responses yet'}
                        </p>
                      </div>
                      <span className={`badge badge-${resp ? resp.status.toLowerCase() : 'pending'}`}>
                        {resp ? resp.status : 'Awaiting'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Requisition List view
    const filteredReqs = requisitions.filter(r => 
      r.title.toLowerCase().includes(reqFilter.toLowerCase()) || 
      r.department.toLowerCase().includes(reqFilter.toLowerCase())
    );

    return (
      <div className="flex-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1.5rem' }}>
        <div className="flex-between">
          <div>
            <h1 style={{ fontSize: '2rem' }}>Requisitions</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage open jobs and evaluate matching indexes.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreateReqModal(true)}>
            <Plus size={18} /> Create Requisition
          </button>
        </div>

        {/* Filter bar */}
        <div className="glass-panel" style={{ padding: '1rem' }}>
          <div className="flex-row" style={{ width: '100%' }}>
            <Search size={18} style={{ color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by job title or department..." 
              value={reqFilter}
              onChange={(e) => setReqFilter(e.target.value)}
              style={{ border: 'none', background: 'transparent', minHeight: 'auto', padding: 0 }}
            />
          </div>
        </div>

        {/* Requisitions list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredReqs.map(r => {
            const count = journeys.filter(j => j.requisitionId === r.id).length;
            return (
              <div 
                key={r.id} 
                className="glass-panel glass-panel-interactive flex-between"
                onClick={() => {
                  setSelectedReq(r);
                  setReqTab('pipeline');
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {r.title}
                    <span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span>
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                    {r.department} • {r.location} • Hiring Manager: {r.hiringManager}
                  </p>
                  <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {r.skills.map((s, i) => (
                      <span key={i} style={{ background: 'var(--bg-secondary)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', border: '1px solid var(--border-color)' }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--accent-purple)' }}>{count}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Candidates</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 3. CANDIDATE SEARCH & DETAIL
  const renderCandidates = () => {
    if (selectedCandidate) {
      const jrn = getJourneyForCandidate(selectedCandidate.id);
      const req = jrn ? requisitions.find(r => r.id === jrn.requisitionId) : null;
      const match = req ? db.computeMatchScore(selectedCandidate, req) : null;
      const resp = qResponses.find(r => r.candidateId === selectedCandidate.id);

      return (
        <div className="flex-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1.5rem' }}>
          <button className="btn btn-text" onClick={() => setSelectedCandidate(null)} style={{ paddingLeft: 0 }}>
            <ArrowLeft size={16} /> Back to candidate list
          </button>

          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="flex-between">
              <div>
                <h1 style={{ fontSize: '1.75rem' }}>{selectedCandidate.name}</h1>
                <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={16} /> {selectedCandidate.location} • <Mail size={16} /> {selectedCandidate.email}
                </p>
              </div>
              <span className={`badge badge-${selectedCandidate.globalStatus.toLowerCase()}`}>
                {selectedCandidate.globalStatus}
              </span>
            </div>

            {/* Advance stage dropdown wrapper */}
            {jrn && (
              <div className="flex-row" style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Journey Workflow: Linked to {req?.title}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Current stage: {jrn.currentStage}</p>
                </div>
                <div className="flex-row">
                  <select 
                    value={jrn.currentStage}
                    onChange={(e) => handleAdvanceStage(jrn.id, e.target.value as any)}
                  >
                    <option value="Sourced">Sourced</option>
                    <option value="RecruiterScreen">Recruiter Screen</option>
                    <option value="ManagerScreen">Manager Screen</option>
                    <option value="LoopInterview">Loop Interview</option>
                    <option value="Decision">Decision</option>
                    <option value="Complete">Complete</option>
                  </select>
                </div>
              </div>
            )}

            {/* Resume & history */}
            <div className="grid-2">
              <div>
                <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Skills Matrix</h3>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                  {selectedCandidate.skills.map((s, idx) => (
                    <span key={idx} style={{ background: 'var(--bg-tertiary)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', border: '1px solid var(--border-color)' }}>
                      {s}
                    </span>
                  ))}
                </div>

                {match && (
                  <div className="ai-tonal-container" style={{ marginTop: '1.5rem' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-purple)' }}>
                      <Sparkles size={16} /> AI Match Assessment: {match.matchScore}%
                    </h4>
                    <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-primary)' }}>{match.reasoning.explanation}</p>
                  </div>
                )}
              </div>

              <div>
                <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Work History</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                  {selectedCandidate.parsedHistory.map((h, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px' }}>
                      <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{h.role}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--accent-blue)' }}>{h.company} • {h.duration}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{h.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Questionnaire Response */}
            {resp && (
              <div style={{ marginTop: '1rem' }}>
                <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Submitted Questionnaire</h3>
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {Object.entries(resp.answers).map(([qId, ans]) => {
                    // Find question label
                    const qObj = questionnaires
                      .flatMap(qn => qn.questions)
                      .find((q: any) => q.id === qId);
                    return (
                      <div key={qId} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px' }}>
                        <p style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Q: {qObj?.text || qId}</p>
                        <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', color: 'var(--text-primary)' }}>A: {ans as string}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    // Candidate Search Table
    const filteredCandidates = candidates.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(candSearch.toLowerCase()) || c.skills.some(s => s.toLowerCase().includes(candSearch.toLowerCase()));
      const matchStatus = candStatusFilter === 'All' || c.globalStatus === candStatusFilter;
      return matchSearch && matchStatus;
    });

    return (
      <div className="flex-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1.5rem' }}>
        <div className="flex-between">
          <div>
            <h1 style={{ fontSize: '2rem' }}>Candidates Directory</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Search profiles, browse matching metrics, and evaluate submissions.</p>
          </div>
          <button className="btn btn-secondary" onClick={() => setShowUploadResumeModal(true)}>
            <Upload size={18} /> Ingest Resume
          </button>
        </div>

        {/* Search & Filter row */}
        <div className="glass-panel" style={{ padding: '1rem' }}>
          <div className="flex-row" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div className="flex-row" style={{ flex: 1, minWidth: '250px' }}>
              <Search size={18} style={{ color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder="Search candidates by name or skills..." 
                value={candSearch}
                onChange={(e) => setCandSearch(e.target.value)}
                style={{ border: 'none', background: 'transparent', minHeight: 'auto', padding: 0 }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label htmlFor="status-filter" style={{ marginBottom: 0 }}>Status:</label>
              <select 
                id="status-filter"
                value={candStatusFilter} 
                onChange={(e) => setCandStatusFilter(e.target.value)}
                style={{ minHeight: '34px', padding: '0.25rem 0.5rem', width: 'auto' }}
              >
                <option value="All">All Stages</option>
                <option value="Sourced">Sourced</option>
                <option value="RecruiterScreen">Recruiter Screen</option>
                <option value="ManagerScreen">Manager Screen</option>
                <option value="LoopInterview">Loop Interview</option>
                <option value="Offer">Decision / Offer</option>
                <option value="Hired">Hired</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Candidates grid */}
        <div className="grid-2">
          {filteredCandidates.map(c => {
            const j = getJourneyForCandidate(c.id);
            const req = j ? requisitions.find(r => r.id === j.requisitionId) : null;
            return (
              <div 
                key={c.id} 
                className="glass-panel glass-panel-interactive"
                onClick={() => setSelectedCandidate(c)}
              >
                <div className="flex-between">
                  <div>
                    <h3 style={{ fontSize: '1.15rem' }}>{c.name}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.location}</p>
                  </div>
                  <span className={`badge badge-${c.globalStatus.toLowerCase()}`}>{c.globalStatus}</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  {req ? `Applied to: ${req.title}` : 'Sourced / No active requisition'}
                </p>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                  {c.skills.slice(0, 4).map((s, i) => (
                    <span key={i} style={{ background: 'var(--bg-secondary)', padding: '0.1rem 0.4rem', borderRadius: '4px', fontSize: '0.75rem', border: '1px solid var(--border-color)' }}>
                      {s}
                    </span>
                  ))}
                  {c.skills.length > 4 && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>+{c.skills.length - 4} more</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 4. INTERVIEWS & RATINGS PANEL
  const renderInterviews = () => {
    // Show only scheduled rounds for active logged in user
    const pendingMyInterviews = interviews.filter(i => i.status === 'Scheduled');
    const completedMyInterviews = interviews.filter(i => i.status === 'Completed');

    if (selectedInterview) {
      const j = journeys.find(jn => jn.id === selectedInterview.journeyId);
      const c = candidates.find(cand => cand.id === j?.candidateId);
      const req = requisitions.find(r => r.id === j?.requisitionId);

      return (
        <div className="flex-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1.5rem' }}>
          <button className="btn btn-text" onClick={() => setSelectedInterview(null)} style={{ paddingLeft: 0 }}>
            <ArrowLeft size={16} /> Back to schedule
          </button>

          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="flex-between">
              <div>
                <h1 style={{ fontSize: '1.5rem' }}>{selectedInterview.type} round with {c?.name}</h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Job Role: {req?.title} • Date: {selectedInterview.date} {selectedInterview.startTime} - {selectedInterview.endTime}
                </p>
              </div>
              <span className={`badge badge-${selectedInterview.status.toLowerCase()}`}>{selectedInterview.status}</span>
            </div>

            {selectedInterview.meetingLink && selectedInterview.status === 'Scheduled' && (
              <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Meeting details</p>
                  <a href={selectedInterview.meetingLink} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', textDecoration: 'underline' }}>
                    {selectedInterview.meetingLink}
                  </a>
                </div>
                <a href={selectedInterview.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ padding: '0.5rem 1rem', minHeight: '36px', fontSize: '0.8rem' }}>
                  <Play size={12} fill="currentColor" /> Start Video Meet
                </a>
              </div>
            )}

            {/* Feedback details */}
            {selectedInterview.status === 'Completed' && selectedInterview.feedback ? (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle size={20} className="badge-open" style={{ background: 'none', border: 'none' }} /> Feedback Submitted
                </h2>
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="flex-row">
                    <strong>Overall Recommendation:</strong>
                    <span className={`badge badge-${selectedInterview.feedback.recommendation.toLowerCase()}`}>
                      {selectedInterview.feedback.recommendation}
                    </span>
                  </div>
                  <div className="grid-2">
                    {selectedInterview.feedback.ratings.map((r, i) => (
                      <div key={i} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px' }}>
                        <p style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{r.competency}</p>
                        <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--accent-purple)' }}>{r.rating} / 5</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{r.notes}</p>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px' }}>
                    <p style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Summary Evaluation Notes</p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '0.5rem' }}>{selectedInterview.feedback.summaryNotes}</p>
                  </div>
                </div>
              </div>
            ) : (
              // Structured feedback form with Zoom transcript paste
              <form onSubmit={handleSubmitFeedback} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h2>Complete Evaluation</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Conduct the call, review candidate answers, or paste a Zoom transcript below to auto-populate rating drafts.
                </p>

                {/* Transcript paste area */}
                <div>
                  <label htmlFor="zoom-transcript">Paste Call Transcript (Zoom/Google Meet):</label>
                  <textarea 
                    id="zoom-transcript"
                    rows={4}
                    placeholder="Example: 'Interviewer: Can you explain React state? Candidate: Sure, state represents data local to a component...'"
                    value={zoomTranscript}
                    onChange={(e) => setZoomTranscript(e.target.value)}
                  />
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ marginTop: '0.5rem', width: '100%', borderStyle: 'dashed' }}
                    onClick={handleGenerateFeedbackDraft}
                  >
                    <Sparkles size={16} /> Generate AI Behavioral Draft
                  </button>
                </div>

                {/* Ratings */}
                <div className="grid-2">
                  <div>
                    <label htmlFor="rating-comm">Communication & Synergy (1 - 5):</label>
                    <select 
                      id="rating-comm"
                      value={ratingComm}
                      onChange={(e) => setRatingComm(parseInt(e.target.value))}
                    >
                      <option value={1}>1 - Major gaps</option>
                      <option value={2}>2 - Below expectations</option>
                      <option value={3}>3 - Meets expectations</option>
                      <option value={4}>4 - Exceeds expectations</option>
                      <option value={5}>5 - Outstanding</option>
                    </select>
                    <input 
                      type="text" 
                      placeholder="Notes on communication..."
                      value={notesComm}
                      onChange={(e) => setNotesComm(e.target.value)}
                      style={{ marginTop: '0.5rem', minHeight: '38px', fontSize: '0.85rem' }}
                    />
                  </div>

                  <div>
                    <label htmlFor="rating-tech">Technical Architecture & Skills (1 - 5):</label>
                    <select 
                      id="rating-tech"
                      value={ratingTech}
                      onChange={(e) => setRatingTech(parseInt(e.target.value))}
                    >
                      <option value={1}>1 - Major gaps</option>
                      <option value={2}>2 - Below expectations</option>
                      <option value={3}>3 - Meets expectations</option>
                      <option value={4}>4 - Exceeds expectations</option>
                      <option value={5}>5 - Outstanding</option>
                    </select>
                    <input 
                      type="text" 
                      placeholder="Notes on technical skill..."
                      value={notesTech}
                      onChange={(e) => setNotesTech(e.target.value)}
                      style={{ marginTop: '0.5rem', minHeight: '38px', fontSize: '0.85rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="feedback-rec">Hiring Recommendation:</label>
                  <select 
                    id="feedback-rec"
                    value={feedbackRec} 
                    onChange={(e) => setFeedbackRec(e.target.value as any)}
                  >
                    <option value="Hire">Hire</option>
                    <option value="NoHire">No Hire</option>
                    <option value="OnHold">Hold</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="feedback-summary">Evaluation Summary Notes:</label>
                  <textarea 
                    id="feedback-summary"
                    rows={3} 
                    placeholder="Summarize candidate's general strengths and weaknesses..." 
                    value={feedbackSummary} 
                    onChange={(e) => setFeedbackSummary(e.target.value)}
                  />
                </div>

                <div className="flex-row" style={{ justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn-success">
                    Submit Feedback
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="flex-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>Interview Schedule</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Review scheduled loops and complete feedback evaluations.</p>
        </div>

        <div className="grid-2">
          {/* Active / Scheduled */}
          <div className="glass-panel">
            <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={16} /> Upcoming Scheduled Rounds
            </h3>
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {pendingMyInterviews.map(i => {
                const c = getCandidateForJourney(i.journeyId);
                const r = getReqForJourney(i.journeyId);
                return (
                  <div 
                    key={i.id} 
                    className="flex-between glass-panel-interactive" 
                    style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                    onClick={() => setSelectedInterview(i)}
                  >
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{i.type} Round • {c?.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r?.title} • {i.date} {i.startTime}</p>
                    </div>
                    <ChevronRight size={16} />
                  </div>
                );
              })}
              {pendingMyInterviews.length === 0 && (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No upcoming rounds.</p>
              )}
            </div>
          </div>

          {/* Completed / History */}
          <div className="glass-panel">
            <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={16} /> Past / Completed Evaluations
            </h3>
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {completedMyInterviews.map(i => {
                const c = getCandidateForJourney(i.journeyId);
                const r = getReqForJourney(i.journeyId);
                return (
                  <div 
                    key={i.id} 
                    className="flex-between glass-panel-interactive" 
                    style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                    onClick={() => setSelectedInterview(i)}
                  >
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>{i.type} Round • {c?.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r?.title} • Completed</p>
                    </div>
                    <span className={`badge badge-hired`} style={{ fontSize: '0.75rem' }}>Rated</span>
                  </div>
                );
              })}
              {completedMyInterviews.length === 0 && (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No evaluations completed.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };



  const getNavItems = () => {
    if (currentUser.role === 'Interviewer') {
      return [
        { key: 'dashboard', label: 'Dashboard', icon: BarChart2, render: () => <InterviewerDashboard currentUser={currentUser} onNavigateTab={(tab) => setActiveTab(tab as any)} /> },
        { key: 'my_interviews', label: 'My Interviews', icon: Calendar, render: () => renderMyInterviews() },
        { key: 'feedback', label: 'Interview Feedback', icon: Edit3, render: () => renderInterviewFeedback() },
        { key: 'debriefs', label: 'Interview Debrief', icon: MessageSquare, render: () => <InterviewDebriefs currentUser={currentUser} onToast={onToast} /> },
        { key: 'availability', label: 'Interview Availability', icon: Clock, render: () => <InterviewAvailability onToast={onToast} /> }
      ];
    } else {
      return [
        { key: 'dashboard', label: 'Dashboard', icon: BarChart2, render: () => renderDashboard() },
        { key: 'requisitions', label: 'Requisitions', icon: Briefcase, render: () => renderRequisitions() },
        { key: 'candidates', label: 'Candidates', icon: Users, render: () => renderCandidates() },
        { key: 'interviews', label: 'Interviews', icon: Calendar, render: () => renderInterviews() },
        { key: 'debriefs', label: 'Debriefs', icon: MessageSquare, render: () => <InterviewDebriefs currentUser={currentUser} onToast={onToast} /> }
      ];
    }
  };

  const currentNavItems = getNavItems();
  const activeItem = currentNavItems.find(item => item.key === activeTab) || currentNavItems[0];

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'row', flex: 1, overflow: 'hidden', height: '100%', width: '100%' }}>
        {/* Sidebar navigation */}
        <SideNavBar 
          items={currentNavItems}
          activeTab={activeItem ? activeItem.key : activeTab} 
          onNavigate={(tab: string) => {
            setActiveTab(tab as any);
            setSelectedReq(null);
            setSelectedCandidate(null);
            setSelectedInterview(null);
          }} 
        />

        {/* Main View Area */}
        <main style={{ 
          flex: 1, 
          padding: activeTab === 'debriefs' ? '0' : '2rem', 
          overflowY: 'auto', 
          height: '100%' 
        }}>
          {activeItem ? activeItem.render() : null}
        </main>
      </div>

      {/* MODAL 1: Create Requisition */}
      {showCreateReqModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <dialog open style={{ display: 'block', margin: 'auto' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Create Job Requisition</h2>
            <form onSubmit={handleCreateRequisition} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label htmlFor="modal-req-title">Job Title:</label>
                <input 
                  id="modal-req-title"
                  type="text" 
                  placeholder="e.g. Senior Backend Engineer" 
                  value={newReqTitle}
                  onChange={(e) => setNewReqTitle(e.target.value)}
                  required 
                />
              </div>
              <div className="grid-2">
                <div>
                  <label htmlFor="modal-req-dept">Department:</label>
                  <select 
                    id="modal-req-dept"
                    value={newReqDept} 
                    onChange={(e) => setNewReqDept(e.target.value)}
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Product Management">Product Management</option>
                    <option value="AI Research">AI Research</option>
                    <option value="Design">Design</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="modal-req-loc">Location:</label>
                  <input 
                    id="modal-req-loc"
                    type="text" 
                    placeholder="e.g. New York, NY (Hybrid)" 
                    value={newReqLoc}
                    onChange={(e) => setNewReqLoc(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="modal-req-hm">Hiring Manager:</label>
                <select 
                  id="modal-req-hm"
                  value={newReqHM} 
                  onChange={(e) => setNewReqHM(e.target.value)}
                >
                  <option value="David Chen">David Chen (Engineering)</option>
                  <option value="Dr. Elena Rostova">Dr. Elena Rostova (AI)</option>
                  <option value="Marcus Vance">Marcus Vance (Product)</option>
                </select>
              </div>
              <div>
                <label htmlFor="modal-req-skills">Target Skills (comma separated):</label>
                <input 
                  id="modal-req-skills"
                  type="text" 
                  placeholder="e.g. React, TypeScript, CSS" 
                  value={newReqSkills}
                  onChange={(e) => setNewReqSkills(e.target.value)}
                />
              </div>
              <div className="flex-row" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateReqModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Job</button>
              </div>
            </form>
          </dialog>
        </div>
      )}

      {/* MODAL 2: Ingest Resume */}
      {showUploadResumeModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <dialog open style={{ display: 'block', margin: 'auto' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Mock Resume Ingest Parser</h2>
            <form onSubmit={handleResumeIngest} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label htmlFor="modal-ingest-name">Candidate Name:</label>
                <input 
                  id="modal-ingest-name"
                  type="text" 
                  placeholder="e.g. Emily Watson" 
                  value={uploadCandName}
                  onChange={(e) => setUploadCandName(e.target.value)}
                  required 
                />
              </div>
              <div>
                <label htmlFor="modal-ingest-email">Candidate Email:</label>
                <input 
                  id="modal-ingest-email"
                  type="email" 
                  placeholder="e.g. emily.w@example.com" 
                  value={uploadCandEmail}
                  onChange={(e) => setUploadCandEmail(e.target.value)}
                  required 
                />
              </div>
              <div className="grid-2">
                <div>
                  <label htmlFor="modal-ingest-loc">Location:</label>
                  <input 
                    id="modal-ingest-loc"
                    type="text" 
                    placeholder="e.g. Los Angeles, CA" 
                    value={uploadCandLoc}
                    onChange={(e) => setUploadCandLoc(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="modal-ingest-req">Link to Requisition:</label>
                  <select 
                    id="modal-ingest-req"
                    value={uploadTargetReqId} 
                    onChange={(e) => setUploadTargetReqId(e.target.value)}
                  >
                    <option value="">None (Sourced Directory Only)</option>
                    {requisitions.map(r => (
                      <option key={r.id} value={r.id}>{r.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="modal-ingest-skills">Skills (comma separated):</label>
                <input 
                  id="modal-ingest-skills"
                  type="text" 
                  placeholder="e.g. React, Python, Transformers" 
                  value={uploadCandSkills}
                  onChange={(e) => setUploadCandSkills(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="modal-ingest-file">Upload Resume File:</label>
                <div style={{ border: '2px dashed var(--border-color)', borderRadius: '8px', padding: '1rem', textAlign: 'center', cursor: 'pointer', background: 'var(--bg-secondary)' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Drag and drop PDF resume or click to select</p>
                </div>
              </div>
              <div className="flex-row" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowUploadResumeModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Process Resume</button>
              </div>
            </form>
          </dialog>
        </div>
      )}

      {/* MODAL 3: Schedule Interview */}
      {showScheduleModal && schedulingJourney && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <dialog open style={{ display: 'block', margin: 'auto' }}>
            <h2 style={{ marginBottom: '1.25rem' }}>Schedule Interview Loop</h2>
            <form onSubmit={handleScheduleInterview} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Candidate: <strong>{candidates.find(c => c.id === schedulingJourney.candidateId)?.name}</strong>
              </p>
              <div>
                <label htmlFor="modal-schedule-type">Interview Type:</label>
                <select 
                  id="modal-schedule-type"
                  value={scheduleType} 
                  onChange={(e) => setScheduleType(e.target.value as any)}
                >
                  <option value="RecruiterScreen">Recruiter Screen</option>
                  <option value="ManagerScreen">Manager Screen</option>
                  <option value="Technical">Technical Round</option>
                  <option value="Behavioral">Behavioral Round</option>
                  <option value="Design">Design Round</option>
                  <option value="Panel">Panel Loop</option>
                </select>
              </div>

              {/* Suggestion panel based on candidate availability slots */}
              <div style={{ background: 'var(--accent-purple-glow)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                <span style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--accent-purple)', marginBottom: '0.25rem' }}>
                  <Sparkles size={12} /> Candidate Submitted Slots:
                </span>
                {(db.getAvailabilitySlots()[schedulingJourney.candidateId] || []).length > 0 ? (
                  <ul style={{ listStyle: 'none' }}>
                    {(db.getAvailabilitySlots()[schedulingJourney.candidateId] || []).map(slot => (
                      <li key={slot.id} style={{ marginTop: '0.25rem' }}>
                        <button 
                          type="button" 
                          className="btn btn-secondary" 
                          style={{ minHeight: 'auto', padding: '2px 8px', fontSize: '0.75rem' }}
                          onClick={() => {
                            setScheduleDate(slot.date);
                            setScheduleTime(slot.startTime);
                          }}
                        >
                          Use: {slot.date} @ {slot.startTime} ({slot.timezone})
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>No availability slots submitted yet.</p>
                )}
              </div>

              <div className="grid-2">
                <div>
                  <label htmlFor="modal-schedule-date">Select Date:</label>
                  <input 
                    id="modal-schedule-date"
                    type="date" 
                    value={scheduleDate} 
                    onChange={(e) => setScheduleDate(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="modal-schedule-time">Start Time:</label>
                  <input 
                    id="modal-schedule-time"
                    type="time" 
                    value={scheduleTime} 
                    onChange={(e) => setScheduleTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="modal-schedule-interviewer">Assign Interviewer:</label>
                <select 
                  id="modal-schedule-interviewer"
                  value={scheduleInterviewerId} 
                  onChange={(e) => setScheduleInterviewerId(e.target.value)}
                >
                  {users.filter(u => u.role === 'Interviewer' || u.role === 'HiringManager').map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>

              <div className="flex-row" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowScheduleModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Schedule Round</button>
              </div>
            </form>
          </dialog>
        </div>
      )}
    </>
  );
};
