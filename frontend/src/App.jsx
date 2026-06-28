import React, { useState, useEffect, useRef } from 'react'
import TaskCard from './components/TaskCard'
import MissionPanel from './components/MissionPanel'
import CommunicationBox from './components/CommunicationBox'
import PanicButton from './components/PanicButton'
import CrisisAnalyticsMatrix from './components/CrisisAnalyticsMatrix'
import ChaosTerminal from './components/ChaosTerminal'

const SAMPLE_INPUT = "I need to finish my OS assignment by Friday 5 PM, prepare hackathon slides for Monday morning, pay my electricity bill today, reply to an internship recruiter tonight, and submit a project form before tomorrow noon."

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Tactical SVG Logo Component
const TacticalLogo = ({ isCrisisActive }) => {
  const idSuffix = isCrisisActive ? 'crisis' : 'normal';
  const color1 = isCrisisActive ? '#ef4444' : '#10b981';
  const color2 = isCrisisActive ? '#ef4444' : '#06b6d4';
  
  return (
    <svg 
      width="32" 
      height="32" 
      viewBox="0 0 100 100" 
      style={{ 
        marginRight: '0.65rem', 
        verticalAlign: 'middle',
        overflow: 'visible',
        display: 'inline-block',
        willChange: 'transform, opacity'
      }}
      className={isCrisisActive ? 'logo-crisis-flash' : ''}
    >
      <defs>
        <linearGradient id={`logoGrad-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color1} style={{ transition: 'stop-color 0.4s ease' }} />
          <stop offset="100%" stopColor={color2} style={{ transition: 'stop-color 0.4s ease' }} />
        </linearGradient>
        <filter id={`logoGlow-${idSuffix}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      
      {/* Outer Ring boundary layer */}
      <circle 
        cx="50" 
        cy="50" 
        r="42" 
        fill="transparent" 
        stroke={`url(#logoGrad-${idSuffix})`}
        strokeWidth="3.5" 
        strokeDasharray="10 5" 
        filter={`url(#logoGlow-${idSuffix})`}
        className="logo-svg-ring"
        style={{ transition: 'stroke 0.4s ease', transformOrigin: '50px 50px' }}
      />
      
      {/* Target Tracker ring */}
      <circle 
        cx="50" 
        cy="50" 
        r="28" 
        fill="transparent" 
        stroke={`url(#logoGrad-${idSuffix})`}
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.5"
        style={{ transition: 'stroke 0.4s ease' }}
      />
      
      {/* Four sharp, inward-pointing target tracking vectors */}
      {/* Top pointing Down */}
      <path 
        d="M 50 12 L 50 26 M 46 20 L 50 26 L 54 20" 
        fill="none" 
        stroke={`url(#logoGrad-${idSuffix})`}
        strokeWidth="2.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        style={{ transition: 'stroke 0.4s ease' }} 
      />
      {/* Bottom pointing Up */}
      <path 
        d="M 50 88 L 50 74 M 46 80 L 50 74 L 54 80" 
        fill="none" 
        stroke={`url(#logoGrad-${idSuffix})`}
        strokeWidth="2.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        style={{ transition: 'stroke 0.4s ease' }} 
      />
      {/* Left pointing Right */}
      <path 
        d="M 12 50 L 26 50 M 20 46 L 26 50 L 20 54" 
        fill="none" 
        stroke={`url(#logoGrad-${idSuffix})`}
        strokeWidth="2.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        style={{ transition: 'stroke 0.4s ease' }} 
      />
      {/* Right pointing Left */}
      <path 
        d="M 88 50 L 74 50 M 80 46 L 74 50 L 80 54" 
        fill="none" 
        stroke={`url(#logoGrad-${idSuffix})`}
        strokeWidth="2.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        style={{ transition: 'stroke 0.4s ease' }} 
      />
      
      {/* Central Targeting Core Node */}
      <circle 
        cx="50" 
        cy="50" 
        r="7.5" 
        fill={`url(#logoGrad-${idSuffix})`}
        filter={`url(#logoGlow-${idSuffix})`}
        className="logo-svg-core"
        style={{ transition: 'fill 0.4s ease', transformOrigin: '50px 50px' }}
      />
    </svg>
  );
};

// 2. CPI SVG GAUGE Component
function PanicIndexGauge({ stressPercent }) {
  let statusLabel = "STABILIZED";
  let statusColor = "var(--stabilized-green)";
  if (stressPercent > 70) {
    statusLabel = "CRITICAL LOAD";
    statusColor = "var(--color-ui)";
  } else if (stressPercent > 30) {
    statusLabel = "WARNING / ELEVATED";
    statusColor = "var(--color-uni)";
  }

  return (
    <div className="panic-gauge-card glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: '12px', justifyContent: 'center' }}>
      <span className="detail-label" style={{ marginBottom: '0.5rem', fontSize: '0.7rem' }}>CURRENT PANIC INDEX (CPI)</span>
      <svg viewBox="0 0 200 120" className="w-full h-auto" style={{ overflow: 'visible', maxWidth: '180px' }}>
        <defs>
          <linearGradient id="gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        
        {/* Background Track */}
        <path
          d="M 20,100 A 80,80 0 0,1 180,100"
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Gradient Value Track */}
        <path
          d="M 20,100 A 80,80 0 0,1 180,100"
          fill="none"
          stroke="url(#gauge-grad)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Needle group container with dynamic inline transformation */}
        <g 
          className="gauge-needle" 
          style={{ transform: `rotate(${(stressPercent * 1.8) - 90}deg)` }}
        >
          {/* Needle line pointing straight up */}
          <line 
            x1="100" 
            y1="100" 
            x2="100" 
            y2="30" 
            stroke="#fff" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
          />
          {/* Dual-layer pivot overlay */}
          <circle cx="100" cy="100" r="8" fill="#fff" />
          <circle cx="100" cy="100" r="4" fill="#0f172a" />
        </g>

        {/* Text value */}
        <text
          x="100"
          y="90"
          textAnchor="middle"
          fill="#fff"
          style={{ fontSize: '1.45rem', fontFamily: "'Outfit', sans-serif", fontWeight: 'bold' }}
        >
          {stressPercent}%
        </text>
      </svg>
      <div style={{ fontSize: '0.75rem', fontWeight: '800', color: statusColor, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '-3px' }}>
        {statusLabel}
      </div>
    </div>
  );
}

export default function App() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [planData, setPlanData] = useState(null)
  const [executionPlan, setExecutionPlan] = useState([])
  const [counterProposals, setCounterProposals] = useState([])

  useEffect(() => {
    if (planData) {
      setExecutionPlan(planData.execution_plan || []);
      setCounterProposals(planData.metrics_forecast?.counter_proposals || []);
    } else {
      setExecutionPlan([]);
      setCounterProposals([]);
    }
  }, [planData]);

  // Layout Restructure & View Management States
  const [activeView, setActiveView] = useState('dashboard') // 'dashboard', 'timeline', 'schedule'
  const [activeCommandSubSection, setActiveCommandSubSection] = useState('ingestion') // 'ingestion', 'analytics', 'mission'
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isShieldsUp, setIsShieldsUp] = useState(false)
  const [copiedProposalIndex, setCopiedProposalIndex] = useState(null)

  // Auth Gate States (Forms initialized to clean empty strings)
  const [userSession, setUserSession] = useState(null)
  const [isSignUp, setIsSignUp] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  // Local User Database State
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const savedAccounts = localStorage.getItem('app_accounts');
      return savedAccounts ? JSON.parse(savedAccounts) : [];
    } catch (e) {
      console.error("Error loading app_accounts:", e);
      return [];
    }
  });

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  // Web Speech API Voice States
  const [micState, setMicState] = useState('Ready') // 'Ready', 'Listening', 'Stopped', 'Unsupported', 'Permission Denied'
  const [interimTranscript, setInterimTranscript] = useState('')
  const recognitionRef = useRef(null)

  // History Manager States
  const [historyLogs, setHistoryLogs] = useState([])

  // Feature A Checklist & In-App Scheduler States
  const [checkedItems, setCheckedItems] = useState([])
  const [scheduledTasks, setScheduledTasks] = useState([])

  // DOM ref to auto-scroll to results
  const resultsRef = useRef(null)

  // Web Audio Context Synthesizer Refs
  const audioCtx = useRef(null)
  const oscillatorNode = useRef(null)
  const droneGainRef = useRef(null)

  // Visual Confetti states and canvas ref
  const canvasRef = useRef(null)
  const [showConfetti, setShowConfetti] = useState(false)

  // Ghost Protocol status overlay variables
  const [ghostProtocolActive, setGhostProtocolActive] = useState(false)
  const [ghostText, setGhostText] = useState('')



  // Day column flash state
  const [flashingDayIndex, setFlashingDayIndex] = useState(null)
  const [dragOverDayIndex, setDragOverDayIndex] = useState(null)

  // Load user session, history logs, and scheduled tasks on mount
  useEffect(() => {
    // Clear out active session from storage to force new session login
    localStorage.removeItem('lifesaver_session');
    setUserSession(null);

    // Initialize Web Speech API Support Check
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicState('Unsupported');
    } else {
      setMicState('Ready');
    }
  }, []);

  const loadUserData = (username) => {
    const savedHistory = localStorage.getItem(`lifesaver_history_${username}`);
    if (savedHistory) {
      setHistoryLogs(JSON.parse(savedHistory));
    } else {
      setHistoryLogs([]);
    }

    const savedSchedule = localStorage.getItem(`lifesaver_schedule_${username}`);
    if (savedSchedule) {
      setScheduledTasks(JSON.parse(savedSchedule));
    } else {
      setScheduledTasks([]);
    }
  };

  // Reset checkboxes when execution plan is loaded or cleared
  useEffect(() => {
    setCheckedItems([]);
  }, [executionPlan]);

  // Auth Action Handlers with Strict Regex Validation
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    initAudioContext();
    setAuthError('');

    const trimmedUsername = username.trim();
    const trimmedEmail = authEmail.trim();
    const trimmedPassword = password.trim();

    if (isSignUp) {
      // Robust Form Auth Validation Regex
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        setAuthError('Please enter a valid email format.');
        return;
      }

      // Enforce high-security password requirements
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordRegex.test(trimmedPassword)) {
        setAuthError('Password must be at least 8 characters long and include uppercase, lowercase, a number, and a symbol.');
        return;
      }

      if (!trimmedUsername) {
        setAuthError('Please enter a username.');
        return;
      }

      // Check if username already exists
      const usernameExists = registeredUsers.some(
        u => u.username.toLowerCase() === trimmedUsername.toLowerCase()
      );
      if (usernameExists) {
        setAuthError('Username already taken.');
        return;
      }

      // Create new account
      const newUser = { username: trimmedUsername, password: trimmedPassword, email: trimmedEmail };
      const updatedUsers = [...registeredUsers, newUser];
      setRegisteredUsers(updatedUsers);
      localStorage.setItem('app_accounts', JSON.stringify(updatedUsers));

      // Show success toast and route back to Sign In
      showToast('Account created successfully! Please Sign In.');
      setIsSignUp(false);

      // Clear fields
      setUsername('');
      setAuthEmail('');
      setPassword('');
      setAuthError('');
    } else {
      // Sign In validation
      if (!trimmedUsername || !trimmedPassword) {
        setAuthError('Please fill in all security fields.');
        return;
      }

      // Find user in local user database
      const matchedUser = registeredUsers.find(
        u => u.username.toLowerCase() === trimmedUsername.toLowerCase()
      );

      if (!matchedUser || matchedUser.password !== trimmedPassword) {
        setAuthError('❌ Access Denied: Invalid credentials. If you are a new user, please Sign Up first.');
        return;
      }

      // Complete login and start session
      const session = { username: matchedUser.username };
      localStorage.setItem('lifesaver_session', JSON.stringify(session));
      setUserSession(session);
      loadUserData(session.username);
      
      // Clear forms
      setUsername('');
      setAuthEmail('');
      setPassword('');
      setAuthError('');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('lifesaver_session');
    setUserSession(null);
    setPlanData(null);
    setHistoryLogs([]);
    setScheduledTasks([]);
    setActiveView('dashboard');
    setActiveCommandSubSection('ingestion');
  };

  // History Management Actions (persisted as 5-slot localStorage collection)
  const savePlanToHistory = (username, textInput, data) => {
    const logTitle = textInput.length > 50 ? textInput.substring(0, 50) + "..." : textInput;
    const newLog = {
      id: Date.now().toString(),
      title: logTitle,
      timestamp: new Date().toLocaleString(),
      plan: data
    };

    const savedHistory = localStorage.getItem(`lifesaver_history_${username}`);
    const currentLogs = savedHistory ? JSON.parse(savedHistory) : [];

    // Slice collection to ensure 5-slot max log limit
    const updatedLogs = [newLog, ...currentLogs].slice(0, 5);
    setHistoryLogs(updatedLogs);
    localStorage.setItem(`lifesaver_history_${username}`, JSON.stringify(updatedLogs));
  };

  // 1. History Restoration Click Router
  const handleLoadHistory = (log) => {
    initAudioContext();
    setPlanData(log.plan);
    setActiveView('dashboard');
    setActiveCommandSubSection('ingestion');
  };

  const handleDeleteHistory = (logId, e) => {
    e.stopPropagation();
    const updated = historyLogs.filter(log => log.id !== logId);
    setHistoryLogs(updated);
    localStorage.setItem(`lifesaver_history_${userSession.username}`, JSON.stringify(updated));
    if (planData && JSON.stringify(planData) === JSON.stringify(historyLogs.find(l => l.id === logId)?.plan)) {
      setPlanData(null);
    }
  };

  // Analyze API Action
  const executeTriageAnalysis = async (rawInputText, file = null) => {
    initAudioContext();
    // 1. STATE FLUSHING ENGINE
    setPlanData(null);
    setExecutionPlan([]);
    setCounterProposals([]);
    setLoading(true);
    setError(null);

    let apiPromise;
    if (file) {
      const formData = new FormData();
      formData.append('text', rawInputText);
      formData.append('file', file);
      apiPromise = fetch('http://127.0.0.1:8000/api/analyze-file', {
        method: 'POST',
        body: formData,
      });
    } else {
      apiPromise = fetch('http://127.0.0.1:8000/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: rawInputText }),
      });
    }

    apiPromise
      .then(async (response) => {
        if (!response.ok) {
          const errorText = await response.text();
          let parsedDetail = 'API call failed.';
          try {
            const parsed = JSON.parse(errorText);
            parsedDetail = parsed.detail || parsedDetail;
          } catch {
            parsedDetail = errorText || parsedDetail;
          }
          throw new Error(parsedDetail);
        }
        return response.json();
      })
      .then((data) => {
        setPlanData(data);
        setIsModalOpen(false); // Auto close modal
        if (userSession) {
          savePlanToHistory(userSession.username, rawInputText, data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.warn("Backend API failed. Engaging client-side dynamic regex parsing engine...", err);
        
        // 2. BACKUP CLIENT-SIDE PARSER (reads raw rawInputText dynamically)
        const clauses = rawInputText.split(/[.!?;\n]+/);
        const taskClauses = clauses.map(c => c.trim()).filter(c => c.length > 5);
        
        const parsedTasks = taskClauses.map((clause) => {
          const lowerClause = clause.toLowerCase();
          
          // Eisenhower Category & Urgency matrix
          const isUrgent = /absolutely have to|due|sharp|crisis|immediately|urgent|asap|deadline|tonight|electricity|today/i.test(lowerClause);
          const isImportant = /project|assignment|report|debug|write|submission|compile|api|test|review|exam|pay|bill/i.test(lowerClause);
          
          let category = 'Important but Not Urgent';
          let risk = 'Medium';
          if (isUrgent && isImportant) {
            category = 'Urgent & Important';
            risk = 'High';
          } else if (isUrgent) {
            category = 'Urgent but Not Important';
            risk = 'Medium';
          } else if (!isImportant) {
            category = 'Neither';
            risk = 'Low';
          }
          
          // Time / Deadline Extraction
          const timeRegex = /(tomorrow\s+(?:morning|afternoon|evening|night)|at\s+\d+(?::\d+)?\s*(?:am|pm)|friday\s+at\s+\d+(?::\d+)?\s*(?:am|pm)|tonight|today|immediate|now|monday|tuesday|wednesday|thursday|saturday|sunday|before\s+tomorrow\s+noon)/i;
          const match = clause.match(timeRegex);
          const suggestedTime = match ? match[0].trim() : 'Today 5:00 PM';
          
          // Title Capitalization
          const taskName = clause.charAt(0).toUpperCase() + clause.slice(1);
          
          return {
            task_name: taskName,
            eisenhower_category: category,
            deadline_risk: risk,
            suggested_time_block: suggestedTime,
            implied_deadline: suggestedTime,
            explicit_deadline: match ? suggestedTime : undefined,
            micro_step: `Initiate execution steps for: ${taskName.substring(0, 30)}...`,
            complexity_weight: isImportant ? 4 : 2,
            recovery_step: `Escalate buffer options for ${taskName.substring(0, 20)}`
          };
        });

        // If no tasks could be parsed, provide a default fallback task
        if (parsedTasks.length === 0) {
          parsedTasks.push({
            task_name: "Resolve primary system ingestion payload",
            eisenhower_category: "Urgent & Important",
            deadline_risk: "High",
            suggested_time_block: "TONIGHT",
            implied_deadline: "TONIGHT",
            micro_step: "Process unstructured inbox text immediately",
            complexity_weight: 3
          });
        }

        // Generate Counter Proposals if overloaded
        const isOverloaded = parsedTasks.length > 3;
        const proposals = isOverloaded ? parsedTasks.slice(0, 2).map((t, idx) => ({
          stakeholder: `Stakeholder ${idx + 1}`,
          proposed_extension: "Move by 48 hours",
          email_draft: `Hi, due to overlapping high-load timelines, I need to request a brief extension for: ${t.task_name}. Let me know if that works.`
        })) : [];

        const fallbackData = {
          execution_plan: parsedTasks,
          today_mission: parsedTasks.map(t => t.task_name),
          proactive_action: "Consolidate active queues and enforce focus shielding.",
          recovery_mode: parsedTasks.some(t => t.deadline_risk === 'High'),
          metrics_forecast: {
            is_overloaded: isOverloaded,
            cognitive_runway_string: isOverloaded 
              ? "CRITICAL OVERLOAD: Stress capacity will deplete in 2.5 hours." 
              : "RUNWAY STABLE: Bandwidth sufficient for remaining tasks.",
            counter_proposals: proposals
          }
        };

        setPlanData(fallbackData);
        setIsModalOpen(false); // Auto close modal
        
        if (userSession) {
          savePlanToHistory(userSession.username, rawInputText, fallbackData);
        }
        setLoading(false);
      });
  };

  // In-App Scheduler Logic (Feature B callback)
  const handleAddToSchedule = (task) => {
    initAudioContext();
    if (!userSession) return;

    const dayIdx = getTaskDayIndex(task);
    const updatedTask = { ...task, scheduledDayIndex: dayIdx };

    // Avoid duplicates
    const isAlreadyScheduled = scheduledTasks.some(
      t => t.task_name === updatedTask.task_name && t.suggested_time_block === updatedTask.suggested_time_block
    );

    if (!isAlreadyScheduled) {
      const updated = [...scheduledTasks, updatedTask];
      setScheduledTasks(updated);
      localStorage.setItem(`lifesaver_schedule_${userSession.username}`, JSON.stringify(updated));
    }

    setFlashingDayIndex(dayIdx);
    setTimeout(() => setFlashingDayIndex(null), 1000);

    setActiveView('schedule');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDropOnDay = (e, targetDayIdx) => {
    initAudioContext();
    e.preventDefault();
    if (!userSession) return;
    try {
      const taskDataStr = e.dataTransfer.getData('application/json');
      if (!taskDataStr) return;
      const task = JSON.parse(taskDataStr);
      
      const updatedTask = { ...task, scheduledDayIndex: targetDayIdx };

      // Avoid duplicates on this day, and filter out this task from other days to move it
      const filtered = scheduledTasks.filter(
        t => !(t.task_name === updatedTask.task_name && t.suggested_time_block === updatedTask.suggested_time_block)
      );

      const updated = [...filtered, updatedTask];
      setScheduledTasks(updated);
      localStorage.setItem(`lifesaver_schedule_${userSession.username}`, JSON.stringify(updated));

      setFlashingDayIndex(targetDayIdx);
      setTimeout(() => setFlashingDayIndex(null), 1000);
    } catch (err) {
      console.error("Error in drop handler:", err);
    }
  };

  const handleRemoveFromSchedule = (taskName, timeBlock) => {
    const updated = scheduledTasks.filter(
      t => !(t.task_name === taskName && t.suggested_time_block === timeBlock)
    );
    setScheduledTasks(updated);
    localStorage.setItem(`lifesaver_schedule_${userSession.username}`, JSON.stringify(updated));
  };

  // DYNAMIC DATE STRING PARSING LOGIC
  const getTaskDayIndex = (task) => {
    if (task && task.scheduledDayIndex !== undefined) {
      return task.scheduledDayIndex;
    }
    const textContext = (task.suggested_time_block + " " + task.implied_deadline + " " + task.explicit_deadline).toLowerCase();
    const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
    
    // Evaluate keywords sequentially
    if (
      textContext.includes("tonight") || 
      textContext.includes("today") || 
      textContext.includes("immediate") || 
      textContext.includes("now")
    ) {
      return todayIndex;
    }

    if (textContext.includes("tomorrow")) {
      return (todayIndex + 1) % 7;
    }

    // Direct day matches
    if (textContext.includes("sunday") || textContext.includes("sun")) return 0;
    if (textContext.includes("monday") || textContext.includes("mon")) return 1;
    if (textContext.includes("tuesday") || textContext.includes("tue")) return 2;
    if (textContext.includes("wednesday") || textContext.includes("wed")) return 3;
    if (textContext.includes("thursday") || textContext.includes("thu")) return 4;
    if (textContext.includes("friday") || textContext.includes("fri")) return 5;
    if (textContext.includes("saturday") || textContext.includes("sat")) return 6;

    // Fallback to today
    return todayIndex;
  };

  // Checklist Check item handlers
  const handleToggleCheckItem = (index) => {
    initAudioContext();
    setCheckedItems(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  // Stress Gauge Math & Threat Level calculation
  const getStressMetrics = () => {
    if (!executionPlan || executionPlan.length === 0) return { stressPercent: 0, systemStabilized: true };

    const todayMission = executionPlan.map(t => t.task_name);

    const highRiskTasks = executionPlan.filter(
      t => t.deadline_risk === 'High' || t.eisenhower_category === 'Urgent & Important'
    );

    const highRiskIndices = todayMission.map((mission, index) => {
      const isHighRisk = highRiskTasks.some(task => {
        const words = task.task_name.toLowerCase().split(/\s+/).filter(w => w.length > 3);
        return words.some(w => mission.toLowerCase().includes(w));
      });
      if (!isHighRisk && highRiskTasks.length > 0 && index < highRiskTasks.length) {
        return true;
      }
      return isHighRisk;
    });

    const totalHighRiskCount = highRiskIndices.filter(Boolean).length;
    
    if (totalHighRiskCount === 0) {
      const total = todayMission.length || 1;
      const uncompleted = todayMission.filter((_, idx) => !checkedItems.includes(idx)).length;
      const percent = Math.round((uncompleted / total) * 100);
      return {
        stressPercent: percent,
        systemStabilized: uncompleted === 0
      };
    }

    const uncompletedHighRiskCount = highRiskIndices.filter(
      (isHR, idx) => isHR && !checkedItems.includes(idx)
    ).length;

    const percent = Math.round((uncompletedHighRiskCount / totalHighRiskCount) * 100);
    return {
      stressPercent: percent,
      systemStabilized: uncompletedHighRiskCount === 0
    };
  };

  const { stressPercent, systemStabilized } = getStressMetrics();
  
  const getStressBarColor = (percent) => {
    if (percent > 70) return 'var(--color-ui)';
    if (percent > 30) return 'var(--color-uni)';
    return 'var(--stabilized-green)';
  };

  // Generator for .ics calendar block file
  const generateICSFile = (tasks) => {
    if (!tasks || tasks.length === 0) return '';
    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Deadline Shoot//EN',
      'CALSCALE:GREGORIAN'
    ];
    
    tasks.forEach((task, idx) => {
      const now = new Date();
      const startStr = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const endStr = new Date(now.getTime() + (60 * 60 * 1000)).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      
      icsContent.push('BEGIN:VEVENT');
      icsContent.push(`UID:task-${idx}-${Date.now()}@lifesaver`);
      icsContent.push(`DTSTAMP:${startStr}`);
      icsContent.push(`DTSTART:${startStr}`);
      icsContent.push(`DTEND:${endStr}`);
      icsContent.push(`SUMMARY:${task.task_name.replace(/,/g, '\\,')}`);
      icsContent.push(`DESCRIPTION:Eisenhower Category: ${task.eisenhower_category}\\nRisk: ${task.deadline_risk}\\nComplexity: ${task.complexity_weight || 3}\\nMicro-step: ${task.micro_step.replace(/,/g, '\\,')}`);
      icsContent.push('END:VEVENT');
    });
    
    icsContent.push('END:VCALENDAR');
    
    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    return URL.createObjectURL(blob);
  };

  const getFocusTask = () => {
    if (!executionPlan || executionPlan.length === 0) return null;
    const todayMission = executionPlan.map(t => t.task_name);
    
    const uncheckedIdx = todayMission.findIndex((_, idx) => !checkedItems.includes(idx));
    if (uncheckedIdx === -1) {
      return { completed: true };
    }
    
    const taskName = todayMission[uncheckedIdx];
    const matchedTask = executionPlan.find(t => {
      const words = t.task_name.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      return words.some(w => taskName.toLowerCase().includes(w));
    }) || executionPlan[uncheckedIdx] || {};

    return {
      completed: false,
      taskName,
      index: uncheckedIdx,
      complexity: matchedTask.complexity_weight || 3,
      category: matchedTask.eisenhower_category || "Important Task",
      microStep: matchedTask.micro_step || "Complete immediate actions",
      impliedDeadline: matchedTask.implied_deadline || "Operational Deadline",
      deadlineRisk: matchedTask.deadline_risk || "Medium"
    };
  };

  const focusTask = getFocusTask();

  // Group tasks into Eisenhower quadrants for timeline view
  const getEisenhowerQuadrants = () => {
    const quadrants = {
      urgentImportant: [],
      importantNotUrgent: [],
      urgentNotImportant: [],
      neither: []
    };

    if (executionPlan && executionPlan.length > 0) {
      executionPlan.forEach(task => {
        switch (task.eisenhower_category) {
          case 'Urgent & Important':
            quadrants.urgentImportant.push(task);
            break;
          case 'Important but Not Urgent':
            quadrants.importantNotUrgent.push(task);
            break;
          case 'Urgent but Not Important':
            quadrants.urgentNotImportant.push(task);
            break;
          default:
            quadrants.neither.push(task);
        }
      });
    }

    return quadrants;
  };

  const quadrants = getEisenhowerQuadrants();
  const isRecoveryMode = planData?.recovery_mode || false;
  const hasHighPressureTasks = executionPlan.some(
    t => t.deadline_risk === 'High' || t.eisenhower_category === 'Urgent & Important'
  );
  const isCrisisActive = executionPlan.length > 0 && (isRecoveryMode || hasHighPressureTasks) && !systemStabilized;

  // Set Crisis Mode class on body dynamically
  useEffect(() => {
    if (isCrisisActive) {
      document.body.classList.add('mode-crisis');
    } else {
      document.body.classList.remove('mode-crisis');
    }
  }, [isCrisisActive]);

  // Viewport Scroll Lock during Ghost Protocol
  useEffect(() => {
    if (ghostProtocolActive) {
      document.body.classList.add('ghost-protocol-active');
    } else {
      document.body.classList.remove('ghost-protocol-active');
    }
    return () => {
      document.body.classList.remove('ghost-protocol-active');
    };
  }, [ghostProtocolActive]);

  // Auto-scroll to results ref when results resolve
  useEffect(() => {
    if (planData && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [planData]);

  // Web Audio Context Synthesizer Engine
  const initAudioContext = () => {
    if (!audioCtx.current) {
      audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.current.state === 'suspended') {
      audioCtx.current.resume();
    }
  };

  const startTensionDrone = () => {
    initAudioContext();
    if (oscillatorNode.current) return;
    
    try {
      const ctx = audioCtx.current;
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55, ctx.currentTime); // Low warning drone at 55Hz
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.5); // Gradual ramp to 0.08 over 1.5s
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start();
      
      oscillatorNode.current = osc;
      droneGainRef.current = gainNode;
    } catch (e) {
      console.warn("Audio Context Drone start failed:", e);
    }
  };

  const stopTensionDrone = () => {
    if (oscillatorNode.current) {
      try {
        const ctx = audioCtx.current;
        const osc = oscillatorNode.current;
        if (ctx) {
          if (droneGainRef.current) {
            // Exponentially clamp the gain down to 0.0001 within 0.3 seconds
            const currentVal = Math.max(droneGainRef.current.gain.value, 0.0001);
            droneGainRef.current.gain.setValueAtTime(currentVal, ctx.currentTime);
            droneGainRef.current.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
          }
          // Call stop precisely after the 0.3 seconds fade-out
          osc.stop(ctx.currentTime + 0.3);
        } else {
          osc.stop();
        }
      } catch (err) {
        console.warn("Audio Context Drone stop failed:", err);
      }
      oscillatorNode.current = null;
      droneGainRef.current = null;
    }
  };

  const playSuccessChime = () => {
    try {
      initAudioContext();
      const ctx = audioCtx.current;
      if (!ctx) return;

      const notes = [
        { name: 'C4', freq: 261.63 },
        { name: 'E4', freq: 329.63 },
        { name: 'G4', freq: 392.00 },
        { name: 'C5', freq: 523.25 }
      ];
      
      notes.forEach((noteData, index) => {
        const time = ctx.currentTime + index * 0.12; // Rapid arpeggio spacing
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.type = 'triangle'; // Crystalline rich triangle wave
        osc.frequency.setValueAtTime(noteData.freq, time);
        
        gainNode.gain.setValueAtTime(0, time);
        gainNode.gain.linearRampToValueAtTime(0.15, time + 0.04);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 0.65); // Tight decay envelope
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.start(time);
        osc.stop(time + 0.65);
      });
    } catch (e) {
      console.warn("Success Chime failed to play:", e);
    }
  };

  // Check if all high/critical priority tasks are scheduled
  const getIsAllHighPriorityScheduled = () => {
    if (!executionPlan || executionPlan.length === 0) return false;
    const highPriorityTasks = executionPlan.filter(
      t => (t.deadline_risk || '').toLowerCase() === 'high' || 
           (t.deadline_risk || '').toLowerCase() === 'critical' || 
           (t.eisenhower_category || '').toLowerCase() === 'urgent & important'
    );
    if (highPriorityTasks.length === 0) return true;
    return highPriorityTasks.every(hpTask => 
      scheduledTasks.some(sTask => 
        sTask.task_name.toLowerCase().trim() === hpTask.task_name.toLowerCase().trim() &&
        sTask.scheduledDayIndex !== undefined &&
        sTask.scheduledDayIndex !== null &&
        sTask.scheduledDayIndex >= 0 &&
        sTask.scheduledDayIndex <= 6
      )
    );
  };

  const isAllHighPriorityScheduled = getIsAllHighPriorityScheduled();
  const isDroneActive = isCrisisActive && !isAllHighPriorityScheduled;

  // Monitor active state to toggle Web Audio Drone & victory Chime
  const wasDroneActiveRef = useRef(isDroneActive);

  useEffect(() => {
    if (isDroneActive) {
      startTensionDrone();
    } else {
      stopTensionDrone();
      if (wasDroneActiveRef.current && planData) {
        playSuccessChime();
        triggerConfetti();
      }
    }
    wasDroneActiveRef.current = isDroneActive;
  }, [isDroneActive]);

  // Confetti Canvas Particle system logic
  const triggerConfetti = () => {
    setShowConfetti(true);
  };

  useEffect(() => {
    if (!showConfetti || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    let animationFrameId;
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const colors = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#047857']; // Emerald green shades
    
    for (let i = 0; i < 300; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height, // start above the screen
        r: Math.random() * 6 + 4,
        d: Math.random() * canvas.height,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0,
        speed: Math.random() * 5 + 3,
        vx: Math.random() * 2 - 1
      });
    }
    
    let active = true;
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      let finished = true;
      
      particles.forEach(p => {
        p.tiltAngle += p.tiltAngleIncremental;
        p.y += p.speed;
        p.x += p.vx;
        p.tilt = Math.sin(p.tiltAngle) * 12;
        
        if (p.y < canvas.height) {
          finished = false;
        }
        
        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        ctx.stroke();
      });
      
      if (!finished && active) {
        animationFrameId = requestAnimationFrame(draw);
      } else {
        setShowConfetti(false);
      }
    };
    
    draw();
    
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    
    return () => {
      active = false;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [showConfetti]);

  // Ghost Protocol Wiper Trigger Handler
  const handleGhostProtocol = () => {
    setGhostProtocolActive(true);
    stopTensionDrone();
    
    const lines = [
      "INITIATING GHOST PROTOCOL...",
      "WIPING ACTIVE MEMORY BUFFER...",
      "CLEARING COGNITIVE STRAIN GAUGES...",
      "DELETING LOCALSTORAGE COLLECTIONS...",
      "DATA SECURELY SCRUBBED...",
      "GHOST PROTOCOL ENFORCED."
    ];
    
    let currentLineIdx = 0;
    setGhostText('');
    
    const interval = setInterval(() => {
      if (currentLineIdx < lines.length) {
        const nextLine = lines[currentLineIdx];
        if (nextLine !== undefined) {
          setGhostText(prev => prev + (prev ? '\n' : '') + nextLine);
        }
        currentLineIdx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          // Wipe all data EXCEPT the app_accounts database
          const savedAccounts = localStorage.getItem('app_accounts');
          localStorage.clear();
          if (savedAccounts) {
            localStorage.setItem('app_accounts', savedAccounts);
          }
          
          setText('');
          setLoading(false);
          setError(null);
          setPlanData(null);
          setActiveView('dashboard');
          setIsModalOpen(false);
          setUserSession(null);
          setHistoryLogs([]);
          setCheckedItems([]);
          setScheduledTasks([]);
          setMicState('Ready');
          setInterimTranscript('');
          
          setGhostProtocolActive(false);
          setGhostText('');
        }, 1500);
      }
    }, 450);
  };

  // Load sample content in modal helper
  const handleLoadSampleInModal = () => {
    initAudioContext();
    setText(SAMPLE_INPUT);
  };

  // Continuous speech-to-text dictation engine
  const toggleListening = () => {
    initAudioContext();
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicState('Unsupported');
      return;
    }

    if (micState === 'Listening') {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setMicState('Stopped');
      setInterimTranscript('');
    } else {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onstart = () => {
          setMicState('Listening');
          setInterimTranscript('');
        };

        rec.onresult = (event) => {
          let finalResult = '';
          let interimResult = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalResult += event.results[i][0].transcript;
            } else {
              interimResult += event.results[i][0].transcript;
            }
          }
          
          if (finalResult) {
            setText(prev => {
              const trimmed = prev.trim();
              return trimmed ? trimmed + ' ' + finalResult.trim() : finalResult.trim();
            });
          }
          setInterimTranscript(interimResult);
        };

        rec.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'not-allowed') {
            setMicState('Permission Denied');
          } else {
            setMicState('Stopped');
          }
          setInterimTranscript('');
        };

        rec.onend = () => {
          setMicState(prev => prev === 'Listening' ? 'Stopped' : prev);
          setInterimTranscript('');
        };

        recognitionRef.current = rec;
        rec.start();
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
        setMicState('Stopped');
      }
    }
  };

  return (
    <div className={`app-container ${isCrisisActive ? 'mode-crisis recovery-mode-active' : ''} ${ghostProtocolActive ? 'ghost-wiping-active' : ''}`}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-notification glass-panel animate-fade-in" style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          color: '#34d399',
          padding: '0.75rem 1.5rem',
          borderRadius: '8px',
          zIndex: 9999,
          fontWeight: 'bold',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
        }}>
          ✅ {toastMessage}
        </div>
      )}

      {/* 5. Canvas particle green confetti explosion */}
      {showConfetti && (
        <canvas 
          ref={canvasRef} 
          style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            width: '100vw', 
            height: '100vh', 
            pointerEvents: 'none', 
            zIndex: 999 
          }} 
        />
      )}

      {/* 6. Ghost Protocol pitch-black terminal wiper overlay */}
      {ghostProtocolActive && (
        <div className="ghost-protocol-overlay">
          <div style={{ maxWidth: '600px', textAlign: 'left', width: '100%' }}>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{ghostText}</pre>
            <div style={{ marginTop: '1rem', color: '#10b981', fontFamily: 'monospace' }}>
              GHOST@SYSTEM:~# <span className="terminal-cursor" style={{ fontWeight: 'bold' }}>█</span>
            </div>
          </div>
        </div>
      )}

      {/* User Login Header Display */}
      {userSession && (
        <div className="user-profile-header">
          <div className="user-profile-info">
            <span>👤 Logged in as: <strong>{userSession.username}</strong></span>
          </div>
          <button className="btn-logout" onClick={handleLogout}>Sign Out</button>
        </div>
      )}

      {/* Hero Intro - Zone 1 */}
      <header className="app-header">
        <div className="logo-section">
          <h1 style={{ display: 'flex', alignItems: 'center' }}>
            <TacticalLogo isCrisisActive={isCrisisActive} />
            Deadline Shoot
          </h1>
          <p>AI-Powered Commitment Intervention & Execution Companion</p>
        </div>
        {userSession && (
          <div className="operator-profile-badge">
            <span className="operator-status-dot"></span>
            <span className="operator-name">OPERATOR ACTIVE</span>
          </div>
        )}
      </header>

      {/* Auth Gate Page */}
      {!userSession ? (
        <div className="landing-container">
          
          {/* Left Pane: Features */}
          <div className="landing-left animate-fade-in">
            <h2>Take Control of Your Schedule's Chaos</h2>
            <p>
              Deadline Shoot converts messy reminders into clean execution plans, in-app timetables, and backup extension communications.
            </p>

            <div className="feature-list">
              <div className="feature-item">
                <div className="feature-icon">🛡️</div>
                <div className="feature-text">
                  <h4>Threat Level & Stress gauges</h4>
                  <p>Check off tasks to dynamically cool stress indicators from critical red to stabilized green.</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">📅</div>
                <div className="feature-text">
                  <h4>Interactive Weekly Scheduler</h4>
                  <p>Map work blocks directly into your native weekly layout columns to plan your hours.</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">👔</div>
                <div className="feature-text">
                  <h4>Proactive Tone Adjusters</h4>
                  <p>Generate formal, casual, or corporate extension drafts with one-click copy actions.</p>
                </div>
              </div>
            </div>

            {/* A. THE "OPERATIONAL INTEGRITY LOG" TERMINAL TICKER */}
            <div className="ticker-container">
              <div className="ticker-header">SYSTEM INTERCEPTIONS // LIVE_LOG</div>
              <div className="ticker-viewport">
                <div className="ticker-list">
                  <div className="ticker-item">[✓ STATUS: SECURE] User credentials isolated. Access token validation initialized.</div>
                  <div className="ticker-item">[⚡ ENGINE ACTIVE] Gemini 3.5 Multimodal parsing context parameters online.</div>
                  <div className="ticker-item">[🔊 AUDIO CALIBRATED] 55Hz mechanical crisis drone wave generator mapped.</div>
                  <div className="ticker-item">[🛡️ STANDBY] Shields Up Focus layout engine operational on state standby.</div>
                  <div className="ticker-item">[✓ STATUS: SECURE] User credentials isolated. Access token validation initialized.</div>
                  <div className="ticker-item">[⚡ ENGINE ACTIVE] Gemini 3.5 Multimodal parsing context parameters online.</div>
                  <div className="ticker-item">[🔊 AUDIO CALIBRATED] 55Hz mechanical crisis drone wave generator mapped.</div>
                  <div className="ticker-item">[🛡️ STANDBY] Shields Up Focus layout engine operational on state standby.</div>
                </div>
              </div>
            </div>

            {/* B. SYSTEM SPEC BADGE MATRIX GRID */}
            <div className="badge-matrix">
              <div className="spec-micro-badge">
                <span>🤖</span> Gemini Flash
              </div>
              <div className="spec-micro-badge">
                <span>⚛️</span> React 18 Engine
              </div>
              <div className="spec-micro-badge">
                <span>🐍</span> FastAPI Core
              </div>
            </div>
          </div>

          {/* Right Pane: Authenticating & Metrics */}
          <div className="landing-right animate-fade-in">
            <div className="auth-card glass-panel gatebox-elastic-reveal">
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.75rem', gap: '0.5rem' }}>
                <TacticalLogo isCrisisActive={isCrisisActive} />
                <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif" }}>Deadline Shoot</h3>
              </div>
              <p>{isSignUp ? 'Sign up to log past sessions and schedule tasks.' : 'Sign in to access your saved commitments.'}</p>
              
              <div className="auth-tabs" style={{ display: 'flex', position: 'relative', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: '1.5rem', paddingBottom: '0.25rem' }}>
                <div 
                  onClick={() => { setIsSignUp(false); setAuthError(''); }}
                  style={{ flex: 1, textAlign: 'center', cursor: 'pointer', padding: '0.5rem 0', fontWeight: 'bold', fontSize: '0.85rem', color: !isSignUp ? 'var(--accent-base)' : 'var(--text-muted)', transition: 'color 0.3s' }}
                >
                  Sign In
                </div>
                <div 
                  onClick={() => { setIsSignUp(true); setAuthError(''); }}
                  style={{ flex: 1, textAlign: 'center', cursor: 'pointer', padding: '0.5rem 0', fontWeight: 'bold', fontSize: '0.85rem', color: isSignUp ? 'var(--accent-base)' : 'var(--text-muted)', transition: 'color 0.3s' }}
                >
                  Sign Up
                </div>
                <div 
                  style={{
                    position: 'absolute',
                    bottom: '-1px',
                    left: 0,
                    width: '50%',
                    height: '2px',
                    background: 'var(--accent-base)',
                    transform: isSignUp ? 'translateX(100%)' : 'translateX(0%)',
                    transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                />
              </div>
              
              <form onSubmit={handleAuthSubmit} className="auth-form" autoComplete="off">
                
                {authError && (
                  <div 
                    className="auth-warning-box" 
                    style={authError.startsWith('❌') ? {
                      background: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid #ef4444',
                      color: '#fca5a5',
                      padding: '1rem',
                      borderRadius: '8px',
                      marginBottom: '1rem',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      lineHeight: '1.4'
                    } : undefined}
                  >
                    {!authError.startsWith('❌') && '⚠️ '} {authError}
                  </div>
                )}
                
                <div style={{
                  opacity: isSignUp ? 1 : 0,
                  maxHeight: isSignUp ? '100px' : '0px',
                  overflow: 'hidden',
                  transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                }}>
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label htmlFor="authEmail">Email Address</label>
                    <input
                      type="email"
                      id="authEmail"
                      className="auth-input"
                      placeholder="user@example.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      required={isSignUp}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    className="auth-input"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Security Password</label>
                  <input
                    type="password"
                    id="password"
                    className="auth-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <button type="submit" className="btn-primary hover-scale" style={{ marginTop: '0.5rem' }}>
                  {isSignUp ? 'Create Account' : 'Secure Sign In'}
                </button>
              </form>

              <div className="auth-toggle-link">
                {isSignUp ? (
                  <>Already have an account? <span onClick={() => { setIsSignUp(false); setAuthError(''); }}>Sign In</span></>
                ) : (
                  <>Need a fresh session workspace? <span onClick={() => { setIsSignUp(true); setAuthError(''); }}>Sign Up</span></>
                )}
              </div>
            </div>

            {/* Metrics column stacked underneath auth card */}
            <div className="stats-grid">
              <div className="stat-box">
                <div className="stat-val">24</div>
                <div className="stat-lbl">Saved Deadlines</div>
              </div>
              <div className="stat-box">
                <div className="stat-val">100%</div>
                <div className="stat-lbl">Stabilization Rate</div>
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* Authenticated Workspace */
        <>
          {/* Operator Telemetry HUD Header */}
          {!isShieldsUp && (
            <div className="operator-telemetry-hud">
              {isCrisisActive ? "OPERATOR FLIGHT PANEL // LIVE REAL-TIME TELEMETRY" : "STATUS: SYSTEM STABILIZED"}
            </div>
          )}

          {/* Primary View Switching Nav Bar */}
          {!isShieldsUp && (
            <nav className="nav-bar">
              <button 
                className={`nav-tab ${activeView === 'dashboard' ? 'active' : ''}`}
                onClick={() => { initAudioContext(); setActiveView('dashboard'); }}
              >
                Command Center
              </button>
              <button 
                className={`nav-tab ${activeView === 'timeline' ? 'active' : ''}`}
                onClick={() => { initAudioContext(); setActiveView('timeline'); }}
              >
                Tactical Timeline
              </button>
              <button 
                className={`nav-tab ${activeView === 'schedule' ? 'active' : ''}`}
                onClick={() => { initAudioContext(); setActiveView('schedule'); }}
              >
                Interactive Schedule ({scheduledTasks.length})
              </button>
            </nav>
          )}

          {/* Main Workspace Panels */}
          <section ref={resultsRef}>

            {loading && !planData && (
              <section className="loading-wrapper glass-panel animate-fade-in" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', justifyContent: 'center' }}>
                  <div className="spinner" style={{ margin: 0 }}></div>
                  <div style={{ textAlign: 'left' }}>
                    <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.25rem', margin: 0 }}>Evaluating Commitments...</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>Prioritizing tasks, evaluating dependencies, and modeling stress load...</p>
                  </div>
                </div>
                
                {/* Tactical Analytics Loader Skeleton */}
                <CrisisAnalyticsMatrix loading={true} />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
                  <div className="shimmer-card"></div>
                  <div className="shimmer-card"></div>
                  <div className="shimmer-card"></div>
                </div>
              </section>
            )}

            {error && (
              <section className="error-wrapper glass-panel animate-fade-in">
                <h3>Analysis Failure</h3>
                <p>{error}</p>
                <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
                  Open Panic Panel & Retry
                </button>
              </section>
            )}

            {userSession && !(loading && !planData) && !error && (
              <div>
                {isShieldsUp && planData ? (
                  <div className="focus-shields-panel glass-panel animate-fade-in" style={{ padding: '2rem', borderRadius: '16px', maxWidth: '680px', margin: '2rem auto', border: '1px solid rgba(99, 102, 241, 0.25)', boxShadow: '0 8px 32px rgba(99, 102, 241, 0.15)' }}>
                    
                    {/* Header Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>🛡️</span>
                        <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: '1.1rem', fontWeight: '800', letterSpacing: '0.04em', color: '#818cf8' }}>
                          SHIELDS UP ACTIVE
                        </h3>
                      </div>
                      <div className="shields-toggle-container">
                        <label className="shields-switch">
                          <input 
                            type="checkbox" 
                            checked={isShieldsUp} 
                            onChange={(e) => setIsShieldsUp(e.target.checked)} 
                          />
                          <span className="shields-slider"></span>
                        </label>
                        <span className="shields-label">SHIELDS UP</span>
                      </div>
                    </div>

                    {focusTask.completed ? (
                      <div style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>🏆</div>
                        <h4 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--stabilized-green)', fontFamily: "'Outfit', sans-serif", marginBottom: '0.5rem' }}>
                          SYSTEM FULLY STABILIZED!
                        </h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                          All commitments for today have been resolved. Excellent work, Operator.
                        </p>
                        <button 
                          className="btn-primary" 
                          onClick={() => setIsShieldsUp(false)}
                          style={{ padding: '0.65rem 2rem' }}
                        >
                          Exit Focus Mode
                        </button>
                      </div>
                    ) : (
                      <div>
                        <span className="detail-label" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Current Priority Milestone
                        </span>
                        <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#fff', fontFamily: "'Outfit', sans-serif", marginTop: '0.25rem', marginBottom: '1.25rem', lineHeight: '1.2' }}>
                          {focusTask.taskName}
                        </h2>

                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                          <span className="badge badge-ui" style={{ background: focusTask.deadlineRisk === 'High' ? 'var(--color-ui)' : 'var(--color-uni)', padding: '0.3rem 0.75rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700' }}>
                            {focusTask.category}
                          </span>
                          <span style={{ fontSize: '0.7rem', fontWeight: '700', padding: '0.3rem 0.75rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)' }}>
                            Complexity: {focusTask.complexity}/5
                          </span>
                        </div>

                        <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '10px', background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.03)', marginBottom: '1.5rem' }}>
                          <div className="detail-label" style={{ fontSize: '0.7rem', marginBottom: '0.5rem' }}>Immediate Next Action (Micro-Step)</div>
                          <p style={{ fontSize: '1.05rem', color: '#e2e8f0', lineHeight: '1.5', margin: 0, fontWeight: '500' }}>
                            👉 {focusTask.microStep}
                          </p>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.5rem', marginTop: '2rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                            <input 
                              type="checkbox" 
                              id="shields-task-checkbox"
                              checked={false}
                              onChange={() => handleToggleCheckItem(focusTask.index)}
                              style={{ width: '24px', height: '24px', cursor: 'pointer', accentColor: 'var(--stabilized-green)' }}
                            />
                            <label htmlFor="shields-task-checkbox" style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--stabilized-green)', cursor: 'pointer' }}>
                              Mark Milestone Complete
                            </label>
                          </div>

                          {executionPlan.length > 0 && (
                            <a 
                              href={generateICSFile(executionPlan)} 
                              download="milestone-schedule.ics"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                color: '#818cf8',
                                textDecoration: 'none',
                                background: 'rgba(99, 102, 241, 0.08)',
                                border: '1px solid rgba(99, 102, 241, 0.2)',
                                padding: '0.45rem 1rem',
                                borderRadius: '6px',
                                transition: 'all 0.2s ease'
                              }}
                              className="hover-scale"
                            >
                              📅 Download Calendar (.ics)
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {/* View 1: Command Center View */}
                    {activeView === 'dashboard' && (
                      <div className="command-center-container">
                        
                        {/* Status telemetry row for Command Center */}
                        <div className="top-stats-row" style={{ marginBottom: '2rem' }}>
                          <section className={`threat-level-widget ${isCrisisActive ? 'recovery-active' : 'stabilized'}`} style={{ marginBottom: 0 }}>
                            <div className="widget-header">
                              <div className={`status-badge ${isCrisisActive ? 'danger' : 'stabilized'}`}>
                                {isCrisisActive ? (
                                  <>⚠️ STATUS: HIGH PRESSURE / RECOVERY ACTIVE</>
                                ) : (
                                  <>🛡️ STATUS: SYSTEM STABILIZED</>
                                )}
                              </div>
                              <div className="stress-value">
                                Cognitive Stress Load: {stressPercent}%
                              </div>
                            </div>
                            <div className="stress-bar-container">
                              <div 
                                className="stress-bar-fill"
                                style={{ 
                                  width: `${stressPercent}%`, 
                                  backgroundColor: getStressBarColor(stressPercent),
                                  boxShadow: `0 0 10px ${getStressBarColor(stressPercent)}`
                                }}
                              />
                            </div>
                          </section>

                          <PanicIndexGauge stressPercent={stressPercent} />
                        </div>

                        {/* Sleek, glassmorphic horizontal micro-navigation utility bar */}
                        <div className="micro-nav-bar glass-panel">
                          <button 
                            className={`micro-nav-tab ${activeCommandSubSection === 'ingestion' ? 'active' : ''}`}
                            onClick={() => { initAudioContext(); setActiveCommandSubSection('ingestion'); }}
                          >
                            [ 🛰️ INGESTION DECK ]
                          </button>
                          <button 
                            className={`micro-nav-tab ${activeCommandSubSection === 'analytics' ? 'active' : ''}`}
                            onClick={() => { initAudioContext(); setActiveCommandSubSection('analytics'); }}
                          >
                            [ 📊 ANALYTICS CORE ]
                          </button>
                          <button 
                            className={`micro-nav-tab ${activeCommandSubSection === 'mission' ? 'active' : ''}`}
                            onClick={() => { initAudioContext(); setActiveCommandSubSection('mission'); }}
                          >
                            [ 📋 MISSION CONTROL ]
                          </button>
                        </div>

                        <div className="command-sub-section-content">
                          {/* Sub-section 1: Ingestion Deck */}
                          {activeCommandSubSection === 'ingestion' && (
                            <div className="command-sub-section animate-sub-slide">
                              {(executionPlan.length === 0) && (
                                <div className="onboarding-guide-container" style={{ marginBottom: '1.5rem' }}>
                                  <div className="quickstart-tips glass-panel floating-card">
                                    <h3>⚡ Welcome to your Deadline Shoot Dashboard, {userSession?.username || 'Operator'}!</h3>
                                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', fontSize: '0.95rem' }}>
                                      Follow these guidelines to map your commitments accurately:
                                    </p>
                                    <ul className="tips-list">
                                      <li>Mention specific times (e.g. <strong>"Tomorrow morning 9:00 AM"</strong> or <strong>"Friday at 5:00 PM"</strong>) to automatically schedule tasks.</li>
                                      <li>Specify implicit deadlines (e.g. <strong>"Project is due Wednesday, but I need advisor review first"</strong>) so dependencies are parsed.</li>
                                      <li>Toggle the <strong>proactive tone presets</strong> (Formal, Casual, Corporate) to instantly draft reschedules.</li>
                                    </ul>

                                    {/* Premium Guidance Matrix */}
                                    <div style={{
                                      display: 'grid',
                                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                                      gap: '1.5rem',
                                      borderTop: '1px solid rgba(255,255,255,0.08)',
                                      paddingTop: '1.5rem',
                                      marginTop: '1.5rem'
                                    }}>
                                      {/* Stress Analytics Column */}
                                      <div style={{
                                        background: 'rgba(255,255,255,0.015)',
                                        border: '1px solid rgba(255,255,255,0.03)',
                                        padding: '1.25rem',
                                        borderRadius: '8px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '0.75rem'
                                      }}>
                                        <h4 style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '0.4rem',
                                          color: 'var(--color-inu, #818cf8)',
                                          margin: 0,
                                          fontFamily: "'Outfit', sans-serif",
                                          fontSize: '0.85rem',
                                          fontWeight: '800',
                                          letterSpacing: '0.05em'
                                        }}>
                                          📊 STRESS ANALYTICS MATRIX
                                        </h4>
                                        <ul style={{
                                          listStyle: 'none',
                                          padding: 0,
                                          margin: 0,
                                          display: 'flex',
                                          flexDirection: 'column',
                                          gap: '0.75rem',
                                          fontSize: '0.75rem',
                                          lineHeight: '1.5'
                                        }}>
                                          <li>
                                             <code className="stress-matrix-label">"Burn-Down Velocity"</code>
                                             <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>Displays a real-time wave predicting your cognitive strain arc over the next 12 hours. It spikes to crimson on high threat levels and flattens into green as tasks clear.</span>
                                           </li>
                                           <li>
                                             <code className="stress-matrix-label">"Cognitive Distribution"</code>
                                             <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>An interactive donut map breaking down tasks into your 4 Eisenhower Matrix quadrants (Urgent/Focus/Delegate/Trim).</span>
                                           </li>
                                           <li>
                                             <code className="stress-matrix-label">"Cognitive Runway"</code>
                                             <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>A predictive alert flag warning you exactly when structural burnout will spike during overlapping project deadlines.</span>
                                           </li>
                                        </ul>
                                      </div>

                                      {/* Crisis Alarm Column */}
                                      <div style={{
                                        background: 'rgba(255,255,255,0.015)',
                                        border: '1px solid rgba(255,255,255,0.03)',
                                        padding: '1.25rem',
                                        borderRadius: '8px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '0.75rem'
                                      }}>
                                        <h4 style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '0.4rem',
                                          color: 'var(--color-ui, #ef4444)',
                                          margin: 0,
                                          fontFamily: "'Outfit', sans-serif",
                                          fontSize: '0.85rem',
                                          fontWeight: '800',
                                          letterSpacing: '0.05em'
                                        }}>
                                          🔊 CRISIS ALARM (THE BEEP)
                                        </h4>
                                        <div style={{
                                          display: 'flex',
                                          flexDirection: 'column',
                                          gap: '0.75rem',
                                          fontSize: '0.75rem',
                                          lineHeight: '1.5'
                                        }}>
                                          <div>
                                            <strong style={{ color: '#fff', display: 'block', marginBottom: '0.15rem' }}>Why it is playing:</strong>
                                            <span style={{ color: 'var(--text-muted)' }}>The low-frequency 55Hz mechanical warning drone fires automatically when any 'High' or 'Critical' deadlines are actively threatening your bandwidth.</span>
                                          </div>
                                          <div>
                                            <strong style={{ color: '#fff', display: 'block', marginBottom: '0.15rem' }}>How to terminate the alert:</strong>
                                            <span style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                                              The warning drone will completely shut down, trigger your major-chord victory chime, and launch the emerald confetti explosion through either of two actions:
                                              <div style={{ marginTop: '0.35rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', paddingLeft: '0.5rem', fontFamily: 'monospace' }}>
                                                <div>1. Safely dragging, dropping, or assigning a valid target execution time slot to all high-risk items inside the 7-Day Interactive Weekly Scheduler grid.</div>
                                                <div>2. Directly ticking off and checking the checkboxes to complete all high-risk tasks inside the Today's Rescue Checklist frame.</div>
                                              </div>
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                              <div className="quick-ingest-card glass-panel">
                                <h3 className="section-title">⚙️ Quick Re-Ingress Terminal</h3>
                                <ChaosTerminal
                                  text={text}
                                  setText={setText}
                                  loading={loading}
                                  micState={micState}
                                  toggleListening={toggleListening}
                                  interimTranscript={interimTranscript}
                                  onLoadSample={handleLoadSampleInModal}
                                  onSubmit={executeTriageAnalysis}
                                  onStartInteraction={initAudioContext}
                                />
                              </div>

                              {historyLogs.length > 0 && (
                                <section className="history-section glass-panel" style={{ marginTop: '1.5rem' }}>
                                  <div className="history-header">
                                    <h3 className="section-title" style={{ marginBottom: 0 }}>Analysis Log History</h3>
                                  </div>
                                  <div className="history-list">
                                    {historyLogs.map((log) => (
                                      <div 
                                        key={log.id} 
                                        className="history-item" 
                                        onClick={() => handleLoadHistory(log)}
                                      >
                                        <div className="history-item-left">
                                          <span className="history-title">{log.title}</span>
                                          <span className="history-date">{log.timestamp}</span>
                                        </div>
                                        <button 
                                          className="btn-delete-log" 
                                          onClick={(e) => handleDeleteHistory(log.id, e)}
                                          title="Delete Saved Session"
                                        >
                                          🗑️
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </section>
                              )}
                            </div>
                          )}

                          {/* Sub-section 2: Analytics Core */}
                          {activeCommandSubSection === 'analytics' && (
                            <div className="command-sub-section animate-sub-slide">
                              <CrisisAnalyticsMatrix
                                tasks={executionPlan}
                                isCrisisActive={isCrisisActive}
                                loading={loading}
                                checkedItems={checkedItems}
                                metricsForecast={planData?.metrics_forecast}
                              />

                              {planData?.metrics_forecast?.is_overloaded && (
                                <div className="renegotiation-card glass-panel" style={{ marginTop: '1.5rem' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                                    <span style={{ fontSize: '1.25rem' }}>🚨</span>
                                    <h3 className="section-title" style={{ margin: 0, color: 'var(--color-ui)' }}>
                                      Triage Overload Counter-Proposals
                                    </h3>
                                  </div>
                                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: '1.4' }}>
                                    The system has detected dangerous scheduling overload. We have drafted polite extension/renegotiation request emails based on verified bottlenecks.
                                  </p>

                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {planData?.metrics_forecast?.counter_proposals?.map((proposal, idx) => {
                                      const isCopied = copiedProposalIndex === idx;
                                      return (
                                        <div key={idx} className="proposal-item" style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', position: 'relative' }}>
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <div>
                                              <strong style={{ fontSize: '0.85rem', color: '#fff' }}>Option {idx + 1}:</strong>
                                              <span style={{ fontSize: '0.85rem', color: 'var(--color-inu)', marginLeft: '0.4rem', fontWeight: '600' }}>
                                                {proposal.stakeholder}
                                              </span>
                                            </div>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                              {proposal.proposed_extension}
                                            </span>
                                          </div>
                                          <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: '1.4', margin: 0, paddingRight: '2.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '4px' }}>
                                            {proposal.email_draft}
                                          </p>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              navigator.clipboard.writeText(proposal.email_draft);
                                              setCopiedProposalIndex(idx);
                                              setTimeout(() => setCopiedProposalIndex(null), 2000);
                                            }}
                                            style={{
                                              position: 'absolute',
                                              bottom: '12px',
                                              right: '12px',
                                              background: 'rgba(99, 102, 241, 0.15)',
                                              color: '#a5b4fc',
                                              border: '1px solid rgba(99, 102, 241, 0.3)',
                                              fontSize: '0.7rem',
                                              padding: '0.25rem 0.65rem',
                                              borderRadius: '4px',
                                              cursor: 'pointer',
                                              transition: 'all 0.2s ease',
                                            }}
                                          >
                                            {isCopied ? '✓' : '📋'}
                                          </button>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Sub-section 3: Mission Control */}
                          {activeCommandSubSection === 'mission' && (
                            <div className="command-sub-section animate-sub-slide">
                              {(executionPlan.length === 0) ? (
                                <div className="onboarding-dashboard-mockup">
                                  <div className="onboarding-card-outline">
                                    <h4>Today's Rescue Checklist</h4>
                                    <p>Priority steps to reduce scheduling pressure will load in this column.</p>
                                  </div>
                                  <div className="onboarding-card-outline">
                                    <h4>Proactive Extensions Drawer</h4>
                                    <p>Draft email templates matching your requested tone will load here.</p>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <MissionPanel 
                                    todayMission={executionPlan.map(t => t.task_name)}
                                    checkedItems={checkedItems}
                                    onToggleItem={handleToggleCheckItem}
                                    isShieldsUp={isShieldsUp}
                                    setIsShieldsUp={setIsShieldsUp}
                                  />

                                  <div style={{ marginTop: '1.5rem' }}>
                                    <CommunicationBox actionText={planData?.proactive_action || "Consolidate active queues and enforce focus shielding."} />
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* View 2: Tactical Timeline (2x2 Kanban Grid) */}
                    {activeView === 'timeline' && (
                      <div className="kanban-grid">
                        {/* Quadrant 1: Urgent & Important */}
                        <div className="kanban-column glass-panel kanban-ui">
                          <div className="kanban-column-header">
                            <span className="kanban-glow-indicator"></span>
                            <h3>Urgent & Important</h3>
                          </div>
                          <div className="kanban-column-tasks">
                            {quadrants.urgentImportant.length > 0 ? (
                              quadrants.urgentImportant.map((task, idx) => (
                                <div key={idx} className="staggered-cascade" style={{ animationDelay: `${idx * 0.08}s` }}>
                                  <TaskCard task={task} onAddToSchedule={handleAddToSchedule} />
                                </div>
                              ))
                            ) : (
                              <div className="kanban-empty">No urgent and important commitments.</div>
                            )}
                          </div>
                        </div>

                        {/* Quadrant 2: Important but Not Urgent */}
                        <div className="kanban-column glass-panel kanban-inu">
                          <div className="kanban-column-header">
                            <span className="kanban-glow-indicator"></span>
                            <h3>Important but Not Urgent</h3>
                          </div>
                          <div className="kanban-column-tasks">
                            {quadrants.importantNotUrgent.length > 0 ? (
                              quadrants.importantNotUrgent.map((task, idx) => (
                                <div key={idx} className="staggered-cascade" style={{ animationDelay: `${idx * 0.08}s` }}>
                                  <TaskCard task={task} onAddToSchedule={handleAddToSchedule} />
                                </div>
                              ))
                            ) : (
                              <div className="kanban-empty">No important non-urgent commitments.</div>
                            )}
                          </div>
                        </div>

                        {/* Quadrant 3: Urgent but Not Important */}
                        <div className="kanban-column glass-panel kanban-uni">
                          <div className="kanban-column-header">
                            <span className="kanban-glow-indicator"></span>
                            <h3>Urgent but Not Important</h3>
                          </div>
                          <div className="kanban-column-tasks">
                            {quadrants.urgentNotImportant.length > 0 ? (
                              quadrants.urgentNotImportant.map((task, idx) => (
                                <div key={idx} className="staggered-cascade" style={{ animationDelay: `${idx * 0.08}s` }}>
                                  <TaskCard task={task} onAddToSchedule={handleAddToSchedule} />
                                </div>
                              ))
                            ) : (
                              <div className="kanban-empty">No urgent non-important commitments.</div>
                            )}
                          </div>
                        </div>

                        {/* Quadrant 4: Neither */}
                        <div className="kanban-column glass-panel kanban-neither">
                          <div className="kanban-column-header">
                            <span className="kanban-glow-indicator"></span>
                            <h3>Neither</h3>
                          </div>
                          <div className="kanban-column-tasks">
                            {quadrants.neither.length > 0 ? (
                              quadrants.neither.map((task, idx) => (
                                <div key={idx} className="staggered-cascade" style={{ animationDelay: `${idx * 0.08}s` }}>
                                  <TaskCard task={task} onAddToSchedule={handleAddToSchedule} />
                                </div>
                              ))
                            ) : (
                              <div className="kanban-empty">No low-priority tasks.</div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* View 3: Interactive Schedule */}
                    {activeView === 'schedule' && (
                      <div className="scheduler-view glass-panel" style={{ padding: '1.5rem', borderRadius: '14px' }}>
                        <div className="scheduler-header-row" style={{ marginBottom: '1.5rem' }}>
                          <h3 className="section-title" style={{ marginBottom: 0 }}>Interactive Weekly Scheduler</h3>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                            Arrange and track your scheduled execution blocks.
                          </p>
                        </div>

                        {/* 7-Day Scheduler Grid */}
                        <div className="scheduler-seven-column-grid">
                          {DAYS_OF_WEEK.map((dayName, dayIdx) => {
                            const tasksForDay = scheduledTasks.filter(
                              task => getTaskDayIndex(task) === dayIdx
                            );
                            
                            const jsDay = new Date().getDay();
                            const isToday = dayIdx === jsDay;

                            return (
                              <div 
                                key={dayIdx} 
                                className={`schedule-day-column glass-panel ${isToday ? 'active-today' : ''} ${isCrisisActive ? 'grid-glow' : ''} ${flashingDayIndex === dayIdx ? 'column-flash-alert' : ''}`}
                                onDragOver={handleDragOver}
                                onDragEnter={() => setDragOverDayIndex(dayIdx)}
                                onDragLeave={() => setDragOverDayIndex(null)}
                                onDrop={(e) => {
                                  setDragOverDayIndex(null);
                                  handleDropOnDay(e, dayIdx);
                                }}
                                style={dragOverDayIndex === dayIdx ? {
                                  borderColor: 'var(--accent-base)',
                                  boxShadow: '0 0 15px var(--border-glow)',
                                  background: 'rgba(16, 185, 129, 0.08)',
                                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                                  minHeight: '120px'
                                } : {
                                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                                  minHeight: '120px'
                                }}
                              >
                                <div className="schedule-day-header" style={{ paddingBottom: '0.35rem' }}>{dayName}</div>
                                <div className="schedule-cards-list">
                                  {tasksForDay.length > 0 ? (
                                    tasksForDay.map((task, idx) => (
                                      <div 
                                        key={idx} 
                                        className="scheduled-card-item"
                                        draggable
                                        onDragStart={(e) => {
                                          e.dataTransfer.setData('application/json', JSON.stringify(task));
                                          e.dataTransfer.effectAllowed = 'move';
                                        }}
                                        style={{ cursor: 'grab', willChange: 'transform, opacity' }}
                                      >
                                        <button 
                                          className="btn-remove-schedule"
                                          onClick={() => handleRemoveFromSchedule(task.task_name, task.suggested_time_block)}
                                          title="Unschedule task"
                                        >
                                          ✕
                                        </button>
                                        <div className="scheduled-card-title">{task.task_name}</div>
                                        <div className="scheduled-card-time">⏰ {task.suggested_time_block}</div>
                                        <div className="scheduled-card-action">⚡ {task.micro_step}</div>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="scheduler-empty-column" style={{ minHeight: '40px' }}>No Tasks Scheduled</div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </section>

          {/* Floating Action Panic Button with pulsing ring (active only when no plan has been loaded) */}
          <button 
            className={`fab-btn ${!planData ? 'pulse-ring-active' : ''}`}
            onClick={() => { initAudioContext(); setIsModalOpen(true); }}
            aria-label="Open Chaos Ingestion Panel"
          >
            <span>🚨</span> Ingest Chaos
          </button>

          {/* Crisis Input Modal Overlay */}
          {isModalOpen && (
            <div className="modal-overlay">
              <div className="modal-content glass-panel" style={{ maxWidth: '580px', width: '90%' }}>
                <button 
                  className="modal-close-btn"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close modal"
                >
                  ✕
                </button>
                <h2>Ingest Chaos</h2>
                <p style={{ marginBottom: '1.5rem' }}>Input your unstructured tasks, reminders, schedules, or upload a whiteboard photo or file.</p>
                
                <ChaosTerminal
                  text={text}
                  setText={setText}
                  loading={loading}
                  micState={micState}
                  toggleListening={toggleListening}
                  interimTranscript={interimTranscript}
                  onLoadSample={handleLoadSampleInModal}
                  onSubmit={executeTriageAnalysis}
                  onStartInteraction={initAudioContext}
                />
              </div>
            </div>
          )}
        </>
      )}

      {/* Footer Notes - Zone 8 with sticky "Ghost Protocol" Wiper */}
      <footer className="app-footer" style={{ paddingBottom: '4rem' }}>
        <p>© 2026 Deadline Shoot. All system resources fully operational.</p>
        <p>Current System Integrity: Stable | Core Version: 2.0.0-HackathonUltraPremium</p>
        
        {/* 6. Ghost Protocol One-Click privacy wiper trigger */}
        {userSession && (
          <div style={{ marginTop: '1.25rem' }}>
            <button
              onClick={handleGhostProtocol}
              className="btn-secondary hover-scale"
              style={{
                borderColor: 'var(--color-ui)',
                color: 'var(--color-ui)',
                fontWeight: 'bold',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                fontSize: '0.75rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'rgba(239, 68, 68, 0.05)',
                padding: '0.45rem 1rem',
                borderRadius: '6px'
              }}
              title="Activate Ghost Protocol Wiping Routines"
            >
              <span>🦾</span> GHOST PROTOCOL SCRUB
            </button>
          </div>
        )}
      </footer>

    </div>
  )
}
