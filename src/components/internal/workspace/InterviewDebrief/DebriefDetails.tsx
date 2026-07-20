import React, { useState, useEffect, useRef } from 'react';
import { db, type Candidate, type User } from '../../../../services/db';
import { 
  AlertTriangle, ChevronRight, ChevronDown, 
  Download, FileText, Send, Lock, CheckCircle, Sparkles, MessageSquare, ArrowLeft
} from 'lucide-react';
import { ScorecardDetailPanel } from './ScorecardDetailPanel';

interface DebriefDetailsProps {
  candidateId: string;
  currentUser: User;
  onBack: () => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

interface ChatMessage {
  sender: string;
  senderName: string;
  avatarInitials: string;
  text: string;
  time: string;
  isSelf: boolean;
  isSystem?: boolean;
}

// Structured Mock Database for Candidate Loop Details
const candidateMockData: Record<string, {
  name: string;
  title: string;
  department: string;
  avatarInitials: string;
  resumeFile: string;
  varianceBanner?: {
    title: string;
    description: string;
  };
  scorecardRows: {
    key: string;
    label: string;
    interviewer: string;
    date: string;
    ratings: string[];
    recommendation: 'Strong Hire' | 'Hire' | 'Reject' | 'Hold';
    recommendationColor: string;
    detailItems: {
      key: string;
      label: string;
      bullets: string[];
    }[];
  }[];
  aiSummary: {
    tags: string[];
    highlights: string;
    variance?: string;
  };
  initialMessages: ChatMessage[];
}> = {
  sarah_jenkins: {
    name: 'Sarah Jenkins',
    title: 'Backend Architect',
    department: 'Core Platform',
    avatarInitials: 'SJ',
    resumeFile: 'sarah_jenkins_architect.pdf',
    varianceBanner: {
      title: 'High variance detected in: Technical Execution',
      description: 'Alice (Hiring Manager) and Bob (Lead Eng) have significantly different ratings for this competency. Consider discussing concrete examples from the technical screen.'
    },
    scorecardRows: [
      {
        key: 'system',
        label: 'System Design',
        interviewer: 'Alice C.',
        date: 'Oct 24',
        ratings: ['5/5', '4/5', '5/5'],
        recommendation: 'Strong Hire',
        recommendationColor: 'var(--accent-purple)',
        detailItems: [
          {
            key: 'requirements',
            label: 'Requirements Gathering',
            bullets: [
              "Outstanding clarification of functional and non-functional requirements under tight time limits.",
              "Defined read/write ratios, peak throughput projections, and storage retention parameters upfront."
            ]
          },
          {
            key: 'architecture',
            label: 'High-Level Architecture',
            bullets: [
              "Designed a modular microservices topology with decoupled ingestion and processing pipelines.",
              "Used asynchronous messaging (Kafka) to buffer traffic bursts."
            ]
          },
          {
            key: 'data',
            label: 'Data & Storage Design',
            bullets: [
              "Selected PostgreSQL for transactions and DynamoDB for high-volume metadata caching.",
              "Detailed horizontal partitioning strategy using a consistent hashing mechanism."
            ]
          },
          {
            key: 'scalability',
            label: 'Scalability & Reliability',
            bullets: [
              "Introduced read-replicas, multi-region failover configurations, and circuit breakers.",
              "Addressed backpressure handling and rate-limiting at the API gateway layer."
            ]
          },
          {
            key: 'tradeoffs',
            label: 'Trade-off Analysis',
            bullets: [
              "Clearly articulated CAP theorem trade-offs under network partitions.",
              "Justified why eventual consistency was chosen for non-critical user profile data."
            ]
          }
        ]
      },
      {
        key: 'coding',
        label: 'Coding Interview',
        interviewer: 'Bob L.',
        date: 'Oct 25',
        ratings: ['2/5', '4/5', '3/5'],
        recommendation: 'Reject',
        recommendationColor: 'var(--text-secondary)',
        detailItems: [
          {
            key: 'problem',
            label: 'Problem Solving (3/5)',
            bullets: [
              "Struggled with edge cases in DB replication logic. While the initial algorithm was correct, the implementation lacked robustness for network partitions.",
              "Identified general distributed system consensus principles but was slow to apply them to active code."
            ]
          },
          {
            key: 'quality',
            label: 'Code Quality & Efficacy (2/5)',
            bullets: [
              "Code was functional but lacked clean separation of concerns. Variables were poorly named in the concurrency control block.",
              "Failed to structure helper methods, resulting in one giant execution method."
            ]
          },
          {
            key: 'testing',
            label: 'Testing (3/5)',
            bullets: [
              "Identified basic happy-path unit tests but missed testing concurrent race conditions or partition timeouts.",
              "Needed explicit guidance to write a test simulation for network delays."
            ]
          },
          {
            key: 'communication',
            label: 'Communication & Collab (4/5)',
            bullets: [
              "Communicated thoughts well during coding. Acted on hints quickly and was open to alternative design proposals.",
              "Kept interviewer engaged throughout the programming tasks."
            ]
          }
        ]
      },
      {
        key: 'behavioral',
        label: 'Behavioral Interview',
        interviewer: 'Charlie D.',
        date: 'Oct 26',
        ratings: ['4/5', '5/5', '5/5'],
        recommendation: 'Strong Hire',
        recommendationColor: 'var(--accent-purple)',
        detailItems: [
          {
            key: 'impact',
            label: 'Impact',
            bullets: [
              "Drove modernization of a legacy payments API, resulting in a 40% reduction in latency and $1.2M in infrastructure savings.",
              "Demonstrated clear orientation toward business goals and quantifiable outcomes."
            ]
          },
          {
            key: 'collaboration',
            label: 'Collaboration',
            bullets: [
              "Highly collaborative. Alice noted she has a reputation for cross-functional alignment between engineering and product management.",
              "Emphasizes mutual success and building psychological safety in teams."
            ]
          },
          {
            key: 'conflict',
            label: 'Conflict Resolution',
            bullets: [
              "Provided a solid example of resolving a technical architectural disagreement regarding RPC vs REST by setting up objective benchmarks.",
              "Remains objective and focuses on data-driven outcomes rather than personal opinions."
            ]
          },
          {
            key: 'ambiguity',
            label: 'Handling Ambiguity',
            bullets: [
              "Thrives in early-stage project phases where requirements are loose. Outlined a clear iterative strategy to resolve unknown dependencies.",
              "Comfortable with shifting timelines and adapts architecture progressively."
            ]
          },
          {
            key: 'self',
            label: 'Self-Awareness',
            bullets: [
              "Openly discussed a past project failure regarding over-engineering a caching layer and what she learned about simplicity.",
              "Receptive to feedback and actively seeks mentorship in areas like cloud migration."
            ]
          },
          {
            key: 'mentorship',
            label: 'Team Mentorship',
            bullets: [
              "Mentored 3 junior engineers to mid-level and established peer-review design patterns in her previous team.",
              "Advocates for technical writing, RFC templates, and architectural diagrams to empower others."
            ]
          }
        ]
      },
      {
        key: 'hm',
        label: 'Hiring Manager Interview',
        interviewer: 'Alice C.',
        date: 'Oct 27',
        ratings: ['5/5', '5/5', '5/5'],
        recommendation: 'Strong Hire',
        recommendationColor: 'var(--accent-purple)',
        detailItems: [
          {
            key: 'alignment',
            label: 'Role Alignment',
            bullets: [
              "Strong alignment with our engineering roadmap. Sarah has built similar ledger systems in the past and understands the architectural complexities.",
              "Exhibited clear expectations regarding leadership scope and hands-on coding requirements."
            ]
          },
          {
            key: 'motivation',
            label: 'Motivation & Career Trajectory',
            bullets: [
              "Motivated by building high-scale financial systems. Seeking a path toward principal engineering and driving tech strategy.",
              "Eager to own system-wide refactoring initiatives and establish architectural standards."
            ]
          },
          {
            key: 'communication',
            label: 'Communication',
            bullets: [
              "Exceptional. Clear, concise, and structured. Able to explain deep technical topics in a business-friendly manner.",
              "Active listener who responds constructively to challenging feedback."
            ]
          },
          {
            key: 'culture',
            label: 'Cultural Fit',
            bullets: [
              "Demonstrated a strong alignment with our values of transparency, extreme ownership, and engineering excellence.",
              "Positive attitude towards cross-functional collaboration and supporting product teams."
            ]
          }
        ]
      }
    ],
    aiSummary: {
      tags: ['Consensus: Communication', 'Discrepancy: Tech Depth'],
      highlights: 'Sarah shows uniform strength in communication, alignment, and collaborative team leadership across all rounds. Reviewers consensus points to high cultural compatibility and structured problem solving.',
      variance: 'There is a rating discrepancy on Technical Execution. Bob (Lead Eng) raised concerns on DB replication scaling depth, while Alice (HM) values Sarah\'s high-level architecture vision.'
    },
    initialMessages: [
      {
        sender: 'BL',
        senderName: 'Bob Lee (Lead Engineer)',
        avatarInitials: 'BL',
        text: "I marked her as a No Hire mostly due to the deep dive on DB replication. She seemed hesitant.",
        time: '10:42 AM',
        isSelf: false
      },
      {
        sender: 'AC',
        senderName: 'Alice Chen (Hiring Manager)',
        avatarInitials: 'AC',
        text: "@Bob I saw that variance. Can you clarify if she didn't know the concept at all, or just lacked experience with our specific tooling?",
        time: '10:45 AM',
        isSelf: true
      },
      {
        sender: 'BL',
        senderName: 'Bob Lee (Lead Engineer)',
        avatarInitials: 'BL',
        text: "She understood the theory, but couldn't walk me through a real-world scenario where data drift occurred. Given the architect level, I expect battle scars there.",
        time: '10:48 AM',
        isSelf: false
      },
      {
        sender: 'System',
        senderName: 'System',
        avatarInitials: 'SYS',
        text: "Charlie D. updated recommendation to Strong Hire",
        time: '10:50 AM',
        isSelf: false,
        isSystem: true
      }
    ]
  },
  jane_doe: {
    name: 'Jane Doe',
    title: 'Senior Frontend Developer',
    department: 'Consumer Experience',
    avatarInitials: 'JD',
    resumeFile: 'jane_doe_resume_2026.pdf',
    scorecardRows: [
      {
        key: 'system',
        label: 'System Design',
        interviewer: 'Alice C.',
        date: 'Oct 24',
        ratings: ['4/5', '4/5', '5/5'],
        recommendation: 'Hire',
        recommendationColor: 'var(--accent-purple)',
        detailItems: [
          {
            key: 'ui_arch',
            label: 'Frontend Core Architecture',
            bullets: [
              "Designed an exceptionally clean modular code organization mapping widgets to subdirectories.",
              "Implemented efficient React state caching strategies using lightweight query mechanisms."
            ]
          },
          {
            key: 'styling',
            label: 'CSS & Responsive Design',
            bullets: [
              "Strong command of vanilla layout styling. Proved quick to resolve layout issues without bloated UI libraries."
            ]
          }
        ]
      },
      {
        key: 'coding',
        label: 'Coding Interview',
        interviewer: 'Bob L.',
        date: 'Oct 25',
        ratings: ['5/5', '5/5', '4/5'],
        recommendation: 'Strong Hire',
        recommendationColor: 'var(--accent-purple)',
        detailItems: [
          {
            key: 'problem',
            label: 'Problem Solving & Testing',
            bullets: [
              "Solved dynamic programming matrix challenge cleanly. Covered all partition boundary assertions.",
              "Highly structured refactoring loop. Explains trade-offs of space-complexity aloud."
            ]
          }
        ]
      }
    ],
    aiSummary: {
      tags: ['Consensus: Frontend Architecture', 'Strong Hire'],
      highlights: 'Jane demonstrates excellent proficiency in styling structure, responsive layout boundaries, and clean state caching logic. Reviewers consensus shows general agreement on hire recommendation.'
    },
    initialMessages: [
      {
        sender: 'AC',
        senderName: 'Alice Chen',
        avatarInitials: 'AC',
        text: "Jane had a stellar system design interview. She clearly knows how to build clean React layouts.",
        time: '11:15 AM',
        isSelf: true
      },
      {
        sender: 'BL',
        senderName: 'Bob Lee (Lead Engineer)',
        avatarInitials: 'BL',
        text: "Agreed. Her coding exercise was also completed ahead of time with zero guidance required. Easiest hire in this batch.",
        time: '11:22 AM',
        isSelf: false
      }
    ]
  },
  alex_mercer: {
    name: 'Alex Mercer',
    title: 'AI Engineer',
    department: 'Search & Recommendation',
    avatarInitials: 'AM',
    resumeFile: 'alex_mercer_cv.pdf',
    scorecardRows: [
      {
        key: 'system',
        label: 'ML Systems Design',
        interviewer: 'Bob L.',
        date: 'Oct 25',
        ratings: ['5/5', '4/5', '4/5'],
        recommendation: 'Strong Hire',
        recommendationColor: 'var(--accent-purple)',
        detailItems: [
          {
            key: 'transformers',
            label: 'Transformers & LLMs',
            bullets: [
              "Clear explanation of fine-tuning loops and attention mask strategies.",
              "Offered realistic hardware size estimations for serving high throughput queries."
            ]
          }
        ]
      }
    ],
    aiSummary: {
      tags: ['Consensus: Machine Learning', 'In Progress'],
      highlights: 'Alex shows excellent competence in NLP processing structures and neural network parameters. Loop is still active awaiting Charlie\'s final behavioral feedback submission.'
    },
    initialMessages: [
      {
        sender: 'BL',
        senderName: 'Bob Lee',
        avatarInitials: 'BL',
        text: "Looking forward to Charlie submitting ratings. Alex did very well on the Deep Learning questions.",
        time: '01:05 PM',
        isSelf: false
      }
    ]
  }
};

export const DebriefDetails: React.FC<DebriefDetailsProps> = ({
  candidateId,
  currentUser,
  onBack,
  onToast
}) => {
  const data = candidateMockData[candidateId] || candidateMockData.sarah_jenkins;
  
  const [expandedRow, setExpandedRow] = useState<string | null>(data.scorecardRows[0]?.key || null);
  const [selectedDecision, setSelectedDecision] = useState<'Reject' | 'Strong Hire' | 'Hold' | 'Next Round'>('Strong Hire');
  const [decisionRationale, setDecisionRationale] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(data.initialMessages);
  const [candidate, setCandidate] = useState<Candidate | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load actual Candidate from DB if present, otherwise fallback
  useEffect(() => {
    const list = db.getCandidates();
    const match = list.find(c => c.name === data.name);
    if (match) {
      setCandidate(match);
    } else {
      const newCand = db.addCandidate({
        name: data.name,
        email: `${data.name.toLowerCase().replace(' ', '.')}@example.com`,
        location: 'Remote',
        skills: ['React', 'System Design']
      });
      setCandidate(newCand);
    }
  }, [candidateId, data.name]);

  useEffect(() => {
    setMessages(data.initialMessages);
  }, [candidateId, data.initialMessages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: ChatMessage = {
      sender: 'AC',
      senderName: currentUser.name,
      avatarInitials: currentUser.name.split(' ').map(n => n[0]).join(''),
      text: chatMessage,
      time: time,
      isSelf: true
    };

    setMessages([...messages, newMsg]);
    setChatMessage('');
    onToast("Message posted to debrief thread", "success");
  };

  const handleLogDecision = () => {
    if (!candidate) return;

    let dbStatus: Candidate['globalStatus'] = 'ManagerScreen';
    if (selectedDecision === 'Reject') dbStatus = 'Rejected';
    else if (selectedDecision === 'Strong Hire') dbStatus = 'Offer';
    else if (selectedDecision === 'Hold') dbStatus = 'ManagerScreen';
    else if (selectedDecision === 'Next Round') dbStatus = 'LoopInterview';

    db.transitionJourneyStage(candidate.id, dbStatus, currentUser.name, decisionRationale || `Logged decision: ${selectedDecision}`);
    onToast(`Final decision logged: ${selectedDecision} for ${data.name}`, "success");
    setDecisionRationale('');
  };

  const styles = {
    shadowAmbient: { boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.05)' },
    cardWex: { borderTop: '4px solid var(--accent-purple)' },
    cardWexBlue: { borderTop: '4px solid var(--accent-blue)' },
    cardWexRed: { borderTop: '4px solid var(--accent-rose)' }
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'row', 
      width: '100%', 
      background: 'var(--bg-primary)', 
      padding: '1.5rem', 
      gap: '1.5rem', 
      boxSizing: 'border-box' 
    }}>
      
      {/* Left Widget: Scorecard Card */}
      <div 
        className="glass-panel" 
        style={{ 
          flex: '0 0 65%', 
          background: 'var(--bg-card)',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          ...styles.shadowAmbient,
          ...styles.cardWex
        }}
      >
        {/* Sticky Header with Back Button */}
        <div style={{ 
          position: 'sticky', 
          top: 0, 
          background: 'rgba(255, 255, 255, 0.95)', 
          backdropFilter: 'blur(8px)',
          zIndex: 10, 
          borderBottom: '1px solid var(--border-color)', 
          padding: '1.25rem 1.5rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button 
              onClick={onBack}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.25rem',
                borderRadius: '50%',
                transition: 'background 0.15s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <ArrowLeft size={20} />
            </button>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '8px', 
              background: 'var(--accent-purple-glow)', 
              color: 'var(--accent-purple)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontWeight: 'bold', 
              fontSize: '1rem',
              border: '1px solid var(--border-color)' 
            }}>
              {data.avatarInitials}
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: '1.1' }}>{data.name}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.15rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{data.title} • {data.department}</span>
              </div>
            </div>
          </div>
          <button style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            padding: '0.5rem 1rem', 
            border: '1px solid var(--border-color)', 
            background: 'var(--bg-card)', 
            color: 'var(--text-primary)', 
            borderRadius: '8px', 
            fontSize: '0.875rem', 
            fontWeight: 500,
            cursor: 'pointer'
          }}>
            <FileText size={16} />
            View resume
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '5rem' }}>
          
          {/* AI Variance Banner */}
          {data.varianceBanner && (
            <div style={{ 
              background: '#FFFBEB', 
              border: '1px solid #FDE68A', 
              padding: '1rem', 
              borderRadius: '12px', 
              display: 'flex', 
              alignItems: 'flex-start', 
              gap: '0.75rem',
              boxShadow: '0px 2px 4px rgba(0,0,0,0.02)'
            }}>
              <AlertTriangle size={20} color="#D97706" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#92400E' }}>{data.varianceBanner.title}</h4>
                <p style={{ fontSize: '0.85rem', color: '#B45309', marginTop: '0.25rem', lineHeight: '1.4' }}>
                  {data.varianceBanner.description}
                </p>
              </div>
              <button 
                onClick={() => onToast("Calibrating competency ratings...", "info")}
                style={{ 
                  minHeight: 'auto', 
                  padding: '0.375rem 0.75rem', 
                  fontSize: '0.75rem', 
                  fontWeight: 500, 
                  background: '#FEF3C7', 
                  color: '#92400E', 
                  border: '1px solid #FDE68A',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = '#FDE68A'}
                onMouseOut={(e) => e.currentTarget.style.background = '#FEF3C7'}
              >
                Resolve
              </button>
            </div>
          )}

          {/* Scorecard Matrix */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'between' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Interview Scorecard</h3>
              <button style={{ 
                background: 'none', 
                border: 'none', 
                color: 'var(--accent-blue)', 
                fontSize: '0.875rem', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px' 
              }}>
                <Download size={14} /> Export
              </button>
            </div>

            <div style={{ 
              border: '1px solid var(--border-color)', 
              borderRadius: '12px', 
              overflow: 'hidden', 
              background: 'var(--bg-card)', 
              ...styles.shadowAmbient 
            }}>
              {/* Table Header */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '240px repeat(3, 1fr) 160px', 
                background: 'rgba(23, 45, 160, 0.04)', 
                borderBottom: '1px solid var(--border-color)',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                <div style={{ padding: '0.75rem 1rem', borderRight: '1px solid var(--border-color)' }}>Interview</div>
                <div style={{ padding: '0.75rem 1rem', borderRight: '1px solid var(--border-color)' }}>Technical Execution</div>
                <div style={{ padding: '0.75rem 1rem', borderRight: '1px solid var(--border-color)' }}>Communication & Collab</div>
                <div style={{ padding: '0.75rem 1rem', borderRight: '1px solid var(--border-color)' }}>Problem Solving & Ambiguity</div>
                <div style={{ padding: '0.75rem 1rem' }}>Final Rec</div>
              </div>

              {/* Rows */}
              {data.scorecardRows.map(row => {
                const isExpanded = expandedRow === row.key;
                return (
                  <div key={row.key} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <div 
                      onClick={() => setExpandedRow(isExpanded ? null : row.key)}
                      style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '240px repeat(3, 1fr) 160px', 
                        cursor: 'pointer', 
                        background: isExpanded ? 'rgba(27, 109, 254, 0.06)' : 'transparent',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseOver={(e) => { if (!isExpanded) e.currentTarget.style.background = 'rgba(27, 109, 254, 0.03)'; }}
                      onMouseOut={(e) => { if (!isExpanded) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div style={{ padding: '1rem', borderRight: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        <div>
                          <div style={{ fontWeight: 'bold', fontSize: '0.875rem', color: 'var(--text-primary)' }}>{row.label}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{row.interviewer} • {row.date}</div>
                        </div>
                      </div>
                      <div style={{ padding: '1rem', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '0.875rem' }}>{row.ratings[0]}</span>
                        <span style={{ fontSize: '10px', color: 'var(--accent-purple)', background: 'var(--accent-purple-glow)', padding: '2px 4px', borderRadius: '4px', alignSelf: 'flex-start', marginTop: '2px' }}>{row.recommendation}</span>
                      </div>
                      <div style={{ padding: '1rem', borderRight: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', fontWeight: 'bold', fontSize: '0.875rem' }}>{row.ratings[1]}</div>
                      <div style={{ padding: '1rem', borderRight: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', fontWeight: 'bold', fontSize: '0.875rem' }}>{row.ratings[2]}</div>
                      <div style={{ padding: '1rem', display: 'flex', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', padding: '4px 8px', borderRadius: '4px', background: 'var(--accent-purple-glow)', color: 'var(--accent-purple)' }}>{row.recommendation}</span>
                      </div>
                    </div>
                    {isExpanded && (
                      <ScorecardDetailPanel items={row.detailItems} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Summary & Evaluation Insights Card */}
          <div 
            className="glass-panel" 
            style={{ 
              background: 'var(--bg-card)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '12px', 
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              ...styles.shadowAmbient,
              ...styles.cardWexBlue
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <Sparkles size={18} color="var(--accent-purple)" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>AI Summary & Insights</h3>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {data.aiSummary.tags.map((tag, idx) => (
                <span 
                  key={idx}
                  style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '4px', 
                    fontSize: '0.75rem', 
                    fontWeight: 'bold', 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    background: tag.includes('Consensus') ? '#ecfdf5' : '#fffbeb', 
                    color: tag.includes('Consensus') ? '#065f46' : '#92400e', 
                    border: tag.includes('Consensus') ? '1px solid #a7f3d0' : '1px solid #fde68a' 
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.75rem', lineHeight: '1.5' }}>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>Consensus Highlights:</strong> {data.aiSummary.highlights}
              </p>
              {data.aiSummary.variance && (
                <p>
                  <strong style={{ color: 'var(--text-primary)' }}>Variance Alert:</strong> {data.aiSummary.variance}
                </p>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Right Widget: Group Chat & Decision Card */}
      <div 
        className="glass-panel" 
        style={{ 
          flex: 1, 
          background: 'var(--bg-card)', 
          borderRadius: '12px', 
          border: '1px solid var(--border-color)', 
          display: 'flex', 
          flexDirection: 'column', 
          ...styles.shadowAmbient,
          ...styles.cardWexBlue
        }}
      >
        {/* Right Widget Header */}
        <div style={{ 
          background: 'var(--bg-card)', 
          borderBottom: '1px solid var(--border-color)', 
          padding: '1rem', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem',
          ...styles.shadowAmbient,
          zIndex: 5
        }}>
          <MessageSquare size={18} color="var(--accent-purple)" />
          <h3 style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Team Discussion</h3>
        </div>

        {/* Chat Feed */}
        <div style={{ 
          padding: '1.25rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '1.25rem' 
        }}>
          {messages.map((msg, idx) => {
            if (msg.isSystem) {
              return (
                <div key={idx} style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: '4px 12px', borderRadius: '999px', border: '1px solid var(--border-color)' }}>
                    {msg.text}
                  </span>
                </div>
              );
            }
            return (
              <div key={idx} style={{ 
                display: 'flex', 
                gap: '0.75rem', 
                flexDirection: msg.isSelf ? 'row-reverse' : 'row',
                alignItems: 'flex-start'
              }}>
                <div style={{ 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '50%', 
                  background: msg.isSelf ? 'var(--accent-purple)' : 'var(--accent-blue)', 
                  color: '#ffffff', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '0.75rem', 
                  fontWeight: 'bold',
                  flexShrink: 0
                }}>
                  {msg.avatarInitials}
                </div>
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '0.25rem',
                  maxWidth: '80%',
                  alignItems: msg.isSelf ? 'flex-end' : 'flex-start'
                }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexDirection: msg.isSelf ? 'row-reverse' : 'row' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{msg.isSelf ? 'You' : msg.senderName.split(' ')[0]}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{msg.time}</span>
                  </div>
                  <div style={{ 
                    padding: '0.75rem 1rem', 
                    borderRadius: '12px', 
                    fontSize: '0.875rem',
                    lineHeight: '1.4',
                    background: msg.isSelf ? 'var(--accent-blue-glow)' : 'var(--bg-card)', 
                    color: msg.isSelf ? 'var(--accent-purple)' : 'var(--text-primary)',
                    border: msg.isSelf ? '1px solid rgba(27, 109, 254, 0.3)' : '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow-sm)',
                    borderTopLeftRadius: !msg.isSelf ? '2px' : '12px',
                    borderTopRightRadius: msg.isSelf ? '2px' : '12px'
                  }}>
                    {msg.text}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Composer */}
        <form onSubmit={handleSendMessage} style={{ 
          background: 'var(--bg-card)', 
          borderTop: '1px solid var(--border-color)', 
          padding: '1rem',
          display: 'flex',
          gap: '0.5rem'
        }}>
          <textarea 
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            placeholder="Type a message or @mention someone..." 
            style={{ 
              flex: 1, 
              background: 'var(--bg-secondary)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '8px', 
              padding: '0.5rem 0.75rem', 
              fontSize: '0.875rem', 
              outline: 'none', 
              resize: 'none',
              height: '36px',
              lineHeight: '1.4'
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
          />
          <button 
            type="submit" 
            style={{ 
              background: 'var(--accent-purple)', 
              color: '#ffffff', 
              border: 'none', 
              borderRadius: '8px', 
              width: '36px', 
              height: '36px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer' 
            }}
          >
            <Send size={16} />
          </button>
        </form>

        {/* Sticky Decision Footer (For HM) */}
        <div style={{ 
          background: 'var(--bg-card)', 
          borderTop: '2px solid var(--border-color)', 
          padding: '1.25rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '1rem',
          boxShadow: '0px -4px 20px rgba(15, 23, 42, 0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>Final Decision</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Lock size={12} /> HM Only
            </span>
          </div>

          {/* Segmented Control */}
          <div style={{ 
            display: 'flex', 
            background: 'var(--bg-secondary)', 
            padding: '2px', 
            borderRadius: '8px', 
            border: '1px solid var(--border-color)' 
          }}>
            {(['Reject', 'Strong Hire', 'Hold', 'Next Round'] as const).map(opt => {
              const isActive = selectedDecision === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedDecision(opt)}
                  style={{
                    flex: 1,
                    padding: '6px 0',
                    fontSize: '0.8rem',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    background: isActive ? 'var(--bg-card)' : 'transparent',
                    color: isActive ? 'var(--accent-purple)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 'bold' : 500,
                    boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <input 
            type="text" 
            placeholder="Brief summary of decision rationale..." 
            value={decisionRationale}
            onChange={(e) => setDecisionRationale(e.target.value)}
            style={{ 
              background: 'var(--bg-card)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '8px', 
              padding: '0.5rem 0.75rem', 
              fontSize: '0.85rem',
              outline: 'none'
            }}
          />

          <button 
            onClick={handleLogDecision}
            style={{ 
              background: 'var(--accent-purple)', 
              color: '#ffffff', 
              border: 'none', 
              borderRadius: '8px', 
              padding: '0.75rem', 
              fontWeight: 'bold', 
              fontSize: '0.875rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '0.5rem',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            Log Final Decision
            <CheckCircle size={16} />
          </button>
        </div>
  
      </div>
  
    </div>
  );
};
