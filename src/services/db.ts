export interface SkillRating {
  skill: string;
  rating: number; // 1 to 5
}

export interface WorkExperience {
  company: string;
  role: string;
  duration: string;
  description: string;
}

export interface MatchReasoning {
  strengths: string[];
  gaps: string[];
  explanation: string;
}

export interface Match {
  candidateId: string;
  requisitionId: string;
  matchScore: number;
  reasoning: MatchReasoning;
}

export interface Requisition {
  id: string;
  title: string;
  department: string;
  location: string;
  hiringManager: string;
  recruiter: string;
  status: 'Open' | 'OnHold' | 'Closed';
  openRoles: number;
  skills: string[];
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  location: string;
  skills: string[];
  globalStatus: 'Sourced' | 'RecruiterScreen' | 'ManagerScreen' | 'LoopInterview' | 'Offer' | 'Hired' | 'Rejected' | 'OnHold';
  resumes: string[];
  parsedHistory: WorkExperience[];
}

export interface StageHistoryItem {
  stage: string;
  timestamp: string;
  changedBy: string;
  notes?: string;
}

export interface InterviewJourney {
  id: string;
  candidateId: string;
  requisitionId: string;
  currentStage: 'Sourced' | 'RecruiterScreen' | 'ManagerScreen' | 'LoopInterview' | 'Decision' | 'Complete';
  stageHistory: StageHistoryItem[];
}

export interface CompetencyRating {
  competency: string;
  rating: number; // 1 to 5
  notes: string;
}

export interface Feedback {
  recommendation: 'Hire' | 'NoHire' | 'OnHold';
  ratings: CompetencyRating[];
  summaryNotes: string;
  transcriptText?: string;
  submittedAt?: string;
  submittedBy?: string;
}

export interface Interview {
  id: string;
  journeyId: string;
  type: 'RecruiterScreen' | 'ManagerScreen' | 'Technical' | 'Behavioral' | 'Design' | 'Panel';
  date: string;
  startTime: string;
  endTime: string;
  timezone: string;
  interviewers: string[]; // User IDs
  status: 'Pending' | 'Scheduled' | 'Completed' | 'Cancelled';
  meetingLink?: string;
  feedback?: Feedback;
}

export interface Question {
  id: string;
  text: string;
  type: 'MultipleChoice' | 'FreeText' | 'Dropdown';
  options?: string[];
  required: boolean;
}

export interface Questionnaire {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export interface QuestionnaireResponse {
  id: string; // token + questionnaireId
  candidateId: string;
  questionnaireId: string;
  answers: Record<string, string>; // questionId -> answerText
  status: 'Incomplete' | 'Draft' | 'Submitted';
  updatedAt: string;
}

export interface AvailabilitySlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  timezone: string;
  type: 'RecruiterScreen' | 'ManagerScreen' | 'LoopInterview';
}

export interface InterviewerPreferences {
  maxInterviewsPerDay: number;
  maxInterviewsPerWeek: number;
  preferredDays: string[]; // e.g. ["Monday", "Wednesday", "Friday"]
  preferredTimes: string[]; // e.g. ["09:00-12:00", "13:00-17:00"]
  interviewTypes: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Recruiter' | 'HiringManager' | 'HRManager' | 'CommitteeMember' | 'Interviewer' | 'Admin';
  avatar: string;
  department?: string;
  preferences?: InterviewerPreferences;
}

// ----------------------------------------------------
// DEFAULT INITIAL SEED DATA
// ----------------------------------------------------

const defaultUsers: User[] = [
  {
    id: "20000000-0000-0000-0000-000000000002",
    name: "Jennifer Chen",
    email: "admin@wexinc-demo.local",
    role: "Admin",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Administration"
  },
  {
    id: "20000000-0000-0000-0000-000000000003",
    name: "Marcus Johnson",
    email: "marcus.johnson@wexinc-demo.local",
    role: "Recruiter",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Talent Acquisition"
  },
  {
    id: "20000000-0000-0000-0000-000000000004",
    name: "Priya Patel",
    email: "priya.patel@wexinc-demo.local",
    role: "Recruiter",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Talent Acquisition"
  },
  {
    id: "20000000-0000-0000-0000-000000000005",
    name: "David Kumar",
    email: "david.kumar@wexinc-demo.local",
    role: "HiringManager",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Engineering"
  },
  {
    id: "20000000-0000-0000-0000-000000000006",
    name: "Elena Rodriguez",
    email: "elena.rodriguez@wexinc-demo.local",
    role: "HiringManager",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Engineering"
  },
  {
    id: "20000000-0000-0000-0000-000000000007",
    name: "Alex Thompson",
    email: "alex.thompson@wexinc-demo.local",
    role: "Interviewer",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Engineering",
    preferences: {
      maxInterviewsPerDay: 2,
      maxInterviewsPerWeek: 6,
      preferredDays: ["Tuesday", "Thursday"],
      preferredTimes: ["10:00-12:00", "14:00-16:00"],
      interviewTypes: ["Technical", "Design"]
    }
  },
  {
    id: "20000000-0000-0000-0000-000000000008",
    name: "Sophia Lee",
    email: "sophia.lee@wexinc-demo.local",
    role: "Interviewer",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Engineering",
    preferences: {
      maxInterviewsPerDay: 1,
      maxInterviewsPerWeek: 4,
      preferredDays: ["Monday", "Wednesday", "Friday"],
      preferredTimes: ["09:00-11:00", "15:00-17:00"],
      interviewTypes: ["Technical", "Behavioral"]
    }
  },
  {
    id: "20000000-0000-0000-0000-000000000009",
    name: "James Wilson",
    email: "james.wilson@wexinc-demo.local",
    role: "Interviewer",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Engineering",
    preferences: {
      maxInterviewsPerDay: 2,
      maxInterviewsPerWeek: 5,
      preferredDays: ["Wednesday", "Friday"],
      preferredTimes: ["13:00-16:00"],
      interviewTypes: ["Behavioral", "Panel"]
    }
  },
  {
    id: "20000000-0000-0000-0000-000000000001",
    name: "System Administrator",
    email: "admin@talentkru.ai",
    role: "Admin",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    department: "Administration"
  }
];

const defaultRequisitions: Requisition[] = [
  {
    id: "req_1",
    title: "Staff Frontend Engineer",
    department: "Engineering",
    location: "San Francisco, CA (Hybrid)",
    hiringManager: "David Kumar",
    recruiter: "Marcus Johnson",
    status: "Open",
    openRoles: 1,
    skills: ["React", "TypeScript", "CSS Layouts", "Web Performance", "HTML5 Semantics"]
  },
  {
    id: "req_2",
    title: "Senior AI Scientist",
    department: "AI Research",
    location: "Remote (US/Canada)",
    hiringManager: "Elena Rodriguez",
    recruiter: "Marcus Johnson",
    status: "Open",
    openRoles: 2,
    skills: ["Python", "PyTorch", "LLMs", "Transformers", "NLP"]
  },
  {
    id: "req_3",
    title: "Product Manager - Analytics",
    department: "Product Management",
    location: "New York, NY (Onsite)",
    hiringManager: "David Kumar",
    recruiter: "Priya Patel",
    status: "Open",
    openRoles: 1,
    skills: ["Product Strategy", "SQL", "A/B Testing", "Data Analytics", "Agile Roadmap"]
  }
];

const defaultCandidates: Candidate[] = [
  {
    id: "cand_1",
    name: "Jane Doe",
    email: "jane.doe@example.com",
    location: "Oakland, CA",
    skills: ["React", "TypeScript", "CSS Layouts", "Web Performance", "Redux", "WebAssembly"],
    globalStatus: "ManagerScreen",
    resumes: ["jane_doe_resume_2026.pdf"],
    parsedHistory: [
      {
        company: "VeloTech Systems",
        role: "Senior Frontend Developer",
        duration: "2023 - Present",
        description: "Led development of a high-performance analytics dashboard using React and TypeScript. Improved Lighthouse score from 62 to 95."
      },
      {
        company: "PixelCrafters LLC",
        role: "Software Engineer II",
        duration: "2020 - 2023",
        description: "Maintained a complex UI component library. Implemented modern responsive forms and dialog structures conforming to A11y guidelines."
      }
    ]
  },
  {
    id: "cand_2",
    name: "Alex Mercer",
    email: "alex.mercer@example.com",
    location: "Seattle, WA",
    skills: ["Python", "PyTorch", "Transformers", "LLMs", "Deep Learning", "Docker"],
    globalStatus: "Sourced",
    resumes: ["alex_mercer_cv.pdf"],
    parsedHistory: [
      {
        company: "Cognitive Labs",
        role: "AI Engineer",
        duration: "2024 - Present",
        description: "Finetuned open-source LLMs (Llama, Mistral) for proprietary code generation tools. Engineered efficient RAG architectures."
      },
      {
        company: "DataSpark Solutions",
        role: "Data Scientist",
        duration: "2021 - 2024",
        description: "Deployed deep learning model APIs servicing 10k+ daily active users. Handled large-scale NLP clustering datasets."
      }
    ]
  },
  {
    id: "cand_3",
    name: "Carlos Santana",
    email: "carlos.s@example.com",
    location: "Miami, FL",
    skills: ["Product Strategy", "SQL", "Data Analytics", "Agile Roadmap", "Mixpanel", "Jira"],
    globalStatus: "RecruiterScreen",
    resumes: ["carlos_santana_pm.pdf"],
    parsedHistory: [
      {
        company: "GrowthFlow Tech",
        role: "Product Manager",
        duration: "2023 - 2025",
        description: "Launched mobile analytics checkout funnel which expanded conversion rates by 18%. Managed cross-functional agile teams."
      }
    ]
  },
  {
    id: "cand_4",
    name: "Maya Lin",
    email: "maya.lin@example.com",
    location: "San Jose, CA",
    skills: ["React", "TypeScript", "Node.js", "GraphQL", "CSS Layouts"],
    globalStatus: "Hired",
    resumes: ["maya_lin_resume.pdf"],
    parsedHistory: [
      {
        company: "FinTech Hub",
        role: "Frontend Engineer",
        duration: "2022 - 2026",
        description: "Spearheaded secure payment screen overhaul. Conformed to WCAG AA accessibility standards."
      }
    ]
  }
];

const defaultJourneys: InterviewJourney[] = [
  {
    id: "jrn_1",
    candidateId: "cand_1",
    requisitionId: "req_1",
    currentStage: "ManagerScreen",
    stageHistory: [
      { stage: "Sourced", timestamp: "2026-06-05T09:00:00Z", changedBy: "Sarah Jenkins", notes: "Sourced via LinkedIn Recruiter" },
      { stage: "RecruiterScreen", timestamp: "2026-06-08T14:30:00Z", changedBy: "Sarah Jenkins", notes: "Passes initial phone screen; strong React knowledge." },
      { stage: "ManagerScreen", timestamp: "2026-06-09T10:00:00Z", changedBy: "Sarah Jenkins", notes: "Awaiting schedule with HM David Chen." }
    ]
  },
  {
    id: "jrn_2",
    candidateId: "cand_2",
    requisitionId: "req_2",
    currentStage: "Sourced",
    stageHistory: [
      { stage: "Sourced", timestamp: "2026-06-12T11:00:00Z", changedBy: "Sarah Jenkins", notes: "AI match index suggests excellent compatibility." }
    ]
  },
  {
    id: "jrn_3",
    candidateId: "cand_3",
    requisitionId: "req_3",
    currentStage: "RecruiterScreen",
    stageHistory: [
      { stage: "Sourced", timestamp: "2026-06-10T08:15:00Z", changedBy: "Jessica Miller", notes: "Direct applicant" },
      { stage: "RecruiterScreen", timestamp: "2026-06-11T16:00:00Z", changedBy: "Jessica Miller", notes: "Schedule initial call." }
    ]
  }
];

const defaultInterviews: Interview[] = [
  {
    id: "int_1",
    journeyId: "jrn_1",
    type: "RecruiterScreen",
    date: "2026-06-08",
    startTime: "13:00",
    endTime: "13:30",
    timezone: "America/Los_Angeles",
    interviewers: ["usr_1"],
    status: "Completed",
    meetingLink: "https://zoom.us/j/1234567890",
    feedback: {
      recommendation: "Hire",
      ratings: [
        { competency: "Communication", rating: 4, notes: "Articulate and friendly." },
        { competency: "Core Javascript", rating: 4, notes: "Solid understanding of event loops and hoisting." }
      ],
      summaryNotes: "Great early indicator. Transitioning to Manager Screen.",
      submittedAt: "2026-06-08T13:45:00Z",
      submittedBy: "usr_1"
    }
  },
  {
    id: "int_2",
    journeyId: "jrn_1",
    type: "ManagerScreen",
    date: "2026-06-15",
    startTime: "11:00",
    endTime: "12:00",
    timezone: "America/Los_Angeles",
    interviewers: ["usr_2"],
    status: "Scheduled",
    meetingLink: "https://zoom.us/j/9876543210"
  }
];

const defaultQuestionnaires: Questionnaire[] = [
  {
    id: "q_tech_screen",
    title: "Frontend Technical Questionnaire",
    description: "Please complete these technical questions before your next interview round.",
    questions: [
      {
        id: "q_1",
        text: "Explain the difference between useEffect layout effects (useLayoutEffect) and standard useEffect in React.",
        type: "FreeText",
        required: true
      },
      {
        id: "q_2",
        text: "What is your primary programming language for frontend development?",
        type: "Dropdown",
        options: ["TypeScript", "JavaScript", "Dart", "ReasonML/ReScript"],
        required: true
      },
      {
        id: "q_3",
        text: "Have you ever optimized core web vitals (LCP, INP, CLS) in a production application?",
        type: "MultipleChoice",
        options: ["Yes, heavily", "Yes, minor tweaks", "No, but understand theory", "No, never"],
        required: true
      }
    ]
  },
  {
    id: "q_ai_scientist",
    title: "AI Research & Finetuning Questionnaire",
    description: "Brief background questions for LLM architectures.",
    questions: [
      {
        id: "q_ai_1",
        text: "Describe your experience with Low-Rank Adaptation (LoRA) or QLoRA parameter-efficient tuning.",
        type: "FreeText",
        required: true
      },
      {
        id: "q_ai_2",
        text: "Which frameworks do you prefer for distributed training?",
        type: "MultipleChoice",
        options: ["PyTorch DDP", "DeepSpeed", "FSDP (Fully Sharded Data Parallel)", "Megatron-LM"],
        required: true
      }
    ]
  }
];

const defaultResponses: QuestionnaireResponse[] = [
  {
    id: "resp_1",
    candidateId: "cand_1",
    questionnaireId: "q_tech_screen",
    answers: {
      "q_1": "useLayoutEffect fires synchronously after all DOM mutations but before the browser paints. useEffect fires asynchronously after paint. I use useLayoutEffect when I need to measure elements or prevent visual flicker.",
      "q_2": "TypeScript",
      "q_3": "Yes, heavily"
    },
    status: "Submitted",
    updatedAt: "2026-06-11T12:00:00Z"
  }
];

const defaultAvailabilitySlots: Record<string, AvailabilitySlot[]> = {
  "cand_1": [
    { id: "slot_1", date: "2026-06-15", startTime: "10:00", endTime: "12:00", timezone: "America/Los_Angeles", type: "ManagerScreen" },
    { id: "slot_2", date: "2026-06-16", startTime: "13:00", endTime: "15:00", timezone: "America/Los_Angeles", type: "ManagerScreen" },
    { id: "slot_3", date: "2026-06-17", startTime: "09:00", endTime: "11:00", timezone: "America/Los_Angeles", type: "LoopInterview" }
  ],
  "cand_2": [
    { id: "slot_4", date: "2026-06-18", startTime: "14:00", endTime: "17:00", timezone: "America/Los_Angeles", type: "RecruiterScreen" }
  ]
};

const defaultSkills = [
  { name: "React", category: "Frontend", deprecated: false },
  { name: "TypeScript", category: "Frontend", deprecated: false },
  { name: "CSS Layouts", category: "Frontend", deprecated: false },
  { name: "Web Performance", category: "Frontend", deprecated: false },
  { name: "HTML5 Semantics", category: "Frontend", deprecated: false },
  { name: "Python", category: "Data Science", deprecated: false },
  { name: "PyTorch", category: "AI/ML", deprecated: false },
  { name: "LLMs", category: "AI/ML", deprecated: false },
  { name: "Transformers", category: "AI/ML", deprecated: false },
  { name: "NLP", category: "AI/ML", deprecated: false },
  { name: "Product Strategy", category: "Product", deprecated: false },
  { name: "SQL", category: "Data Science", deprecated: false },
  { name: "A/B Testing", category: "Product", deprecated: false },
  { name: "Data Analytics", category: "Data Science", deprecated: false },
  { name: "jQuery", category: "Frontend", deprecated: true },
  { name: "Flash", category: "Design", deprecated: true }
];

// ----------------------------------------------------
// DATABASE SERVICE LAYER (LOCAL STORAGE ENVELOPE)
// ----------------------------------------------------

const getStorageItem = <T>(key: string, defaultValue: T): T => {
  const item = localStorage.getItem(`talentkru_${key}`);
  return item ? JSON.parse(item) : defaultValue;
};

const setStorageItem = <T>(key: string, value: T): void => {
  localStorage.setItem(`talentkru_${key}`, JSON.stringify(value));
};

export const db = {
  getUsers: (): User[] => {
    const cached = getStorageItem('users', defaultUsers);
    let updated = [...cached];
    let changed = false;
    for (const defUser of defaultUsers) {
      if (!updated.some(u => u.email.toLowerCase() === defUser.email.toLowerCase())) {
        updated.push(defUser);
        changed = true;
      }
    }
    if (changed) {
      setStorageItem('users', updated);
    }
    return updated;
  },
  saveUsers: (users: User[]) => setStorageItem('users', users),

  getRequisitions: (): Requisition[] => getStorageItem('requisitions', defaultRequisitions),
  saveRequisitions: (reqs: Requisition[]) => setStorageItem('requisitions', reqs),

  getCandidates: (): Candidate[] => getStorageItem('candidates', defaultCandidates),
  saveCandidates: (cands: Candidate[]) => setStorageItem('candidates', cands),

  getJourneys: (): InterviewJourney[] => getStorageItem('journeys', defaultJourneys),
  saveJourneys: (jrn: InterviewJourney[]) => setStorageItem('journeys', jrn),

  getInterviews: (): Interview[] => getStorageItem('interviews', defaultInterviews),
  saveInterviews: (ints: Interview[]) => setStorageItem('interviews', ints),

  getQuestionnaires: (): Questionnaire[] => getStorageItem('questionnaires', defaultQuestionnaires),
  saveQuestionnaires: (q: Questionnaire[]) => setStorageItem('questionnaires', q),

  getQuestionnaireResponses: (): QuestionnaireResponse[] => getStorageItem('questionnaire_responses', defaultResponses),
  saveQuestionnaireResponses: (resp: QuestionnaireResponse[]) => setStorageItem('questionnaire_responses', resp),

  getAvailabilitySlots: (): Record<string, AvailabilitySlot[]> => getStorageItem('availability_slots', defaultAvailabilitySlots),
  saveAvailabilitySlots: (slots: Record<string, AvailabilitySlot[]>) => setStorageItem('availability_slots', slots),

  getSkills: () => getStorageItem('skills', defaultSkills),
  saveSkills: (skills: typeof defaultSkills) => setStorageItem('skills', skills),

  // Business Operations
  computeMatchScore: (candidate: Candidate, requisition: Requisition): Match => {
    const matchedSkills = candidate.skills.filter(s => requisition.skills.includes(s));
    const gapSkills = requisition.skills.filter(s => !candidate.skills.includes(s));
    
    // Heuristic score out of 100
    let matchScore = 20; // base score for existence
    if (requisition.skills.length > 0) {
      matchScore += Math.round((matchedSkills.length / requisition.skills.length) * 70);
    }
    
    // Extra adjustment for location matching
    const isRemoteReq = requisition.location.toLowerCase().includes('remote');
    const isLocalReq = !isRemoteReq && (requisition.location.split(',')[0].toLowerCase() === candidate.location.split(',')[0].toLowerCase());
    if (isRemoteReq || isLocalReq) {
      matchScore += 10;
    }
    matchScore = Math.min(Math.max(matchScore, 0), 100);

    // AI summary sentences
    const strengths = matchedSkills.length > 0 
      ? matchedSkills.map(s => `Proficient in required skill: ${s}`)
      : ["Meets basic criteria"];
    const gaps = gapSkills.length > 0 
      ? gapSkills.map(s => `Missing target skill: ${s}`)
      : ["Matches all target skills"];
      
    let explanation = `${candidate.name} is a ${matchScore}% match for ${requisition.title}. `;
    if (matchedSkills.length > 0) {
      explanation += `Strong alignment on ${matchedSkills.join(', ')}. `;
    }
    if (gapSkills.length > 0) {
      explanation += `Additional evaluation recommended for ${gapSkills.join(', ')}.`;
    } else {
      explanation += `Exceptional skills coverage!`;
    }

    return {
      candidateId: candidate.id,
      requisitionId: requisition.id,
      matchScore,
      reasoning: { strengths, gaps, explanation }
    };
  },

  addCandidate: (candidateData: Omit<Candidate, 'id' | 'resumes' | 'parsedHistory' | 'globalStatus'>): Candidate => {
    const candidates = db.getCandidates();
    const newId = `cand_${candidates.length + 1}`;
    const newCandidate: Candidate = {
      ...candidateData,
      id: newId,
      globalStatus: 'Sourced',
      resumes: [`${newId}_resume.pdf`],
      parsedHistory: [
        {
          company: "Previous Tech Corp",
          role: "Software Engineer",
          duration: "2023 - 2025",
          description: "Maintained features and modules matching skills: " + candidateData.skills.join(', ') + "."
        }
      ]
    };
    candidates.push(newCandidate);
    db.saveCandidates(candidates);
    return newCandidate;
  },

  createJourney: (candidateId: string, requisitionId: string): InterviewJourney => {
    const journeys = db.getJourneys();
    const exist = journeys.find(j => j.candidateId === candidateId && j.requisitionId === requisitionId);
    if (exist) return exist;

    const newId = `jrn_${journeys.length + 1}`;
    const newJourney: InterviewJourney = {
      id: newId,
      candidateId,
      requisitionId,
      currentStage: 'Sourced',
      stageHistory: [
        {
          stage: 'Sourced',
          timestamp: new Date().toISOString(),
          changedBy: 'System Auto Match'
        }
      ]
    };
    journeys.push(newJourney);
    db.saveJourneys(journeys);
    return newJourney;
  },

  transitionJourneyStage: (journeyId: string, nextStage: Candidate['globalStatus'], changedBy: string, notes?: string): InterviewJourney => {
    const journeys = db.getJourneys();
    const candidates = db.getCandidates();
    const journey = journeys.find(j => j.id === journeyId);
    
    if (!journey) throw new Error("Journey not found");
    
    journey.currentStage = nextStage as any;
    journey.stageHistory.push({
      stage: nextStage,
      timestamp: new Date().toISOString(),
      changedBy,
      notes
    });
    
    // Sync candidate global status
    const candidate = candidates.find(c => c.id === journey.candidateId);
    if (candidate) {
      candidate.globalStatus = nextStage;
    }
    
    db.saveJourneys(journeys);
    db.saveCandidates(candidates);
    return journey;
  },

  generateMockAIDraft: (transcript: string): Partial<Feedback> => {
    const text = transcript.toLowerCase();
    
    // Seed mock indicators based on keywords in Zoom transcript
    let communication = 3;
    let competence = 3;
    let summaryNotes = "The transcript contains generic details.";
    let recommendation: Feedback['recommendation'] = 'OnHold';

    if (text.includes("experience") || text.includes("react") || text.includes("architect") || text.includes("pytorch")) {
      competence = 5;
    } else if (text.includes("junior") || text.includes("confused") || text.includes("don't know")) {
      competence = 2;
    }
    
    if (text.includes("clearly") || text.includes("question") || text.includes("collaborate")) {
      communication = 5;
    } else if (text.includes("mumble") || text.includes("interrupt") || text.includes("quiet")) {
      communication = 2;
    }

    if (competence >= 4 && communication >= 4) {
      recommendation = 'Hire';
      summaryNotes = "Candidate showed high proficiency during technical discussion. Articulated designs clearly and solved code queries efficiently. Recommended to advance.";
    } else if (competence <= 2) {
      recommendation = 'NoHire';
      summaryNotes = "Significant gaps observed in core engineering topics. Struggled with foundational queries in the transcript. Do not proceed.";
    } else {
      recommendation = 'OnHold';
      summaryNotes = "Moderate candidate matching core specs, but communication or specific deep engineering experience had caveats. Borderline case.";
    }

    return {
      recommendation,
      ratings: [
        { competency: "Communication & Sync", rating: communication, notes: communication >= 4 ? "Well spoken, cohesive answers." : "Somewhat passive or hard to follow." },
        { competency: "Technical Architecture", rating: competence, notes: competence >= 4 ? "Demonstrates sound architectural decisions." : "Fails to grasp scale/performance bottlenecks." }
      ],
      summaryNotes
    };
  }
};
