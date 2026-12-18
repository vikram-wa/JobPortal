import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Globe,
  UserCheck,
  ChevronDown,
  Search,
  MapPin,
  Briefcase,
  Users,
  Building2,
  ShieldCheck,
  Target,
  Compass,
  Award,
  Truck,
  Zap,
  FileSpreadsheet,
  Factory,
  Laptop,
  HeartPulse,
  CheckCircle2,
  X,
  Phone,
  Mail,
  ArrowUp,
  Send,
  User,
  UserPlus,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  Home,
  LayoutDashboard,
  TrendingUp,
  Menu,
  ArrowRight,
  Sparkles,
  PlusCircle,
  HelpCircle,
  Cog,
  Gauge
} from 'lucide-react';
import './App.css';
import './styles/careersetu-theme.css';
import aboutHiringImg from './assets/about-indian-hiring.jpg';
import heroBgImg from './assets/hero-indian-workers-bg.jpg';
import heroConstructionImg from './assets/hero-slide-construction.jpg';
import heroSeamlessImg from './assets/hero-slide-seamless.jpg';
import bentoEngineerImg from './assets/bento-engineer.jpg';
import bentoTailorImg from './assets/bento-tailor.jpg';
import bentoRiderImg from './assets/bento-rider.jpg';
import { LANGUAGES, TRANSLATIONS } from './translations';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { translateJob } from './data/jobTranslations';
import BrandLogo from './components/BrandLogo';
import JobCard from './components/JobCard';
import DashboardSection from './components/DashboardSection';
import JobSeekerDashboard from './components/JobSeekerDashboard';
import JobPosterDashboard from './components/JobPosterDashboard';
import ErrorBoundary from './components/ErrorBoundary';
import { getUserDisplayName } from './components/userDisplay';
import { getCompanyDomainCategory } from './data/verifiedCompanies';
import {
  HeroFloatingGraphics,
  SectionWaveDivider,
  MaharashtraHubsMapGraphic
} from './components/GraphicsDecor';
import {
  fetchCompanies,
  subscribeToCompanies,
  addCompanyRecord,
  updateCompanyVerification,
  removeCompanyRecord,
  deduplicateCompanies,
  fetchJobApplications,
  subscribeToJobApplications,
  saveJobApplication,
  updateJobApplicationStatusInDb,
  deleteJobApplicationFromDb,
  fetchJobs,
  subscribeToJobs,
  saveJobToDb,
  updateJobInDb,
  deleteJobFromDb,
  fetchWorkerProfiles,
  subscribeToWorkerProfiles,
  saveWorkerProfileToDb,
  fetchEmployerSummaries,
  subscribeToEmployerSummaries,
  saveEmployerSummaryToDb,
  saveUserAccountToDb,
  registerFirebaseAuthUser,
  signInFirebaseAuthUser,
  signOutFirebaseAuth
} from './firebase';

// ============================================================================
// 2. INITIAL CATEGORIES & LIVE JOB DATA
// ============================================================================
const CATEGORIES = [
  { id: 'it', name: 'IT & Software', icon: Laptop, colorClass: 'cat-bg-emerald-dark' },
  { id: 'mech', name: 'Mechanical Engineering', icon: Cog, colorClass: 'cat-bg-indigo' },
  { id: 'tech', name: 'Technical & Electrical', icon: Zap, colorClass: 'cat-bg-amber' },
  { id: 'instru', name: 'Instrumentation & Control', icon: Gauge, colorClass: 'cat-bg-cyan' },
  { id: 'factory', name: 'Manufacturing & Plant', icon: Factory, colorClass: 'cat-bg-teal' },
  { id: 'transport', name: 'Transport & Logistics', icon: Truck, colorClass: 'cat-bg-emerald' },
  { id: 'office', name: 'Office & Admin Staff', icon: FileSpreadsheet, colorClass: 'cat-bg-rose' },
  { id: 'healthcare', name: 'Healthcare & Hospital', icon: HeartPulse, colorClass: 'cat-bg-pink' }
];

const CATEGORY_JOB_SEEDS = {
  it: [
    ['IT Helpdesk & ERP Support Associate', 'Infosys Limited', 'Hinjewadi, Pune', '₹28,000 - ₹36,000 / mo', 'Hybrid', 'Just now'],
    ['Junior React & Web Developer', 'Persistent Systems Limited', 'Senapati Bapat Rd, Pune', '₹30,000 - ₹40,000 / mo', 'Hybrid', '4 hours ago']
  ],
  mech: [
    ['Mechanical Maintenance Engineer', 'Kirloskar Pneumatic Co. Ltd', 'Hadapsar, Pune', '₹28,000 - ₹36,000 / mo', 'Full-Time', '2 hours ago'],
    ['CAD / SolidWorks Design Engineer', 'Bharat Forge Limited', 'Mundhwa, Pune', '₹30,000 - ₹40,000 / mo', 'Full-Time', '5 hours ago']
  ],
  tech: [
    ['HT/LT Panel & Switchgear Technician', 'Schneider Electric India', 'Ambad MIDC, Nashik', '₹24,000 - ₹31,000 / mo', 'Full-Time', '3 hours ago']
  ],
  instru: [
    ['Instrumentation & DCS Engineer', 'Emerson Automation Solutions', 'Hinjewadi, Pune', '₹32,000 - ₹44,000 / mo', 'Full-Time', '1 hour ago']
  ],
  factory: [
    ['CNC Machine & Production Operator', 'Precision Auto Components', 'Chakan MIDC, Pune', '₹21,000 - ₹29,000 / mo', 'Full-Time', '1 day ago']
  ],
  transport: [
    ['Logistics & Fleet Coordinator', 'VRL Logistics Limited', 'Pune, Maharashtra', '₹25,000 - ₹32,000 / mo', 'Full-Time', '4 hours ago']
  ],
  office: [
    ['Office Operations & Accounts Executive', 'Thermax Limited', 'Chinchwad, Pune', '₹20,000 - ₹26,000 / mo', 'Day Shift', '5 hours ago']
  ],
  healthcare: [
    ['Staff Nurse (ICU & Ward)', 'Sahyadri Multi-Specialty Hospital', 'Pune, Maharashtra', '₹24,000 - ₹32,000 / mo', 'Rotational Shift', '2 hours ago']
  ]
};

const INITIAL_JOBS = Object.entries(CATEGORY_JOB_SEEDS).flatMap(([category, entries], catIdx) =>
  entries.map(([title, company, location, salary, type, posted], idx) => ({
    id: (catIdx + 1) * 100 + idx + 1,
    title,
    company,
    location,
    salary,
    type,
    category,
    posted,
    verified: true
  }))
);

const HERO_SLIDES = [
  { src: heroConstructionImg, alt: 'Indian construction site worker' },
  { src: heroBgImg, alt: 'Indian technicians and professionals' },
  { src: heroSeamlessImg, alt: 'Indian skilled workforce and corporate team' },
  { src: aboutHiringImg, alt: 'Indian corporate and hiring team' }
];

const JOB_CARD_WATERMARKS = [
  Laptop,
  LayoutDashboard,
  ShieldCheck,
  Globe,
  TrendingUp,
  Target,
  Compass,
  FileSpreadsheet,
  Search,
  Building2,
  Briefcase
];

const isAdminDirectRoute = () => {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const normalizedPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    return (
      normalizedPath === '/admin' ||
      normalizedPath.startsWith('/admin/') ||
      urlParams.get('panel') === 'admin' ||
      window.location.hash === '#admin'
    );
  } catch {
    return false;
  }
};

const resetAdminUrlToRoot = () => {
  try {
    if (isAdminDirectRoute()) {
      window.history.replaceState(null, '', '/');
    }
  } catch {
    // ignore URL errors
  }
};

const REGISTERED_STORAGE_KEYS = {
  worker: 'careersetu-registered-workers',
  employer: 'careersetu-registered-employers',
  admin: 'careersetu-registered-admins'
};

const readRegisteredAccounts = (role) => {
  try {
    const key = REGISTERED_STORAGE_KEYS[role];
    if (!key) return [];
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeRegisteredAccounts = (role, accounts) => {
  try {
    const key = REGISTERED_STORAGE_KEYS[role];
    if (!key) return;
    window.localStorage.setItem(key, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
};

const AnimatedStatCounter = ({ value, triggerKey }) => {
  const raw = String(value || '');
  const match = raw.match(/^([^\d]*)([\d,]+)(.*)$/);
  const prefix = match ? match[1] : '';
  const targetNum = match ? parseInt(match[2].replace(/,/g, ''), 10) : null;
  const suffix = match ? match[3] : '';

  const [displayNum, setDisplayNum] = useState(0);
  const elRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    hasAnimatedRef.current = false;
    setDisplayNum(0);
  }, [raw, triggerKey]);

  useEffect(() => {
    if (targetNum === null || Number.isNaN(targetNum)) return undefined;
    if (targetNum === 0) {
      setDisplayNum(0);
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayNum(targetNum);
      return undefined;
    }

    let rafId = null;
    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const duration = 1400;
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayNum(Math.round(eased * targetNum));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === 'undefined' || !elRef.current) {
      startAnimation();
      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(elRef.current);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [targetNum, triggerKey]);

  if (targetNum === null || Number.isNaN(targetNum)) {
    return <span ref={elRef}>{raw}</span>;
  }

  return (
    <span ref={elRef}>
      {prefix}
      {displayNum.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

const readStoredRoleSession = (storageKey, expectedRole) => {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (parsed && parsed.name && parsed.role === expectedRole && parsed.token) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const getInitialPanelParam = () => {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('panel') || window.location.hash.replace('#', '');
  } catch {
    return '';
  }
};

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

const MOTION_EASE = [0.22, 1, 0.36, 1];

const heroStaggerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.06 }
  }
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 28, scale: 0.98, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.65, ease: MOTION_EASE }
  }
};

const gridStaggerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const cardRevealVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: MOTION_EASE }
  }
};

function AppContent() {
  const { scrollYProgress, scrollY } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001
  });
  const heroParallaxY = useTransform(scrollY, [0, 600], [0, 72]);
  const [isNavScrolled, setIsNavScrolled] = useState(false);

  useEffect(() => {
    const unsubscribe = scrollY.on('change', (latest) => {
      setIsNavScrolled(latest > 16);
    });
    return () => unsubscribe();
  }, [scrollY]);

  const [isPreloaderVisible, setIsPreloaderVisible] = useState(true);
  const [isPreloaderExiting, setIsPreloaderExiting] = useState(false);
  const { lang, setLang, activeLanguage, t, ui } = useLanguage();

  const [openDropdown, setOpenDropdown] = useState(null);
  const [authModal, setAuthModal] = useState(() => {
    if (isAdminDirectRoute() && !readStoredRoleSession('careersetu-admin-user', 'admin')) {
      return { open: true, role: 'admin' };
    }
    const panelParam = getInitialPanelParam();
    if (panelParam === 'worker' && !readStoredRoleSession('careersetu-worker-user', 'worker')) {
      return { open: true, role: 'worker' };
    }
    if (panelParam === 'employer' && !readStoredRoleSession('careersetu-employer-user', 'employer')) {
      return { open: true, role: 'employer' };
    }
    return { open: false, role: 'worker' };
  });
  const [authMode, setAuthMode] = useState(() => {
    if (isAdminDirectRoute() && !readStoredRoleSession('careersetu-admin-user', 'admin')) {
      return 'login';
    }
    const panelParam = getInitialPanelParam();
    if (
      (panelParam === 'worker' && !readStoredRoleSession('careersetu-worker-user', 'worker')) ||
      (panelParam === 'employer' && !readStoredRoleSession('careersetu-employer-user', 'employer'))
    ) {
      return 'register';
    }
    return 'login';
  });
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [workerUser, setWorkerUser] = useState(() =>
    readStoredRoleSession('careersetu-worker-user', 'worker')
  );

  const [employerUser, setEmployerUser] = useState(() =>
    readStoredRoleSession('careersetu-employer-user', 'employer')
  );

  const [adminUser, setAdminUser] = useState(() =>
    readStoredRoleSession('careersetu-admin-user', 'admin')
  );

  const [authForms, setAuthForms] = useState({
    worker: { name: '', phone: '', company: '', emailOrMobile: '', password: '' },
    employer: { name: '', phone: '', company: '', emailOrMobile: '', password: '' },
    admin: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
  });
  const activeAuthRole =
    authModal.role === 'employer' ? 'employer' : authModal.role === 'admin' ? 'admin' : 'worker';
  const authForm = authForms[activeAuthRole];
  const setAuthForm = (updater) => {
    setAuthForms((prev) => {
      const current = prev[activeAuthRole];
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [activeAuthRole]: next };
    });
  };

  const [jobs, setJobs] = useState(() => {
    try {
      const savedJobs = window.localStorage.getItem('careersetu-jobs-v2');
      if (savedJobs) {
        const parsed = JSON.parse(savedJobs);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_JOBS;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [activePageSection, setActivePageSection] = useState('home');
  const [showAllJobsPage, setShowAllJobsPage] = useState(() => {
    try {
      return window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/jobs';
    } catch {
      return false;
    }
  });
  const [selectedCategory, setSelectedCategory] = useState(() => {
    try {
      return window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/jobs' ? 'all' : null;
    } catch {
      return null;
    }
  });
  const [jobApplications, setJobApplications] = useState(() => {
    try {
      const saved = window.localStorage.getItem('careersetu-job-applications');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [
      {
        id: 'app_seed_1',
        workerName: 'Vikas',
        workerContact: '+91 98220 45120',
        jobId: INITIAL_JOBS[0]?.id || 1,
        jobTitle: 'CNC Machine Operator',
        company: 'Shiv Traders',
        location: 'Pune, Maharashtra',
        salary: '₹18,000 - ₹25,000 / mo',
        status: 'Applied',
        appliedAt: 'Today, 10:30 AM'
      }
    ];
  });

  const [savedJobIds, setSavedJobIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem('careersetu-saved-jobs');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [workerProfiles, setWorkerProfiles] = useState(() => {
    const profiles = {};
    try {
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('careersetu-worker-profile:')) {
          const userKey = key.slice('careersetu-worker-profile:'.length);
          const parsed = JSON.parse(window.localStorage.getItem(key) || 'null');
          if (parsed && typeof parsed === 'object') {
            profiles[userKey] = parsed;
          }
        }
      }
    } catch {
      // ignore storage errors
    }
    return profiles;
  });
  const [employerSummariesMap, setEmployerSummariesMap] = useState(() => {
    try {
      const saved = window.localStorage.getItem('careersetu-employer-summaries');
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const appliedJobIds = useMemo(() => {
    if (!workerUser) return [];
    const userContact = (workerUser.emailOrMobile || '').trim().toLowerCase();
    const userName = (workerUser.name || '').trim().toLowerCase();
    return jobApplications
      .filter((app) => {
        const appContact = (app.workerContact || '').trim().toLowerCase();
        const appName = (app.workerName || '').trim().toLowerCase();
        return userContact ? appContact === userContact : appName === userName;
      })
      .map((app) => app.jobId);
  }, [jobApplications, workerUser]);
  const [pendingApplyRedirect, setPendingApplyRedirect] = useState(false);
  const [pendingApplyJob, setPendingApplyJob] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [applyForm, setApplyForm] = useState({
    name: '',
    experience: '',
    previousWork: '',
    contact: '',
    address: '',
    resume: ''
  });

  const [companies, setCompanies] = useState([]);
  const [isDashboardUnlocked, setIsDashboardUnlocked] = useState(() =>
    Boolean(readStoredRoleSession('careersetu-admin-user', 'admin'))
  );
  const [showAdminDashboard, setShowAdminDashboard] = useState(
    () => isAdminDirectRoute() && Boolean(readStoredRoleSession('careersetu-admin-user', 'admin'))
  );
  const [activeRolePanel, setActiveRolePanel] = useState(() => {
    try {
      if (isAdminDirectRoute()) return null;
      const panelParam = getInitialPanelParam();
      if (panelParam === 'employer' && readStoredRoleSession('careersetu-employer-user', 'employer')) {
        return 'employer';
      }
      if (panelParam === 'worker' && readStoredRoleSession('careersetu-worker-user', 'worker')) {
        return 'worker';
      }
      return null;
    } catch {
      return null;
    }
  });
  const [employerOpenPostForm, setEmployerOpenPostForm] = useState(false);

  useEffect(() => {
    const handleAdminRouteChange = () => {
      if (!isAdminDirectRoute()) return;
      const existingAdmin = readStoredRoleSession('careersetu-admin-user', 'admin');
      if (existingAdmin) {
        setIsDashboardUnlocked(true);
        setShowAdminDashboard(true);
      } else {
        setAuthMode('login');
        setAuthModal({ open: true, role: 'admin' });
      }
    };
    window.addEventListener('popstate', handleAdminRouteChange);
    window.addEventListener('hashchange', handleAdminRouteChange);

    const handleJobsPopState = () => {
      try {
        const isJobsPath = window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/jobs';
        if (isJobsPath) {
          setShowAllJobsPage(true);
          setSelectedCategory((prev) => prev || 'all');
        } else {
          setShowAllJobsPage(false);
          setSelectedCategory((prev) => (prev === 'all' ? null : prev));
        }
      } catch {
        // ignore URL errors
      }
    };
    window.addEventListener('popstate', handleJobsPopState);

    return () => {
      window.removeEventListener('popstate', handleAdminRouteChange);
      window.removeEventListener('hashchange', handleAdminRouteChange);
      window.removeEventListener('popstate', handleJobsPopState);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('careersetu-jobs-v2', JSON.stringify(jobs));
    } catch {
      // ignore storage errors
    }
  }, [jobs]);

  const [toast, setToast] = useState(null);
  const [infoModal, setInfoModal] = useState(null);
  const isAnyModalOpen = Boolean(authModal.open || applyModalJob || infoModal);

  useEffect(() => {
    if (typeof document === 'undefined' || !isAnyModalOpen) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isAnyModalOpen]);
  const [aboutVisible, setAboutVisible] = useState(false);
  const [heroMode, setHeroMode] = useState('video');
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', phone: '', message: '' });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [howItWorksRole, setHowItWorksRole] = useState('worker');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const aboutRef = useRef(null);
  const heroVideoRef = useRef(null);

  useEffect(() => {
    let exitTimer;
    const hideTimer = window.setTimeout(() => {
      setIsPreloaderExiting(true);
      exitTimer = window.setTimeout(() => setIsPreloaderVisible(false), 350);
    }, 1700);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(exitTimer);
    };
  }, []);

  const showNotification = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  useEffect(() => {
    let active = true;
    fetchCompanies()
      .then((list) => {
        if (active) {
          setCompanies(deduplicateCompanies(list));
        }
      })
      .catch(() => {});

    const unsubscribe = subscribeToCompanies((updatedList) => {
      if (active) {
        setCompanies(deduplicateCompanies(updatedList));
      }
    });

    fetchJobApplications()
      .then((apps) => {
        if (active && Array.isArray(apps) && apps.length > 0) {
          setJobApplications(apps);
        }
      })
      .catch(() => {});

    const unsubscribeApps = subscribeToJobApplications((updatedApps) => {
      if (active && Array.isArray(updatedApps)) {
        setJobApplications(updatedApps);
      }
    });

    fetchJobs(INITIAL_JOBS)
      .then((list) => {
        if (active && Array.isArray(list) && list.length > 0) {
          setJobs(list);
        }
      })
      .catch(() => {});

    const unsubscribeJobs = subscribeToJobs((remoteJobs) => {
      if (active && Array.isArray(remoteJobs)) {
        setJobs((prev) => {
          const byId = new Map();
          for (const j of [...prev, ...remoteJobs]) {
            if (j && j.id !== undefined) byId.set(String(j.id), j);
          }
          return Array.from(byId.values());
        });
      }
    });

    fetchWorkerProfiles()
      .then((profiles) => {
        if (active && profiles && Object.keys(profiles).length > 0) {
          setWorkerProfiles((prev) => ({ ...prev, ...profiles }));
        }
      })
      .catch(() => {});

    const unsubscribeProfiles = subscribeToWorkerProfiles((profiles) => {
      if (active && profiles) {
        setWorkerProfiles((prev) => ({ ...prev, ...profiles }));
      }
    });

    fetchEmployerSummaries()
      .then((summaries) => {
        if (active && summaries && Object.keys(summaries).length > 0) {
          setEmployerSummariesMap((prev) => ({ ...prev, ...summaries }));
        }
      })
      .catch(() => {});

    const unsubscribeEmployers = subscribeToEmployerSummaries((summaries) => {
      if (active && summaries) {
        setEmployerSummariesMap((prev) => ({ ...prev, ...summaries }));
      }
    });

    return () => {
      active = false;
      if (typeof unsubscribe === 'function') unsubscribe();
      if (typeof unsubscribeApps === 'function') unsubscribeApps();
      if (typeof unsubscribeJobs === 'function') unsubscribeJobs();
      if (typeof unsubscribeProfiles === 'function') unsubscribeProfiles();
      if (typeof unsubscribeEmployers === 'function') unsubscribeEmployers();
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = () => setOpenDropdown(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    const isDashboardVisible =
      (Boolean(adminUser) && isDashboardUnlocked && showAdminDashboard) ||
      (Boolean(workerUser) && activeRolePanel === 'worker') ||
      (Boolean(employerUser) && activeRolePanel === 'employer');
    if (isDashboardVisible) return undefined;

    const revealEls = document.querySelectorAll('[data-scroll-reveal]');
    const revealAll = () => {
      setAboutVisible(true);
      revealEls.forEach((el) => el.classList.add('is-visible'));
    };

    if (typeof IntersectionObserver === 'undefined') {
      revealAll();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target === aboutRef.current) {
              setAboutVisible(true);
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    const viewportH = typeof window !== 'undefined' ? window.innerHeight || 800 : 800;
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (rect && rect.top < viewportH * 1.15) {
        el.classList.add('is-visible');
        if (el === aboutRef.current) {
          setAboutVisible(true);
        }
      } else {
        observer.observe(el);
      }
    });
    if (aboutRef.current) observer.observe(aboutRef.current);

    const fallbackTimer = window.setTimeout(revealAll, 250);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [
    isDashboardUnlocked,
    showAdminDashboard,
    activeRolePanel,
    showAllJobsPage,
    adminUser,
    workerUser,
    employerUser
  ]);

  useEffect(() => {
    const handleStorageSync = (e) => {
      if (!e || !e.key) return;
      try {
        if (e.key === 'careersetu-jobs-v1' && e.newValue) {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setJobs(parsed);
        } else if (e.key === 'careersetu-job-applications' && e.newValue) {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setJobApplications(parsed);
        } else if (e.key === 'careersetu-saved-jobs' && e.newValue) {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setSavedJobIds(parsed);
        } else if (e.key === 'careersetu-worker-user') {
          setWorkerUser(readStoredRoleSession('careersetu-worker-user', 'worker'));
        } else if (e.key === 'careersetu-employer-user') {
          setEmployerUser(readStoredRoleSession('careersetu-employer-user', 'employer'));
        } else if (e.key === 'careersetu-admin-user') {
          const nextAdmin = readStoredRoleSession('careersetu-admin-user', 'admin');
          setAdminUser(nextAdmin);
          setIsDashboardUnlocked(Boolean(nextAdmin));
        }
      } catch {
        // ignore storage parse errors
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  useEffect(() => {
    if (heroMode !== 'slides') return undefined;

    const timer = setTimeout(() => {
      if (heroSlideIdx < HERO_SLIDES.length - 1) {
        setHeroSlideIdx((prev) => prev + 1);
      } else {
        setHeroMode('video');
        setHeroSlideIdx(0);
        if (heroVideoRef.current) {
          heroVideoRef.current.currentTime = 0;
          const playPromise = heroVideoRef.current.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
          }
        }
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [heroMode, heroSlideIdx]);

  const localizedJobs = useMemo(
    () => jobs.map((job) => translateJob(job, lang)),
    [jobs, lang]
  );

  const filteredJobs = useMemo(() => {
    if (selectedCategory === null) return [];
    return localizedJobs.filter((job) => {
      const matchesCat = selectedCategory === 'all' || job.category === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCity =
        !cityQuery.trim() || job.location.toLowerCase().includes(cityQuery.toLowerCase());
      return matchesCat && matchesSearch && matchesCity;
    });
  }, [localizedJobs, selectedCategory, searchQuery, cityQuery]);

  const getWorkerProfileStorageKey = (user) => {
    const userKey = (user?.emailOrMobile || user?.phone || user?.name || 'guest')
      .trim()
      .toLowerCase();
    return `careersetu-worker-profile:${userKey}`;
  };

  const openApplyFormModal = (job, userOverride = null) => {
    const activeUser = userOverride || workerUser;
    let savedProfile = null;
    try {
      const raw = window.localStorage.getItem(getWorkerProfileStorageKey(activeUser));
      savedProfile = raw ? JSON.parse(raw) : null;
    } catch {
      savedProfile = null;
    }
    setApplyForm({
      name: savedProfile?.name || activeUser?.name || '',
      experience: savedProfile?.experience || '',
      previousWork: savedProfile?.previousWork || '',
      contact:
        savedProfile?.contact || activeUser?.emailOrMobile || activeUser?.phone || '',
      address: savedProfile?.address || '',
      resume: savedProfile?.resume || ''
    });
    setApplyModalJob(job);
  };

  const submitJobApplication = (job, workerProfile = null, userOverride = null) => {
    const activeUser = userOverride || workerUser;
    if (!activeUser) return;
    let resolvedProfile = workerProfile;
    if (!resolvedProfile) {
      try {
        const rawProfile = window.localStorage.getItem(getWorkerProfileStorageKey(activeUser));
        resolvedProfile = rawProfile ? JSON.parse(rawProfile) : null;
      } catch {
        resolvedProfile = null;
      }
    }
    const applicationRecord = {
      id: `app_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      workerName: (resolvedProfile?.name || '').trim() || activeUser.name,
      workerContact:
        (resolvedProfile?.contact || '').trim() ||
        activeUser.emailOrMobile ||
        activeUser.phone ||
        '-',
      workerExperience: (resolvedProfile?.experience || '').trim(),
      previousWork: (resolvedProfile?.previousWork || '').trim(),
      workerAddress: (resolvedProfile?.address || '').trim(),
      workerResume: (resolvedProfile?.resume || '').trim(),
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      status: 'Applied',
      appliedAt: new Date().toLocaleString()
    };
    setJobApplications((prev) => {
      const updated = [applicationRecord, ...prev];
      try {
        window.localStorage.setItem('careersetu-job-applications', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    saveJobApplication(applicationRecord);
    showNotification(`${t.appliedSuccessMsg} "${job.title}" (${job.company})!`);
  };

  const handleApplyJob = (job, workerProfile = null) => {
    if (!workerUser) {
      setPendingApplyJob(job);
      setPendingApplyRedirect(true);
      setAuthMode('register');
      setAuthModal({ open: true, role: 'worker' });
      showNotification(t.loginRequiredToApply);
      return;
    }

    if (appliedJobIds.includes(job.id)) {
      showNotification(`${t.alreadyAppliedMsg} "${job.title}".`);
      return;
    }

    if (!workerProfile) {
      openApplyFormModal(job);
      return;
    }

    submitJobApplication(job, workerProfile);
  };

  const handleApplyFormSubmit = (e) => {
    e.preventDefault();
    if (!applyModalJob) return;
    const profileData = {
      name: applyForm.name.trim() || workerUser?.name || 'Worker',
      experience: applyForm.experience.trim(),
      previousWork: applyForm.previousWork.trim(),
      contact: applyForm.contact.trim(),
      address: applyForm.address.trim(),
      resume: applyForm.resume.trim()
    };
    try {
      window.localStorage.setItem(
        getWorkerProfileStorageKey(workerUser),
        JSON.stringify(profileData)
      );
    } catch {
      // ignore storage errors
    }
    const profileKey = (workerUser?.emailOrMobile || workerUser?.phone || workerUser?.name || profileData.contact || 'guest')
      .trim()
      .toLowerCase();
    saveWorkerProfileToDb(profileKey, profileData);
    submitJobApplication(applyModalJob, profileData);
    setApplyModalJob(null);
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const targetRole =
      authModal.role === 'employer' ? 'employer' : authModal.role === 'admin' ? 'admin' : 'worker';
    const currentForm = authForms[targetRole];
    const contact = (currentForm.emailOrMobile || currentForm.phone || '').trim();
    const contactKey = contact.toLowerCase();
    setAuthError('');

    let resolvedName = currentForm.name.trim();
    let resolvedCompany = currentForm.company.trim();
    let resolvedPhone = currentForm.phone.trim();
    let resolvedContact = contact;

    if (authMode === 'register') {
      const displayName =
        resolvedName ||
        getUserDisplayName(
          { emailOrMobile: contact },
          targetRole === 'admin' ? 'Admin' : 'Verified Member'
        );
      const existingAccounts = readRegisteredAccounts(targetRole);
      const newRecord = {
        name: displayName,
        email: contact,
        emailOrMobile: contact,
        password: currentForm.password,
        role: targetRole,
        phone: resolvedPhone,
        company: resolvedCompany || (targetRole === 'admin' ? 'CareerSetu' : ''),
        registeredAt: new Date().toISOString()
      };
      const updatedAccounts = [
        newRecord,
        ...existingAccounts.filter(
          (acc) => ((acc.email || acc.emailOrMobile || '').trim().toLowerCase() !== contactKey)
        )
      ];
      writeRegisteredAccounts(targetRole, updatedAccounts);
      registerFirebaseAuthUser(contact, currentForm.password, displayName);
      saveUserAccountToDb(targetRole, newRecord);
      setActiveRolePanel(null);
      setShowAdminDashboard(false);
      setAuthForms((prev) => ({
        ...prev,
        [targetRole]: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
      }));
      setAuthError('');
      const successMsg = ui.auth.registrationSuccess;
      setAuthSuccess(successMsg);
      setAuthMode('login');
      showNotification(successMsg);
      return;
    }

    setAuthSuccess('');
    const registeredAccounts = readRegisteredAccounts(targetRole);
    const roleLabel =
      t.loginRoles[targetRole] ||
      (targetRole === 'worker' ? 'Job Seeker' : targetRole === 'employer' ? 'Job Poster' : 'Admin');
    if (registeredAccounts.length === 0) {
      const msg = ui.auth.noRegisteredAccount.replace('{role}', roleLabel);
      setAuthError(msg);
      showNotification(msg);
      return;
    }
    const matchedAccount = registeredAccounts.find(
      (acc) => ((acc.email || acc.emailOrMobile || '').trim().toLowerCase() === contactKey)
    );
    if (!matchedAccount) {
      const msg = ui.auth.accountNotRegistered.replace('{role}', roleLabel);
      setAuthError(msg);
      showNotification(msg);
      return;
    }
    if (matchedAccount.password !== currentForm.password) {
      const msg = ui.auth.incorrectPassword;
      setAuthError(msg);
      showNotification(msg);
      return;
    }
    resolvedName = matchedAccount.name || resolvedName;
    resolvedCompany = matchedAccount.company || resolvedCompany;
    resolvedPhone = matchedAccount.phone || resolvedPhone;
    resolvedContact = matchedAccount.email || matchedAccount.emailOrMobile || resolvedContact;

    const displayName =
      resolvedName ||
      getUserDisplayName(
        { emailOrMobile: resolvedContact },
        targetRole === 'admin' ? 'Admin' : 'Verified Member'
      );
    const sessionData = {
      name: displayName,
      role: targetRole,
      emailOrMobile: resolvedContact || (targetRole === 'admin' ? 'admin@careersetu.in' : ''),
      phone: resolvedPhone,
      company: resolvedCompany || (targetRole === 'admin' ? 'CareerSetu' : ''),
      token: `cs_${targetRole}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      loggedInAt: new Date().toISOString()
    };
    setAuthForms((prev) => ({
      ...prev,
      [targetRole]: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
    }));
    setAuthModal((prev) => ({ ...prev, open: false }));
    setAuthError('');
    signInFirebaseAuthUser(resolvedContact, currentForm.password, displayName);
    saveUserAccountToDb(targetRole, sessionData);
    showNotification(`${t.welcomePrefix} ${displayName}! ${t.loggedInAsLabel} ${t.loginRoles[targetRole]}.`);

    if (targetRole === 'worker') {
      window.localStorage.setItem('careersetu-worker-user', JSON.stringify(sessionData));
      setWorkerUser(sessionData);
      setShowAdminDashboard(false);
      if (pendingApplyRedirect) {
        if (selectedCategory === null) {
          setSelectedCategory('all');
        }
        setPendingApplyRedirect(false);
        setApplyModalJob(null);
        setApplyForm({
          name: '',
          experience: '',
          previousWork: '',
          contact: '',
          address: '',
          resume: ''
        });
        if (pendingApplyJob) {
          openApplyFormModal(pendingApplyJob, sessionData);
          setPendingApplyJob(null);
        } else {
          scrollToJobs();
        }
      } else {
        setActiveRolePanel('worker');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (targetRole === 'employer') {
      window.localStorage.setItem('careersetu-employer-user', JSON.stringify(sessionData));
      setEmployerUser(sessionData);
      setShowAdminDashboard(false);
      setActiveRolePanel('employer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (targetRole === 'admin') {
      window.localStorage.setItem('careersetu-admin-user', JSON.stringify(sessionData));
      setAdminUser(sessionData);
      setActiveRolePanel(null);
      setIsDashboardUnlocked(true);
      setShowAdminDashboard(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleSaveJob = (jobId) => {
    setSavedJobIds((prev) => {
      const updated = prev.includes(jobId)
        ? prev.filter((id) => id !== jobId)
        : [jobId, ...prev];
      try {
        window.localStorage.setItem('careersetu-saved-jobs', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleLogout = (targetRole = null) => {
    signOutFirebaseAuth();
    const resolvedRole =
      typeof targetRole === 'string' && ['worker', 'employer', 'admin'].includes(targetRole)
        ? targetRole
        : showAdminDashboard && isDashboardUnlocked && adminUser
          ? 'admin'
          : activeRolePanel;

    if (resolvedRole === 'worker') {
      window.localStorage.removeItem('careersetu-worker-user');
      setWorkerUser(null);
      if (activeRolePanel === 'worker') setActiveRolePanel(null);
      setPendingApplyRedirect(false);
      setPendingApplyJob(null);
      setApplyModalJob(null);
      setApplyForm({
        name: '',
        experience: '',
        previousWork: '',
        contact: '',
        address: '',
        resume: ''
      });
      setAuthForms((prev) => ({
        ...prev,
        worker: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
      }));
      setAuthModal((prev) => (prev.role === 'worker' ? { ...prev, open: false } : prev));
    } else if (resolvedRole === 'employer') {
      window.localStorage.removeItem('careersetu-employer-user');
      setEmployerUser(null);
      if (activeRolePanel === 'employer') setActiveRolePanel(null);
      setEmployerOpenPostForm(false);
      setAuthForms((prev) => ({
        ...prev,
        employer: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
      }));
      setAuthModal((prev) => (prev.role === 'employer' ? { ...prev, open: false } : prev));
    } else if (resolvedRole === 'admin') {
      window.localStorage.removeItem('careersetu-admin-user');
      setAdminUser(null);
      setIsDashboardUnlocked(false);
      setShowAdminDashboard(false);
      setAuthForms((prev) => ({
        ...prev,
        admin: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
      }));
      setAuthModal((prev) => (prev.role === 'admin' ? { ...prev, open: false } : prev));
      resetAdminUrlToRoot();
    } else {
      window.localStorage.removeItem('careersetu-worker-user');
      window.localStorage.removeItem('careersetu-employer-user');
      window.localStorage.removeItem('careersetu-admin-user');
      setWorkerUser(null);
      setEmployerUser(null);
      setAdminUser(null);
      setIsDashboardUnlocked(false);
      setShowAdminDashboard(false);
      setActiveRolePanel(null);
      setEmployerOpenPostForm(false);
      setPendingApplyRedirect(false);
      setPendingApplyJob(null);
      setApplyModalJob(null);
      setAuthForms({
        worker: { name: '', phone: '', company: '', emailOrMobile: '', password: '' },
        employer: { name: '', phone: '', company: '', emailOrMobile: '', password: '' },
        admin: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
      });
      setAuthModal((prev) => ({ ...prev, open: false }));
    }

    setOpenDropdown(null);
    showNotification(t.loggedOutMsg);
  };

  const navigateToHomeSection = (elementId) => {
    if (showAllJobsPage) {
      setShowAllJobsPage(false);
      try {
        if (window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/jobs') {
          window.history.pushState(null, '', '/');
        }
      } catch {
        // ignore history errors
      }
    }
    setActivePageSection('home');
    setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const scrollToJobs = () => {
    navigateToHomeSection('live-jobs-section');
  };

  const handleFindJobs = (e) => {
    if (e) e.preventDefault();
    if (selectedCategory === null) {
      setSelectedCategory('all');
    }
    scrollToJobs();
  };

  const handleFindCity = () => {
    if (selectedCategory === null) {
      setSelectedCategory('all');
    }
    scrollToJobs();
  };

  const handleAddCompany = async (companyInput) => {
    const saved = await addCompanyRecord(companyInput, companies);
    setCompanies((prev) => deduplicateCompanies([saved, ...prev]));
    showNotification(`"${saved.name}" (${saved.city}) added to verified companies.`);
    return saved;
  };

  const handlePostJob = (jobInput) => {
    const newJob = {
      id: Date.now(),
      title: jobInput.title,
      company: jobInput.company,
      location: jobInput.location,
      salary: jobInput.salary || '₹18,000 - ₹28,000 / mo',
      type: jobInput.type || 'Full-Time',
      category: jobInput.category || 'transport',
      description: jobInput.description || '',
      skills: Array.isArray(jobInput.skills) ? jobInput.skills : [],
      experienceLevel: jobInput.experienceLevel || '1-2 Years',
      education: jobInput.education || 'Any',
      deadline: jobInput.deadline || '',
      isPrivate: Boolean(jobInput.isPrivate),
      employeesNeeded: jobInput.employeesNeeded || null,
      postingCharge: jobInput.postingCharge || null,
      paymentMethod: jobInput.paymentMethod || 'UPI',
      plan: jobInput.plan || '',
      posted: 'Just now',
      verified: false,
      employerKey: employerUser?.emailOrMobile || employerUser?.name || ''
    };
    setJobs((prev) => {
      const updated = [newJob, ...prev];
      try {
        window.localStorage.setItem('careersetu-jobs-v1', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    saveJobToDb(newJob);
    showNotification(`Job "${newJob.title}" posted and live in the directory!`);
  };

  const handleUpdateApplicationStatus = (appId, newStatus) => {
    setJobApplications((prev) => {
      const updated = prev.map((app) =>
        app.id === appId ? { ...app, status: newStatus } : app
      );
      try {
        window.localStorage.setItem('careersetu-job-applications', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    updateJobApplicationStatusInDb(appId, newStatus);
    showNotification(`Application status updated to "${newStatus}".`);
  };

  const handleDeleteApplication = (appId) => {
    setJobApplications((prev) => {
      const updated = prev.filter((app) => app.id !== appId);
      try {
        window.localStorage.setItem('careersetu-job-applications', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    deleteJobApplicationFromDb(appId);
    showNotification('Application removed.');
  };

  const handleSaveWorkerProfile = (updatedProfile, userOverride = null) => {
    const activeUser = userOverride || workerUser;
    const userKey = (activeUser?.emailOrMobile || activeUser?.phone || activeUser?.name || updatedProfile?.contact || 'guest')
      .trim()
      .toLowerCase();
    try {
      window.localStorage.setItem(
        `careersetu-worker-profile:${userKey}`,
        JSON.stringify(updatedProfile)
      );
    } catch {
      // ignore storage errors
    }
    setWorkerProfiles((prev) => ({
      ...prev,
      [userKey]: updatedProfile
    }));
    saveWorkerProfileToDb(userKey, updatedProfile);
    if (!userOverride) {
      setWorkerUser((prev) => {
        if (!prev) return prev;
        const nextUser = {
          ...prev,
          name: (updatedProfile?.name || '').trim() || prev.name,
          phone: (updatedProfile?.contact || '').trim() || prev.phone,
          address: (updatedProfile?.address || '').trim(),
          experience: (updatedProfile?.experience || '').trim(),
          previousWork: (updatedProfile?.previousWork || '').trim(),
          resume: (updatedProfile?.resume || '').trim()
        };
        try {
          window.localStorage.setItem('careersetu-worker-user', JSON.stringify(nextUser));
        } catch {
          // ignore storage errors
        }
        return nextUser;
      });
    }
  };

  const handleEmployerStateChange = (summaryUpdate) => {
    if (!summaryUpdate) return;
    const key = (
      summaryUpdate.key ||
      summaryUpdate.company ||
      summaryUpdate.employerName ||
      employerUser?.emailOrMobile ||
      employerUser?.company ||
      employerUser?.name ||
      'employer'
    )
      .trim()
      .toLowerCase();
    setEmployerSummariesMap((prev) => {
      const next = {
        ...prev,
        [key]: {
          ...(prev[key] || {}),
          ...summaryUpdate,
          key
        }
      };
      try {
        window.localStorage.setItem('careersetu-employer-summaries', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      saveEmployerSummaryToDb(key, next[key]);
      return next;
    });
  };

  const adminWorkerSummaries = useMemo(() => {
    const byKey = new Map();

    Object.entries(workerProfiles).forEach(([userKey, profile]) => {
      const contact = (profile?.contact || userKey || '').trim();
      byKey.set(userKey, {
        id: userKey,
        name: (profile?.name || 'Worker').trim(),
        contact: contact || '-',
        city: (profile?.address || '').trim() || '-',
        experience: (profile?.experience || '').trim() || '-',
        previousWork: (profile?.previousWork || '').trim() || '-',
        hasResume: Boolean((profile?.resume || '').trim()),
        applicationsCount: 0,
        latestStatus: 'Profile Ready'
      });
    });

    jobApplications.forEach((app) => {
      const contactKey = (app.workerContact || '').trim().toLowerCase();
      const nameKey = (app.workerName || 'worker').trim().toLowerCase();
      const key = contactKey || nameKey;
      const existing = byKey.get(key) || {
        id: key,
        name: app.workerName || 'Worker',
        contact: app.workerContact || '-',
        city: (app.workerAddress || app.location || '-').trim(),
        experience: (app.workerExperience || '-').trim() || '-',
        previousWork: (app.previousWork || '-').trim() || '-',
        hasResume: Boolean((app.workerResume || '').trim()),
        applicationsCount: 0,
        latestStatus: 'Applied'
      };
      existing.applicationsCount += 1;
      existing.latestStatus = app.status || 'Applied';
      if (existing.city === '-' && (app.workerAddress || app.location)) {
        existing.city = (app.workerAddress || app.location).trim();
      }
      if (existing.experience === '-' && app.workerExperience) {
        existing.experience = app.workerExperience;
      }
      if (!existing.hasResume && app.workerResume) {
        existing.hasResume = true;
      }
      byKey.set(key, existing);
    });

    return Array.from(byKey.values());
  }, [workerProfiles, jobApplications]);

  const adminEmployerSummaries = useMemo(() => {
    const byCompany = new Map();

    const getOrCreate = (companyName, defaults = {}) => {
      const cleanName = (companyName || 'Employer').trim();
      const key = cleanName.toLowerCase();
      if (!byCompany.has(key)) {
        byCompany.set(key, {
          id: key,
          company: cleanName,
          employerName: defaults.employerName || cleanName,
          city: defaults.city || '-',
          planName: defaults.planName || 'Starter Pack',
          planPrice: defaults.planPrice ?? 100,
          jobsLeft: defaults.jobsLeft ?? '-',
          paymentMethod: defaults.paymentMethod || 'UPI',
          jobsPostedCount: 0,
          applicantsCount: 0,
          hiredCount: 0
        });
      }
      return byCompany.get(key);
    };

    Object.values(employerSummariesMap).forEach((entry) => {
      const target = getOrCreate(entry.company || entry.employerName || 'Employer', entry);
      if (entry.employerName) target.employerName = entry.employerName;
      if (entry.city) target.city = entry.city;
      if (entry.planName) target.planName = entry.planName;
      if (entry.planPrice !== undefined) target.planPrice = entry.planPrice;
      if (entry.jobsLeft !== undefined) target.jobsLeft = entry.jobsLeft;
      if (entry.paymentMethod) target.paymentMethod = entry.paymentMethod;
    });

    jobs.forEach((job) => {
      const target = getOrCreate(job.company, {
        city: job.location,
        planName: job.plan || 'Starter Pack',
        planPrice: job.postingCharge ?? 100,
        paymentMethod: job.paymentMethod || 'UPI'
      });
      target.jobsPostedCount += 1;
      if (target.city === '-' && job.location) {
        target.city = job.location;
      }
      if (job.plan) target.planName = job.plan;
      if (job.postingCharge) target.planPrice = job.postingCharge;
      if (job.paymentMethod) target.paymentMethod = job.paymentMethod;
    });

    jobApplications.forEach((app) => {
      const target = getOrCreate(app.company, { city: app.location });
      target.applicantsCount += 1;
      if ((app.status || '') === 'Selected') {
        target.hiredCount += 1;
      }
    });

    return Array.from(byCompany.values());
  }, [employerSummariesMap, jobs, jobApplications]);

  const handleApproveCompany = async (companyId) => {
    const updated = await updateCompanyVerification(companyId, true, companies);
    setCompanies(updated);
    showNotification('Company approved and verified.');
  };

  const handleRemoveCompany = async (companyId) => {
    const updated = await removeCompanyRecord(companyId, companies);
    setCompanies(updated);
    showNotification('Company removed from directory.');
  };

  const handleApproveJob = (jobId) => {
    setJobs((prev) =>
      prev.map((job) => (job.id === jobId ? { ...job, verified: true } : job))
    );
    updateJobInDb(jobId, { verified: true });
    showNotification('Job approved and marked as verified.');
  };

  const handleRemoveJob = (jobId) => {
    setJobs((prev) => prev.filter((job) => job.id !== jobId));
    deleteJobFromDb(jobId);
    showNotification('Job removed from live directory.');
  };

  const handleBackToWebsite = () => {
    setSearchQuery('');
    setCityQuery('');
    setSelectedCategory(null);
    const catSection = document.getElementById('categories-section');
    if (catSection) {
      catSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.phone.trim() || !contactForm.message.trim()) {
      showNotification('Please fill in your name, mobile number, and message.');
      return;
    }
    showNotification(`Thank you ${contactForm.name.trim()}! Our team will reach out shortly.`);
    setContactForm({ name: '', phone: '', message: '' });
  };

  const handleWhatsAppSubmit = (e) => {
    e.preventDefault();
    const cleaned = whatsappPhone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      showNotification(t.invalidPhoneMsg);
      return;
    }
    showNotification(`${t.whatsappSuccessMsg} ${whatsappPhone.trim()}!`);
    setWhatsappPhone('');
  };

  const openCategoryFromFooter = (catId) => {
    setSearchQuery('');
    setCityQuery('');
    setSelectedCategory(catId);
    scrollToJobs();
  };

  const openAllJobsPage = (categoryId = 'all') => {
    const targetCategory = typeof categoryId === 'string' && categoryId ? categoryId : 'all';
    setSearchQuery('');
    setCityQuery('');
    setSelectedCategory(targetCategory);
    setActivePageSection('home');
    setShowAllJobsPage(true);
    try {
      if (window.location.pathname.replace(/\/+$/, '').toLowerCase() !== '/jobs') {
        window.history.pushState({ page: 'jobs', category: targetCategory }, '', '/jobs');
      }
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeAllJobsPage = () => {
    setShowAllJobsPage(false);
    setSearchQuery('');
    setCityQuery('');
    setSelectedCategory(null);
    try {
      if (window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/jobs') {
        window.history.pushState(null, '', '/');
      }
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToSection = (sectionId) => {
    setMobileNavOpen(false);
    setOpenDropdown(null);
    if (showAllJobsPage) {
      setShowAllJobsPage(false);
      try {
        if (window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/jobs') {
          window.history.pushState(null, '', '/');
        }
      } catch {
        // ignore history errors
      }
    }
    const sectionMap = {
      top: 'home',
      'how-it-works-section': 'how-it-works',
      'about-section': 'about',
      'footer-contact': 'contact'
    };
    setActivePageSection(sectionMap[sectionId] || 'home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEmployerPostJob = () => {
    setOpenDropdown(null);
    setMobileNavOpen(false);
    if (employerUser) {
      setShowAdminDashboard(false);
      setEmployerOpenPostForm(true);
      setActiveRolePanel('employer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const hasRegistered = readRegisteredAccounts('employer').length > 0;
    setAuthForms((prev) => ({
      ...prev,
      employer: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
    }));
    setAuthMode(hasRegistered ? 'login' : 'register');
    setAuthError('');
    setAuthSuccess('');
    setAuthModal({ open: true, role: 'employer' });
  };

  const handleQuickFilterChip = ({ query = '', city = '' }) => {
    setSearchQuery(query);
    setCityQuery(city);
    setSelectedCategory('all');
    scrollToJobs();
  };

  const featuredJobs = useMemo(() => localizedJobs.slice(0, 4), [localizedJobs]);

  const hubCities = useMemo(() => {
    const hubs = [
      { name: 'Pune', subtitle: 'Chakan, Hinjewadi & Bhosari MIDC' },
      { name: 'Mumbai', subtitle: 'Thane, Navi Mumbai & Taloja' },
      { name: 'Sangli', subtitle: 'Miraj & Kupwad MIDC' },
      { name: 'Kolhapur', subtitle: 'Shiroli & Ichalkaranji' },
      { name: 'Nashik', subtitle: 'Ambad & Satpur MIDC' },
      { name: 'Aurangabad', subtitle: 'Waluj & Shendra MIDC' }
    ];
    return hubs.map((hub) => ({
      ...hub,
      count: localizedJobs.filter((j) =>
        (j.location || '').toLowerCase().includes(hub.name.toLowerCase())
      ).length
    }));
  }, [localizedJobs]);

  const isAdminDashboardOpen =
    Boolean(adminUser) && isDashboardUnlocked && showAdminDashboard;

  const isWorkerDashboardOpen = Boolean(workerUser) && activeRolePanel === 'worker';
  const isEmployerDashboardOpen = Boolean(employerUser) && activeRolePanel === 'employer';
  const isAnyDashboardOpen =
    isAdminDashboardOpen || isWorkerDashboardOpen || isEmployerDashboardOpen;
  const activeNavbarUser = isAdminDashboardOpen
    ? adminUser
    : isEmployerDashboardOpen
      ? employerUser
      : isWorkerDashboardOpen
        ? workerUser
        : workerUser || employerUser || adminUser;

  const handleDashboardLanguageChange = (code) => {
    const targetItem = LANGUAGES.find((item) => item.code === code);
    const targetTranslations = TRANSLATIONS[code] || TRANSLATIONS.en;
    setLang(code);
    if (targetItem) {
      showNotification(`${targetTranslations.langSwitchedPrefix} ${targetItem.label}`);
    }
  };

  return (
    <div
      className={`app-wrapper${selectedCategory !== null ? ' has-job-results' : ''}${
        isAnyDashboardOpen ? ' is-dashboard-open' : ''
      }`}
    >
      {isPreloaderVisible && (
        <div
          className={`splash-preloader${isPreloaderExiting ? ' is-exiting' : ''}`}
          role="status"
          aria-label="Loading CareerSetu"
        >
          <div className="splash-radar-grid" aria-hidden="true" />
          <div className="splash-content">
            <div className="splash-orbit" aria-hidden="true">
              <div className="splash-orbit-particles">
                <span className="splash-particle splash-particle-1" />
                <span className="splash-particle splash-particle-2" />
                <span className="splash-particle splash-particle-3" />
                <span className="splash-particle splash-particle-4" />
              </div>
              <div className="splash-logo-badge">
                <svg viewBox="0 0 64 64" className="splash-logo-mark" fill="none">
                  <path
                    d="M8 35a24 24 0 0 1 48 0"
                    stroke="#38BDF8"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M16 35a16 16 0 0 1 32 0"
                    stroke="#1D4ED8"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M32 52V34m0 0-7 7m7-7 7 7"
                    stroke="#F8FAFC"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
            <div className="splash-brand-name">
              Career<span>Setu</span>
            </div>
            <div className="splash-tagline">WORK · HIRE · GROW</div>
            <div className="splash-status-pill">
              <span className="splash-status-dot" aria-hidden="true" />
              <span>DOOR-PANEL UI &amp; AUTO-SAVE READY</span>
            </div>
            <div
              className="splash-progress-track"
              role="progressbar"
              aria-label="Loading progress"
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div className="splash-progress-fill" />
            </div>
            <div className="splash-substatus">
              CONNECTING TALENT TO OPPORTUNITIES • SECURING SYSTEM...
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="toast-banner">
          <CheckCircle2 className="icon-toast" />
          <span className="toast-text">{toast}</span>
        </div>
      )}

      {/* TOP SCROLL PROGRESS BAR */}
      {!isAnyDashboardOpen && (
        <motion.div
          className="cs-scroll-progress"
          style={{ scaleX: smoothProgress }}
          aria-hidden="true"
        />
      )}

      {/* TOP NAVBAR */}
      {!isAnyDashboardOpen && (
      <motion.header
        className={`navbar ${isNavScrolled ? 'is-scrolled' : ''}`}
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24, duration: 0.6 }}
      >
        <div className="navbar-container">
          <a
            href="#top"
            className="logo-link"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('top');
            }}
          >
            <BrandLogo lightText={false} tagline="WORK • HIRE • GROW" />
          </a>

          <nav className="navbar-links" aria-label="Primary Navigation">
            <a
              href="#top"
              className="navbar-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('top');
              }}
            >
              {t.navHome}
            </a>
            <button
              type="button"
              onClick={() => openAllJobsPage('all')}
              className="navbar-link navbar-link-btn"
            >
              {t.navJobs}
            </button>
            <a
              href="#how-it-works-section"
              className="navbar-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('how-it-works-section');
              }}
            >
              {t.navHowItWorks}
            </a>
            <a
              href="#about-section"
              className="navbar-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('about-section');
              }}
            >
              {t.navAbout}
            </a>
            <a
              href="#footer-contact"
              className="navbar-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('footer-contact');
              }}
            >
              {t.navContact}
            </a>
          </nav>

          <div className="navbar-actions" onClick={(e) => e.stopPropagation()}>
            <motion.button
              type="button"
              onClick={handleOpenEmployerPostJob}
              className="btn-nav-post-job cs-shimmer-btn"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            >
              <PlusCircle className="icon-sm" />
              <span>{t.postJobCta}</span>
            </motion.button>
            {/* DROPDOWN 1: LANGUAGE */}
            <div className="dropdown-wrapper">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenDropdown((prev) => (prev === 'lang' ? null : 'lang'));
                }}
                className="btn-lang"
                aria-label={t.langLabel}
              >
                <Globe className="icon-sm text-emerald-mid" />
                <span>{activeLanguage.label}</span>
                <span className="active-dot" aria-hidden="true" />
                <ChevronDown className={`icon-sm chevron ${openDropdown === 'lang' ? 'rotate' : ''}`} />
              </button>

              {openDropdown === 'lang' && (
                <div className="dropdown-menu dropdown-lang">
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        const targetTranslations = TRANSLATIONS[item.code] || TRANSLATIONS.en;
                        setLang(item.code);
                        setOpenDropdown(null);
                        showNotification(`${targetTranslations.langSwitchedPrefix} ${item.label}`);
                      }}
                      className={`dropdown-item-lang ${lang === item.code ? 'active' : ''}`}
                    >
                      <span>{item.label}</span>
                      {lang === item.code && <span className="active-dot" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ROLE-BASED NAVBAR CONTROLS */}
            {workerUser && (
              <button
                type="button"
                onClick={() => {
                  setOpenDropdown(null);
                  setShowAdminDashboard(false);
                  setActiveRolePanel((prev) => (prev === 'worker' ? null : 'worker'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-lang"
                aria-label="Toggle Job Seeker Panel"
              >
                <LayoutDashboard className="icon-sm text-emerald-mid" />
                <span>{activeRolePanel === 'worker' ? t.websiteBtn : t.jobSeekerPanelBtn}</span>
              </button>
            )}

            {employerUser && (
              <button
                type="button"
                onClick={() => {
                  setOpenDropdown(null);
                  setShowAdminDashboard(false);
                  setEmployerOpenPostForm(false);
                  setActiveRolePanel((prev) => (prev === 'employer' ? null : 'employer'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-lang"
                aria-label="Toggle Company Panel"
              >
                <LayoutDashboard className="icon-sm text-emerald-mid" />
                <span>{activeRolePanel === 'employer' ? t.websiteBtn : t.companyPanelBtn}</span>
              </button>
            )}

            {/* DROPDOWN 2: LOGIN / REGISTER OR USER ACCOUNT */}
            <div className="dropdown-wrapper">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'login' ? null : 'login')}
                className="btn-login"
              >
                <UserCheck className="icon-sm" />
                <span>
                  {activeNavbarUser
                    ? getUserDisplayName(activeNavbarUser, t.accountFallback)
                    : t.loginRegisterBtn}
                </span>
                <ChevronDown className={`icon-sm chevron ${openDropdown === 'login' ? 'rotate' : ''}`} />
              </button>

              {openDropdown === 'login' && (
                <div className="dropdown-menu dropdown-login">
                  <div className="dropdown-header">{t.selectPortalRole}</div>
                  {[
                    { role: 'worker', label: t.loginRoles.worker, desc: t.loginRoleDescs.worker }
                  ].map((item) => (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => {
                        setOpenDropdown(null);
                        if (item.role === 'worker' && workerUser) {
                          setShowAdminDashboard(false);
                          setActiveRolePanel('worker');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          return;
                        }
                        if (item.role === 'employer' && employerUser) {
                          setShowAdminDashboard(false);
                          setActiveRolePanel('employer');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          return;
                        }
                        const hasRegistered = readRegisteredAccounts(item.role).length > 0;
                        setAuthForms((prev) => ({
                          ...prev,
                          [item.role]: { name: '', phone: '', company: '', emailOrMobile: '', password: '' }
                        }));
                        setAuthMode(hasRegistered ? 'login' : 'register');
                        setAuthError('');
                        setAuthSuccess('');
                        setAuthModal({ open: true, role: item.role });
                      }}
                      className="dropdown-item-role"
                    >
                      <div className="role-title">{item.label}</div>
                      <div className="role-desc">{item.desc}</div>
                    </button>
                  ))}
                  {activeNavbarUser && (
                    <button
                      type="button"
                      onClick={() => handleLogout()}
                      className="dropdown-logout-btn"
                    >
                      <LogOut className="icon-sm" />
                      <span>{t.logoutBtn}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="btn-mobile-menu"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X className="icon-md" /> : <Menu className="icon-md" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            className="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: MOTION_EASE }}
          >
            <a
              href="#top"
              className="mobile-nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('top');
              }}
            >
              {t.navHome}
            </a>
            <button
              type="button"
              className="mobile-nav-link"
              onClick={() => {
                setMobileNavOpen(false);
                openAllJobsPage('all');
              }}
            >
              {t.navJobs}
            </button>
            <a
              href="#how-it-works-section"
              className="mobile-nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('how-it-works-section');
              }}
            >
              {t.navHowItWorks}
            </a>
            <a
              href="#about-section"
              className="mobile-nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('about-section');
              }}
            >
              {t.navAbout}
            </a>
            <a
              href="#footer-contact"
              className="mobile-nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('footer-contact');
              }}
            >
              {t.navContact}
            </a>
            <button
              type="button"
              onClick={handleOpenEmployerPostJob}
              className="mobile-nav-cta cs-shimmer-btn"
            >
              <PlusCircle className="icon-sm" />
              <span>{t.postJobCta}</span>
            </button>
          </motion.div>
        )}
        </AnimatePresence>
      </motion.header>
      )}

      <ErrorBoundary
        onReset={() => {
          setActiveRolePanel(null);
          setShowAdminDashboard(false);
          setShowAllJobsPage(false);
        }}
      >
      {isWorkerDashboardOpen ? (
        <JobSeekerDashboard
          loggedInUser={workerUser}
          jobs={localizedJobs}
          jobApplications={jobApplications}
          savedJobIds={savedJobIds}
          lang={lang}
          languages={LANGUAGES}
          activeLanguage={activeLanguage}
          onLanguageChange={handleDashboardLanguageChange}
          onToggleSaveJob={handleToggleSaveJob}
          onApplyJob={handleApplyJob}
          onDeleteApplication={handleDeleteApplication}
          onSaveProfile={handleSaveWorkerProfile}
          onLogout={() => handleLogout('worker')}
          onBackToWebsite={() => {
            setActiveRolePanel(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : isEmployerDashboardOpen ? (
        <JobPosterDashboard
          loggedInUser={employerUser}
          jobs={localizedJobs}
          companies={companies}
          jobApplications={jobApplications}
          categories={CATEGORIES}
          lang={lang}
          languages={LANGUAGES}
          activeLanguage={activeLanguage}
          onLanguageChange={handleDashboardLanguageChange}
          openPostFormInitially={employerOpenPostForm}
          onPostJob={handlePostJob}
          onUpdateApplicationStatus={handleUpdateApplicationStatus}
          onEmployerStateChange={handleEmployerStateChange}
          onLogout={() => handleLogout('employer')}
          onAddCompanyClick={() => {
            setActiveRolePanel(null);
            setSelectedCategory('all');
            scrollToJobs();
          }}
          onBackToWebsite={() => {
            setActiveRolePanel(null);
            setEmployerOpenPostForm(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : isAdminDashboardOpen ? (
        <DashboardSection
          jobs={localizedJobs}
          companies={companies}
          jobApplications={jobApplications}
          workerSummaries={adminWorkerSummaries}
          employerSummaries={adminEmployerSummaries}
          savedJobsCount={savedJobIds.length}
          categories={CATEGORIES}
          loggedInUser={adminUser}
          isDashboardUnlocked={isDashboardUnlocked}
          lang={lang}
          languages={LANGUAGES}
          activeLanguage={activeLanguage}
          onLanguageChange={handleDashboardLanguageChange}
          onApproveCompany={handleApproveCompany}
          onRemoveCompany={handleRemoveCompany}
          onApproveJob={handleApproveJob}
          onRemoveJob={handleRemoveJob}
          onLogout={() => handleLogout('admin')}
          onAddCompany={handleAddCompany}
          onBackToWebsite={() => {
            setShowAdminDashboard(false);
            resetAdminUrlToRoot();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : showAllJobsPage ? (
        <main className="cs-all-jobs-page">
          <div className="cs-section-container">
            <div className="jobs-header cs-all-jobs-header">
              <div>
                <h1 className="jobs-main-title">{t.liveJobsTitle}</h1>
                <p className="jobs-sub-info">
                  {t.showingLabel} <span className="highlight-count">{filteredJobs.length}</span> {t.verifiedJobsLabel}
                  {selectedCategory && selectedCategory !== 'all' && (
                    <span>
                      {' '}
                      {t.inLabel}{' '}
                      <strong>
                        {t.categories[selectedCategory] ||
                          CATEGORIES.find((c) => c.id === selectedCategory)?.name ||
                          selectedCategory}
                      </strong>
                    </span>
                  )}
                </p>
              </div>
              <div className="jobs-header-actions">
                <button
                  type="button"
                  onClick={closeAllJobsPage}
                  className="btn-back-website"
                >
                  {t.backToWebsite}
                </button>
                {(searchQuery || cityQuery || (selectedCategory && selectedCategory !== 'all')) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCityQuery('');
                      setSelectedCategory('all');
                    }}
                    className="btn-reset-filters"
                  >
                    {t.resetFilters}
                  </button>
                )}
              </div>
            </div>

            <div className="cs-all-jobs-toolbar">
              <div className="cs-all-jobs-search-row">
                <div className="cs-all-jobs-input-wrap">
                  <Search className="icon-sm text-emerald-mid shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="hero-input"
                  />
                </div>
                <div className="cs-all-jobs-input-wrap">
                  <MapPin className="icon-sm text-amber shrink-0" />
                  <input
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder={t.cityPlaceholder}
                    className="hero-input"
                  />
                </div>
              </div>

              <div className="cs-all-jobs-cat-pills">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`cs-all-jobs-pill ${selectedCategory === 'all' ? 'is-active' : ''}`}
                >
                  {t.allFilterLabel} ({localizedJobs.length})
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`cs-all-jobs-pill ${selectedCategory === cat.id ? 'is-active' : ''}`}
                  >
                    {t.categories[cat.id] || cat.name}
                  </button>
                ))}
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="empty-jobs-box">
                <p className="empty-title">{t.noJobsTitle}</p>
                <p className="empty-desc">{t.noJobsDesc}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCityQuery('');
                    setSelectedCategory('all');
                  }}
                  className="btn-show-all"
                >
                  {t.showAllJobs}
                </button>
              </div>
            ) : (
              <div className="jobs-grid">
                {filteredJobs.map((job, index) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isApplied={appliedJobIds.includes(job.id)}
                    isSaved={savedJobIds.includes(job.id)}
                    onApply={handleApplyJob}
                    onToggleSave={handleToggleSaveJob}
                    WatermarkIcon={JOB_CARD_WATERMARKS[index % JOB_CARD_WATERMARKS.length]}
                    applyLabel={t.applyNow}
                    appliedLabel={t.applied}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      ) : (
        <main id="main-content" className={`cs-main-content ${activePageSection !== 'home' ? 'cs-single-section-view' : ''}`}>
          {activePageSection === 'home' && (
          <>
          {/* HERO BANNER SECTION */}
          <section id="top" className="hero-section">
        <HeroFloatingGraphics />
        <motion.div
          className="hero-parallax-layer"
          style={{ y: heroParallaxY }}
          aria-hidden="true"
        >
        <div className={`hero-slides-container ${heroMode === 'slides' ? 'is-visible' : ''}`} aria-hidden="true">
          <div
            className="hero-slides-track"
            style={{ transform: `translateX(-${heroSlideIdx * 100}%)` }}
          >
            {HERO_SLIDES.map((slide, idx) => (
              <div key={idx} className="hero-slide">
                <img src={slide.src} alt={slide.alt} className="hero-slide-img" />
              </div>
            ))}
          </div>
        </div>
        <div className="hero-video-wrapper" aria-hidden="true">
          <video
            ref={heroVideoRef}
            className={`hero-bg-video ${heroMode === 'slides' ? 'is-ended' : ''}`}
            autoPlay
            muted
            playsInline
            preload="auto"
            poster={heroBgImg}
            onEnded={() => {
              setHeroSlideIdx(0);
              setHeroMode('slides');
            }}
            aria-hidden="true"
          >
            <source src={`${process.env.PUBLIC_URL}/jobvideo.mp4`} type="video/mp4" />
          </video>
        </div>
        </motion.div>
        <div className="hero-overlay" />
        <div className="hero-ambient-orbs" aria-hidden="true">
          <span className="hero-orb hero-orb-1" />
          <span className="hero-orb hero-orb-2" />
          <span className="hero-orb hero-orb-3" />
        </div>

        <motion.div
          className="hero-content"
          variants={heroStaggerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="hero-pill-badge" variants={heroItemVariants}>
            <Sparkles className="icon-xs" />
            <span>{t.heroBadge}</span>
          </motion.div>
          <motion.h1 className="hero-headline" variants={heroItemVariants}>{t.heroHeadline}</motion.h1>
          <motion.p className="hero-subtitle" variants={heroItemVariants}>{t.heroSub}</motion.p>

          <motion.form onSubmit={handleFindJobs} className="hero-search-bar" variants={heroItemVariants}>
            <div className="search-input-group border-right">
              <Search className="icon-md text-emerald-mid shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="hero-input"
              />
            </div>
            <div className="search-input-group city-group">
              <MapPin className="icon-md text-amber shrink-0" />
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder={t.cityPlaceholder}
                className="hero-input"
              />
              <button
                type="button"
                onClick={handleFindCity}
                className="btn-hero-city-search"
                aria-label={t.findCityBtn}
                title={t.findCityBtn}
              >
                <Search className="icon-sm" aria-hidden="true" />
              </button>
            </div>
            <motion.button
              type="submit"
              className="btn-hero-search cs-shimmer-btn"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            >
              {t.searchBtn}
            </motion.button>
          </motion.form>

          <motion.div className="hero-quick-chips" aria-label="Popular job searches" variants={heroItemVariants}>
            <span className="hero-chips-label">{t.heroPopularLabel}</span>
            {[
              { label: 'Electrician', query: 'Electrician', city: '' },
              { label: 'CNC Operator', query: 'CNC', city: '' },
              { label: 'Driver', query: 'Driver', city: '' },
              { label: 'Staff Nurse', query: 'Nurse', city: '' },
              { label: 'Pune', query: '', city: 'Pune' },
              { label: 'Mumbai', query: '', city: 'Mumbai' }
            ].map((chip) => (
              <motion.button
                key={chip.label}
                type="button"
                onClick={() => handleQuickFilterChip(chip)}
                className="hero-chip-btn"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.96 }}
              >
                {chip.label}
              </motion.button>
            ))}
          </motion.div>

          <motion.div className="hero-dual-ctas" variants={heroItemVariants}>
            <motion.button
              type="button"
              onClick={() => openCategoryFromFooter('all')}
              className="btn-hero-primary cs-shimmer-btn"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            >
              <span>{t.heroFindJobsCta}</span>
              <ArrowRight className="icon-sm" />
            </motion.button>
            <motion.button
              type="button"
              onClick={handleOpenEmployerPostJob}
              className="btn-hero-secondary cs-shimmer-btn"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            >
              <PlusCircle className="icon-sm" />
              <span>{t.heroHireCta}</span>
            </motion.button>
          </motion.div>
        </motion.div>
      </section>

      {/* FLOATING 4-CARD STATS BAR */}
      <section className="stats-section" data-scroll-reveal>
        <motion.div
          className="stats-card"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: MOTION_EASE }}
        >
          {[
            { icon: Users, accent: 'stat-accent-blue', ...t.stats[0] },
            { icon: Briefcase, accent: 'stat-accent-emerald', ...t.stats[1] },
            { icon: Building2, accent: 'stat-accent-indigo', ...t.stats[2] },
            { icon: ShieldCheck, accent: 'stat-accent-teal', ...t.stats[3] }
          ].map((stat, idx) => {
            const IconComp = stat.icon;
            return (
              <motion.div
                key={idx}
                className="stat-item"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              >
                <div className={`stat-icon-box ${stat.accent}`}>
                  <IconComp className="icon-lg" />
                </div>
                <div className="stat-text-group">
                  <div className="stat-value">
                    <AnimatedStatCounter value={stat.value} triggerKey={lang} />
                  </div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>
      </>
      )}

      {/* ABOUT OUR PLATFORM SECTION */}
      {(activePageSection === 'home' || activePageSection === 'about') && (
      <section id="about-section" ref={aboutRef} data-scroll-reveal className={`about-section ${aboutVisible || activePageSection === 'about' ? 'is-visible' : ''}`}>
        <div className="about-card">
          {/* Subtle glowing geometric network lines in the background */}
          <svg
            className="about-network-bg"
            viewBox="0 0 1200 650"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <g stroke="rgba(16, 185, 129, 0.18)" strokeWidth="1.2">
              <path d="M-20 520 L110 470 L210 560 L60 630 Z" />
              <path d="M110 470 L280 510 L210 560" />
              <path d="M920 40 L1060 95 L1180 25 L1240 140 L1060 95" />
              <path d="M1060 95 L1010 210 L1160 250 L1240 140" />
              <path d="M880 560 L1020 490 L1150 580 L1040 660" />
              <path d="M1020 490 L1190 430" />
            </g>
            <g fill="rgba(52, 211, 153, 0.45)">
              <circle cx="110" cy="470" r="3.5" />
              <circle cx="210" cy="560" r="3" />
              <circle cx="1060" cy="95" r="4" />
              <circle cx="1010" cy="210" r="3" />
              <circle cx="1160" cy="250" r="3.5" />
              <circle cx="1020" cy="490" r="3.5" />
              <circle cx="1150" cy="580" r="3" />
            </g>
          </svg>

          <div className="about-grid">
            <div className="about-left reveal-up reveal-delay-1">
              <div className="about-bento-wrapper">
                <motion.div
                  className="about-bento-grid"
                  variants={gridStaggerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                >
                  <motion.div
                    className="bento-card bento-card-1"
                    variants={cardRevealVariants}
                    whileHover={{ scale: 1.03, y: -3 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  >
                    <img
                      src={bentoEngineerImg}
                      alt="Indian construction site engineer with safety helmet and tablet"
                      className="bento-img"
                    />
                  </motion.div>
                  <motion.div
                    className="bento-card bento-card-2"
                    variants={cardRevealVariants}
                    whileHover={{ scale: 1.03, y: -3 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  >
                    <img
                      src={bentoTailorImg}
                      alt="Indian female garment tailor working at a sewing machine"
                      className="bento-img"
                    />
                  </motion.div>
                  <motion.div
                    className="bento-card bento-card-3"
                    variants={cardRevealVariants}
                    whileHover={{ scale: 1.03, y: -3 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  >
                    <img
                      src={bentoRiderImg}
                      alt="Indian delivery rider in uniform"
                      className="bento-img"
                    />
                  </motion.div>
                  <motion.div
                    className="bento-card bento-card-4"
                    variants={cardRevealVariants}
                    whileHover={{ scale: 1.03, y: -3 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  >
                    <img
                      src={aboutHiringImg}
                      alt="Indian office and hiring team collaborating"
                      className="bento-img"
                    />
                  </motion.div>
                </motion.div>

                <motion.div
                  className="about-glass-badge"
                  animate={{ y: [-6, 0, -6] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <ShieldCheck className="icon-sm text-amber shrink-0" />
                  <span>{t.imageBadge}</span>
                </motion.div>
              </div>

              <motion.div
                className="pillars-strip"
                variants={gridStaggerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
              >
                {[
                  {
                    icon: UserCheck,
                    label: t.pillars[0],
                    onSelect: () => navigateToHomeSection('how-it-works-section')
                  },
                  {
                    icon: Briefcase,
                    label: t.pillars[1],
                    onSelect: () => {
                      if (selectedCategory === null) {
                        setSelectedCategory('all');
                      }
                      scrollToJobs();
                    }
                  },
                  {
                    icon: Award,
                    label: t.pillars[2],
                    onSelect: () => navigateToHomeSection('categories-section')
                  }
                ].map((pillar, idx) => {
                  const PIcon = pillar.icon;
                  return (
                    <motion.div
                      key={idx}
                      className="pillar-item"
                      role="button"
                      tabIndex={0}
                      aria-label={pillar.label}
                      onClick={pillar.onSelect}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          pillar.onSelect();
                        }
                      }}
                      variants={cardRevealVariants}
                      whileHover={{ y: -4, scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    >
                      <div className="pillar-icon-box">
                        <PIcon className="icon-sm text-emerald-glow" />
                      </div>
                      <span className="pillar-label">{pillar.label}</span>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>

            <div className="about-right">
              <div className="about-heading-group reveal-up reveal-delay-2">
                <div className="about-badges">
                  <span className="about-tag">— {t.aboutBadge}</span>
                  <span className="about-pill">{t.aboutPill}</span>
                </div>

                <h2 className="section-heading">{t.aboutTitle}</h2>
                <p className="about-desc">{t.aboutDesc}</p>
              </div>

              <div className="about-trust-strip reveal-up reveal-delay-3">
                {[
                  { icon: ShieldCheck, label: t.trustHighlights[0] },
                  { icon: Phone, label: t.trustHighlights[1] },
                  { icon: Building2, label: t.trustHighlights[2] }
                ].map((item, idx) => {
                  const TIcon = item.icon;
                  return (
                    <div key={idx} className="trust-chip">
                      <TIcon className="icon-sm text-emerald-mid shrink-0" />
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </div>

              <motion.div
                className="aim-mission-grid"
                variants={gridStaggerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
              >
                <motion.div
                  className="aim-card reveal-up reveal-delay-4"
                  role="button"
                  tabIndex={0}
                  aria-label={t.aimTitle}
                  onClick={() => {
                    if (selectedCategory === null) {
                      setSelectedCategory('all');
                    }
                    scrollToJobs();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (selectedCategory === null) {
                        setSelectedCategory('all');
                      }
                      scrollToJobs();
                    }
                  }}
                  variants={cardRevealVariants}
                  whileHover={{ y: -5, transition: { type: 'spring', stiffness: 320, damping: 22 } }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="circle-icon bg-amber">
                    <Target className="icon-lg text-white" />
                  </div>
                  <h3 className="card-sub-title">{t.aimTitle}</h3>
                  <p className="card-sub-desc">{t.aimDesc}</p>
                </motion.div>

                <motion.div
                  className="mission-card reveal-up reveal-delay-5"
                  role="button"
                  tabIndex={0}
                  aria-label={t.missionTitle}
                  onClick={() => navigateToHomeSection('how-it-works-section')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigateToHomeSection('how-it-works-section');
                    }
                  }}
                  variants={cardRevealVariants}
                  whileHover={{ y: -5, transition: { type: 'spring', stiffness: 320, damping: 22 } }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="circle-icon bg-emerald">
                    <Compass className="icon-lg text-white" />
                  </div>
                  <h3 className="card-sub-title">{t.missionTitle}</h3>
                  <p className="card-sub-desc">{t.missionDesc}</p>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
      )}

      {activePageSection === 'home' && (
      <>
      {/* LIVE INTERACTIVE JOB RESULTS SECTION - ONLY RENDERED WHEN A CATEGORY IS CLICKED */}
      {selectedCategory !== null && (
        <section id="live-jobs-section" className="jobs-section">
        <div className="jobs-header">
          <div>
            <h2 className="jobs-main-title">{t.liveJobsTitle}</h2>
            <p className="jobs-sub-info">
              {t.showingLabel} <span className="highlight-count">{filteredJobs.length}</span> {t.verifiedJobsLabel}
              {selectedCategory !== 'all' && (
                <span>
                  {' '}
                  {t.inLabel}{' '}
                  <strong>{t.categories[selectedCategory] || CATEGORIES.find((c) => c.id === selectedCategory)?.name || selectedCategory}</strong>
                </span>
              )}
            </p>
          </div>

          <div className="jobs-header-actions">
            <button
              type="button"
              onClick={handleBackToWebsite}
              className="btn-back-website"
            >
              {t.backToWebsite}
            </button>
            {(searchQuery || cityQuery || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCityQuery('');
                  setSelectedCategory('all');
                }}
                className="btn-reset-filters"
              >
                {t.resetFilters}
              </button>
            )}
          </div>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="empty-jobs-box">
            <p className="empty-title">{t.noJobsTitle}</p>
            <p className="empty-desc">{t.noJobsDesc}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCityQuery('');
                setSelectedCategory('all');
              }}
              className="btn-show-all"
            >
              {t.showAllJobs}
            </button>
          </div>
        ) : (
          <div className="jobs-grid">
            {filteredJobs.map((job, index) => (
              <JobCard
                key={job.id}
                job={job}
                isApplied={appliedJobIds.includes(job.id)}
                isSaved={savedJobIds.includes(job.id)}
                onApply={handleApplyJob}
                onToggleSave={handleToggleSaveJob}
                WatermarkIcon={JOB_CARD_WATERMARKS[index % JOB_CARD_WATERMARKS.length]}
                applyLabel={t.applyNow}
                appliedLabel={t.applied}
                enableTilt
              />
            ))}
          </div>
        )}
        </section>
      )}

      {/* FEATURED / LATEST VERIFIED OPENINGS PREVIEW (SHOWN ON INITIAL LANDING) */}
      {selectedCategory === null && (
        <section className="cs-featured-section" data-scroll-reveal>
          <div className="cs-section-container">
            <div className="cs-section-head">
              <div>
                <span className="cs-eyebrow-badge">
                  <Sparkles className="icon-xs" /> {t.featuredBadge}
                </span>
                <h2 className="cs-section-title">{t.featuredTitle}</h2>
                <p className="cs-section-sub">{t.featuredSub}</p>
              </div>
              <button
                type="button"
                onClick={openAllJobsPage}
                className="cs-btn-outline-primary"
              >
                <span>{t.viewAllJobsBtn} ({localizedJobs.length})</span>
                <ArrowRight className="icon-sm" />
              </button>
            </div>

            <motion.div
              className="cs-featured-grid"
              variants={gridStaggerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
            >
              {featuredJobs.map((job, index) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isApplied={appliedJobIds.includes(job.id)}
                  isSaved={savedJobIds.includes(job.id)}
                  onApply={handleApplyJob}
                  onToggleSave={handleToggleSaveJob}
                  WatermarkIcon={JOB_CARD_WATERMARKS[index % JOB_CARD_WATERMARKS.length]}
                  applyLabel={t.applyNow}
                  appliedLabel={t.applied}
                  enableTilt
                />
              ))}
            </motion.div>
          </div>
        </section>
      )}

      {/* JOB CATEGORIES SECTION — BUILT FROM LIVE FIELDS, JOBS & COMPANIES */}
      <section id="categories-section" className="cs-categories-section" data-scroll-reveal>
        <div className="cs-section-container">
          <div className="cs-section-center">
            <span className="cs-eyebrow-badge">
              <Briefcase className="icon-xs" /> {t.catBadge}
            </span>
            <h2 className="cs-section-title">{t.catTitle}</h2>
            <p className="cs-section-sub">{t.catSub}</p>
          </div>

          <div className="cs-categories-marquee">
            <div className="cs-categories-marquee-track">
              {[false, true].map((isDuplicate) => (
                <div
                  key={isDuplicate ? 'dup' : 'main'}
                  className="cs-categories-marquee-set"
                  aria-hidden={isDuplicate || undefined}
                >
                  {CATEGORIES.map((cat) => {
                    const CatIcon = cat.icon;
                    const categoryJobs = jobs.filter((j) => j.category === cat.id);
                    const categoryCompanies = companies.filter(
                      (c) => getCompanyDomainCategory(c) === cat.id
                    );
                    const isSelected = selectedCategory === cat.id;
                    const sampleCompanies = categoryCompanies
                      .slice(0, 2)
                      .map((c) => c.name)
                      .join(' • ');
                    const sampleRoles = categoryJobs
                      .slice(0, 2)
                      .map((j) => j.title)
                      .join(' • ');

                    return (
                      <motion.button
                        key={`${isDuplicate ? 'dup' : 'main'}-${cat.id}`}
                        type="button"
                        tabIndex={isDuplicate ? -1 : undefined}
                        onClick={() => openAllJobsPage(cat.id)}
                        className={`cs-cat-card ${isSelected ? 'is-selected' : ''}`}
                        whileHover={{ y: -6, transition: { type: 'spring', stiffness: 320, damping: 22 } }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="cs-cat-card-top">
                          <span className={`cs-cat-icon-box ${cat.colorClass}`}>
                            <CatIcon className="icon-md" />
                          </span>
                          <span className="cs-cat-count-pill">
                            {categoryJobs.length} {t.openingsLabel} • {categoryCompanies.length} Cos
                          </span>
                        </div>
                        <div className="cs-cat-title">
                          {t.categories[cat.id] || cat.name}
                        </div>
                        {(sampleCompanies || sampleRoles) && (
                          <div className="cs-cat-sample">{sampleCompanies || sampleRoles}</div>
                        )}
                        <div className="cs-cat-footer">
                          <span>{isSelected ? 'Selected • Clear Filter' : 'Explore Jobs & Companies'}</span>
                          <ArrowRight className="icon-xs" />
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      </>
      )}

      {/* HOW IT WORKS — 3-STEP PROCESS */}
      {(activePageSection === 'home' || activePageSection === 'how-it-works') && (
      <section id="how-it-works-section" className={`cs-how-section ${activePageSection === 'how-it-works' ? 'is-visible' : ''}`} data-scroll-reveal>
        <div className="cs-section-container">
          <div className="cs-section-center">
            <span className="cs-eyebrow-badge">{t.howBadge}</span>
            <h2 className="cs-section-title">{t.howTitle}</h2>
            <p className="cs-section-sub">{t.howSub}</p>

            <div className="cs-role-toggle" role="tablist" aria-label="How it works role switch">
              <button
                type="button"
                role="tab"
                aria-selected={howItWorksRole === 'worker'}
                onClick={() => setHowItWorksRole('worker')}
                className={`cs-role-toggle-btn ${howItWorksRole === 'worker' ? 'is-active' : ''}`}
              >
                {howItWorksRole === 'worker' && (
                  <motion.span
                    layoutId="howItWorksActivePill"
                    className="cs-role-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="cs-role-toggle-label">{t.howSeekerTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={howItWorksRole === 'employer'}
                onClick={() => setHowItWorksRole('employer')}
                className={`cs-role-toggle-btn ${howItWorksRole === 'employer' ? 'is-active' : ''}`}
              >
                {howItWorksRole === 'employer' && (
                  <motion.span
                    layoutId="howItWorksActivePill"
                    className="cs-role-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="cs-role-toggle-label">{t.howEmployerTab}</span>
              </button>
            </div>
          </div>

          <motion.div
            key={howItWorksRole}
            className="cs-steps-grid"
            variants={gridStaggerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
          >
            {(howItWorksRole === 'worker' ? t.howStepsSeeker : t.howStepsEmployer).map((item, idx) => {
              const stepIcons =
                howItWorksRole === 'worker' ? [Search, Send, Phone] : [ShieldCheck, PlusCircle, Users];
              const StepIcon = stepIcons[idx] || Search;
              return (
                <motion.div
                  key={item.step}
                  className="cs-step-card"
                  variants={cardRevealVariants}
                  whileHover={{ y: -6, transition: { type: 'spring', stiffness: 320, damping: 22 } }}
                >
                  <div className="cs-step-top">
                    <span className="cs-step-num">{item.step}</span>
                    <div className="cs-step-icon">
                      <StepIcon className="icon-md" />
                    </div>
                  </div>
                  <h3 className="cs-step-title">{item.title}</h3>
                  <p className="cs-step-desc">{item.desc}</p>
                  {idx < 2 && (
                    <span className="cs-step-connector" aria-hidden="true">
                      <ArrowRight className="icon-xs" />
                    </span>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>
      )}

      {activePageSection === 'home' && (
      <>
      {/* REGIONAL HIRING HUBS */}
      <section className="cs-hubs-section" data-scroll-reveal>
        <div className="cs-section-container">
          <div className="cs-section-center">
            <span className="cs-eyebrow-badge">{t.hubsBadge}</span>
            <h2 className="cs-section-title">{t.hubsTitle}</h2>
            <p className="cs-section-sub">{t.hubsSub}</p>
          </div>

          <MaharashtraHubsMapGraphic />

          <motion.div
            className="cs-hubs-grid"
            variants={gridStaggerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
          >
            {hubCities.map((hub) => (
              <motion.button
                key={hub.name}
                type="button"
                onClick={() => handleQuickFilterChip({ query: '', city: hub.name })}
                className="cs-hub-card"
                variants={cardRevealVariants}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              >
                <div className="cs-hub-icon">
                  <MapPin className="icon-md" />
                </div>
                <div className="cs-hub-info">
                  <div className="cs-hub-name">{hub.name}</div>
                  <div className="cs-hub-sub">{t.hubSubtitles?.[hub.name] || hub.subtitle}</div>
                </div>
                <span className="cs-hub-count">{hub.count} {t.openingsLabel}</span>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>

      <SectionWaveDivider fill="#faf5ff" />

      {/* FAQ ACCORDION SECTION */}
      <section className="cs-faq-section" data-scroll-reveal>
        <div className="cs-section-container cs-faq-container">
          <div className="cs-section-center">
            <span className="cs-eyebrow-badge">
              <HelpCircle className="icon-xs" /> {t.faqBadge}
            </span>
            <h2 className="cs-section-title">{t.faqTitle}</h2>
            <p className="cs-section-sub">{t.faqSub}</p>
          </div>

          <motion.div
            className="cs-faq-list"
            variants={gridStaggerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {t.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <motion.div
                  key={idx}
                  className={`cs-faq-item ${isOpen ? 'is-open' : ''}`}
                  variants={cardRevealVariants}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="cs-faq-trigger"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <motion.span
                      className="cs-faq-chevron-wrap"
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.24, ease: MOTION_EASE }}
                      style={{ display: 'inline-flex' }}
                    >
                      <ChevronDown className={`icon-sm cs-faq-chevron ${isOpen ? 'is-rotated' : ''}`} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: MOTION_EASE }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div className="cs-faq-answer">{faq.a}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>
      </>
      )}

      {/* CONTACT SECTION */}
      {(activePageSection === 'home' || activePageSection === 'contact') && (
        <section
          id="contact-section"
          data-scroll-reveal
          className={`cs-contact-section ${activePageSection === 'contact' ? 'is-visible' : ''}`}
        >
          <div className="cs-contact-ambient-orb cs-contact-orb-1" aria-hidden="true" />
          <div className="cs-contact-ambient-orb cs-contact-orb-2" aria-hidden="true" />
          <div className="cs-section-container">
            <motion.div
              className="cs-section-center"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: MOTION_EASE }}
            >
              <span className="cs-eyebrow-badge cs-contact-badge-pulse">{t.contactSectionBadge}</span>
              <h2 className="cs-section-title">{t.contactSectionTitle}</h2>
              <p className="cs-section-sub">{t.contactSectionSub}</p>
            </motion.div>

            <div className="cs-contact-grid">
              <motion.div
                className="cs-contact-info-stack"
                variants={gridStaggerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
              >
                <motion.div
                  className="cs-contact-info-card"
                  variants={cardRevealVariants}
                  whileHover={{ x: 6, y: -2 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                >
                  <div className="cs-contact-icon-wrap">
                    <Phone className="icon-md" />
                  </div>
                  <div className="cs-contact-info-body">
                    <span className="cs-contact-info-label">{t.contactPhoneLabel}</span>
                    <a href="tel:+912067894500" className="cs-contact-info-value">
                      {t.contactPhoneValue}
                    </a>
                    <p className="cs-contact-info-meta">{t.contactPhoneHours}</p>
                  </div>
                </motion.div>

                <motion.div
                  className="cs-contact-info-card"
                  variants={cardRevealVariants}
                  whileHover={{ x: 6, y: -2 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                >
                  <div className="cs-contact-icon-wrap">
                    <Mail className="icon-md" />
                  </div>
                  <div className="cs-contact-info-body">
                    <span className="cs-contact-info-label">{t.contactEmailLabel}</span>
                    <a href="mailto:support@careersetu.in" className="cs-contact-info-value">
                      {t.contactEmailValue}
                    </a>
                    <p className="cs-contact-info-meta">{t.contactEmailHours}</p>
                  </div>
                </motion.div>

                <motion.div
                  className="cs-contact-info-card"
                  variants={cardRevealVariants}
                  whileHover={{ x: 6, y: -2 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                >
                  <div className="cs-contact-icon-wrap">
                    <MapPin className="icon-md" />
                  </div>
                  <div className="cs-contact-info-body">
                    <span className="cs-contact-info-label">{t.contactAddressLabel}</span>
                    <p className="cs-contact-info-value">{t.contactAddressValue}</p>
                    <p className="cs-contact-info-meta">{t.contactAddressNote}</p>
                  </div>
                </motion.div>

                <motion.div
                  className="cs-contact-trust-pill"
                  variants={cardRevealVariants}
                  whileHover={{ scale: 1.015 }}
                >
                  <ShieldCheck className="icon-sm shrink-0 cs-contact-shield-pulse" />
                  <span>{t.contactTrustNote}</span>
                </motion.div>
              </motion.div>

              <motion.div
                className="cs-contact-form-card"
                initial={{ opacity: 0, y: 24, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: MOTION_EASE }}
              >
                <div className="cs-contact-form-accent" aria-hidden="true" />
                <div className="cs-contact-form-head">
                  <div className="cs-contact-form-badge-icon">
                    <Send className="icon-sm" />
                  </div>
                  <div>
                    <h3 className="cs-contact-form-title">{t.contactFormTitle}</h3>
                    <p className="cs-contact-form-sub">{t.contactFormSub}</p>
                  </div>
                </div>

                <form onSubmit={handleContactSubmit} className="cs-contact-main-form">
                  <div className="cs-contact-field">
                    <label htmlFor="contact-page-name" className="cs-contact-field-label">
                      {t.contactNameLabel}
                    </label>
                    <input
                      id="contact-page-name"
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => setContactForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder={t.contactNamePlaceholder}
                      className="cs-contact-field-input"
                    />
                  </div>

                  <div className="cs-contact-field">
                    <label htmlFor="contact-page-phone" className="cs-contact-field-label">
                      {t.contactPhoneInputLabel}
                    </label>
                    <input
                      id="contact-page-phone"
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder={t.contactPhonePlaceholder}
                      className="cs-contact-field-input"
                    />
                  </div>

                  <div className="cs-contact-field">
                    <label htmlFor="contact-page-message" className="cs-contact-field-label">
                      {t.contactMessageLabel}
                    </label>
                    <textarea
                      id="contact-page-message"
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm((prev) => ({ ...prev, message: e.target.value }))}
                      placeholder={t.contactMessagePlaceholder}
                      className="cs-contact-field-input cs-contact-field-textarea"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    className="cs-contact-main-submit-btn cs-shimmer-btn"
                    whileHover={{ scale: 1.018, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  >
                    <Send className="icon-sm cs-send-fly-icon" />
                    <span>{t.contactSubmitBtn}</span>
                  </motion.button>
                </form>
              </motion.div>
            </div>
          </div>
        </section>
      )}
        </main>
      )}
      </ErrorBoundary>

      {/* STICKY MOBILE BOTTOM ACTION BAR */}
      {!isAnyDashboardOpen && (
        <div className="cs-mobile-sticky-bar" aria-label="Quick mobile actions">
          <button
            type="button"
            onClick={() => openCategoryFromFooter('all')}
            className="cs-mobile-sticky-btn is-primary"
          >
            <Search className="icon-sm" />
            <span>{t.browseJobsBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleOpenEmployerPostJob}
            className="cs-mobile-sticky-btn is-secondary"
          >
            <PlusCircle className="icon-sm" />
            <span>{t.postJobCta}</span>
          </button>
        </div>
      )}

      {/* FOOTER SECTION */}
      <footer id="footer-contact" data-scroll-reveal className="footer">
        <div className="footer-main">
          <motion.div
            className="footer-grid"
            variants={gridStaggerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {/* Column 1: Brand & Trust Badge */}
            <motion.div className="footer-brand-col reveal-up reveal-delay-1" variants={cardRevealVariants}>
              <div className="footer-brand-wrap">
                <a
                  href="#top"
                  className="logo-link footer-logo-link"
                  aria-label="CareerSetu - Back to top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <BrandLogo lightText={true} tagline="WORK • HIRE • GROW" />
                </a>
              </div>
              <p className="footer-desc">{t.footerDesc}</p>
              <div className="footer-trust-badge">
                <ShieldCheck className="icon-sm text-amber shrink-0" />
                <span>{t.footerTrustBadge}</span>
              </div>
            </motion.div>

            {/* Column 2: Quick Links */}
            <motion.div className="footer-col reveal-up reveal-delay-2" variants={cardRevealVariants}>
              <h4 className="footer-heading">{t.quickLinksTitle}</h4>
              <ul className="footer-list">
                <li>
                  <a
                    href="#top"
                    className="footer-nav-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToSection('top');
                    }}
                  >
                    {t.navHome}
                  </a>
                </li>
                <li>
                  <a
                    href="#about-section"
                    className="footer-nav-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToSection('about-section');
                    }}
                  >
                    {t.navAbout}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openCategoryFromFooter('all')}
                    className="footer-nav-btn"
                  >
                    {t.navJobs}
                  </button>
                </li>
                <li>
                  <a
                    href="#footer-contact"
                    className="footer-nav-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToSection('footer-contact');
                    }}
                  >
                    {t.navContact}
                  </a>
                </li>
              </ul>
            </motion.div>

            {/* Column 3: Popular Categories */}
            <motion.div className="footer-col reveal-up reveal-delay-3" variants={cardRevealVariants}>
              <h4 className="footer-heading">{t.popularCategoriesTitle}</h4>
              <ul className="footer-list">
                {['transport', 'electrician', 'office', 'factory', 'it'].map((catId) => (
                  <li key={catId}>
                    <button
                      type="button"
                      onClick={() => openCategoryFromFooter(catId)}
                      className="footer-nav-btn"
                    >
                      {t.categories[catId]}
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Column 4: WhatsApp Job Alerts & Maharashtra Cities */}
            <motion.div className="footer-col reveal-up reveal-delay-4" variants={cardRevealVariants}>
              <h4 className="footer-heading">{t.whatsappTitle}</h4>
              <p className="footer-alert-sub">{t.whatsappSub}</p>
              <form onSubmit={handleWhatsAppSubmit} className="whatsapp-form">
                <input
                  type="tel"
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  placeholder={t.whatsappPlaceholder}
                  aria-label={t.whatsappTitle}
                  className="whatsapp-input"
                />
                <motion.button
                  type="submit"
                  className="btn-whatsapp btn-whatsapp-icon cs-shimmer-btn"
                  aria-label={t.whatsappBtn}
                  title={t.whatsappBtn}
                  whileHover={{ scale: 1.06, y: -1 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                  </svg>
                </motion.button>
              </form>

              <motion.div
                className="cs-footer-contact-box"
                whileHover={{ y: -2 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              >
                <div className="cs-footer-contact-header">
                  <Mail className="icon-xs" />
                  <span>{t.contactFormTitle}</span>
                </div>
                <form onSubmit={handleContactSubmit} className="cs-footer-contact-form">
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder={t.contactNamePlaceholder}
                    aria-label="Contact Name"
                    className="cs-contact-input"
                  />
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder={t.contactPhonePlaceholder}
                    aria-label="Contact Mobile Number"
                    className="cs-contact-input"
                  />
                  <input
                    type="text"
                    value={contactForm.message}
                    onChange={(e) => setContactForm((prev) => ({ ...prev, message: e.target.value }))}
                    placeholder={t.contactMessagePlaceholder}
                    aria-label="Contact Message"
                    className="cs-contact-input cs-contact-input-full"
                  />
                  <motion.button
                    type="submit"
                    className="cs-contact-submit-btn cs-contact-submit-full cs-shimmer-btn"
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  >
                    <Send className="icon-xs cs-send-fly-icon" />
                    <span>{t.contactSubmitBtn}</span>
                  </motion.button>
                </form>
              </motion.div>

              <div className="footer-cities">
                <span className="footer-cities-label">{t.majorCitiesLabel}</span>
                <div className="footer-city-pills">
                  {['Pune', 'Mumbai', 'Nashik', 'Sangli-Miraj', 'Kolhapur'].map((city) => (
                    <motion.button
                      key={city}
                      type="button"
                      onClick={() => {
                        const targetCity = city === 'Sangli-Miraj' ? 'Sangli' : city;
                        setCityQuery(targetCity);
                        if (selectedCategory === null) {
                          setSelectedCategory('all');
                        }
                        scrollToJobs();
                      }}
                      className="footer-city-pill"
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      <MapPin className="icon-xs text-amber shrink-0" />
                      {city}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-inner">
            <div className="footer-helpline-group">
              <span className="footer-helpline-item">
                <Phone className="icon-sm text-amber shrink-0" />
                {t.directHelplineLabel}{' '}
                <a href="tel:+919823045120">+91 98230 45120</a>
              </span>
              <span className="footer-helpline-item">
                <Mail className="icon-sm text-amber shrink-0" />
                <a href="mailto:support@careersetu.in">support@careersetu.in</a>
              </span>
            </div>

            <div className="footer-bottom-right">
              <span>{t.copyright}</span>
              <button type="button" onClick={() => setInfoModal('terms')} className="footer-link-btn">
                {t.termsBtn}
              </button>
              <button type="button" onClick={() => setInfoModal('privacy')} className="footer-link-btn">
                {t.privacyBtn}
              </button>
              <a href="#top" className="scroll-top-btn" aria-label="Scroll to top">
                <ArrowUp className="icon-sm" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* APPLY JOB FORM MODAL */}
      <AnimatePresence>
      {applyModalJob && (
        <motion.div
          className="modal-backdrop cs-apply-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="modal-box cs-apply-modal"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <button
              type="button"
              onClick={() => setApplyModalJob(null)}
              className="modal-close-btn cs-apply-close"
              aria-label={t.closeBtn}
            >
              <X className="icon-md" />
            </button>

            <span className="modal-badge">{ui.applyModal.badge}</span>
            <h3 className="modal-title">{applyModalJob.title}</h3>
            <p className="modal-subtitle">
              {applyModalJob.company} • {applyModalJob.location}
            </p>

            <form onSubmit={handleApplyFormSubmit} className="modal-form cs-apply-form">
              <div className="form-group">
                <label className="form-label" htmlFor="apply-worker-name">
                  {ui.applyModal.nameLabel}
                </label>
                <input
                  id="apply-worker-name"
                  type="text"
                  required
                  value={applyForm.name}
                  onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })}
                  placeholder={ui.applyModal.namePlaceholder}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="apply-worker-experience">
                  {ui.applyModal.expLabel}
                </label>
                <input
                  id="apply-worker-experience"
                  type="text"
                  required
                  value={applyForm.experience}
                  onChange={(e) => setApplyForm({ ...applyForm, experience: e.target.value })}
                  placeholder={ui.applyModal.expPlaceholder}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="apply-worker-previous-work">
                  {ui.applyModal.prevWorkLabel}
                </label>
                <input
                  id="apply-worker-previous-work"
                  type="text"
                  required
                  value={applyForm.previousWork}
                  onChange={(e) => setApplyForm({ ...applyForm, previousWork: e.target.value })}
                  placeholder={ui.applyModal.prevWorkPlaceholder}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="apply-worker-contact">
                  {ui.applyModal.contactLabel}
                </label>
                <input
                  id="apply-worker-contact"
                  type="text"
                  required
                  value={applyForm.contact}
                  onChange={(e) => setApplyForm({ ...applyForm, contact: e.target.value })}
                  placeholder={ui.applyModal.contactPlaceholder}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="apply-worker-address">
                  {ui.applyModal.addressLabel}
                </label>
                <input
                  id="apply-worker-address"
                  type="text"
                  required
                  value={applyForm.address}
                  onChange={(e) => setApplyForm({ ...applyForm, address: e.target.value })}
                  placeholder={ui.applyModal.addressPlaceholder}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="apply-worker-resume">
                  {ui.applyModal.resumeLabel}
                </label>
                <input
                  id="apply-worker-resume"
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setApplyForm((prev) => ({ ...prev, resume: file.name }));
                    }
                  }}
                  className="form-input"
                />
                {applyForm.resume && (
                  <p className="cs-dash-filter-meta">
                    {ui.applyModal.selectedLabel} {applyForm.resume}
                  </p>
                )}
              </div>

              <button type="submit" className="btn-modal-submit cs-apply-submit">
                <Send className="icon-sm" />
                <span>{ui.applyModal.submitBtn}</span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* ROLE LOGIN / REGISTER MODAL */}
      <AnimatePresence>
      {authModal.open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            onClick={() => {
              setAuthModal({ ...authModal, open: false });
              setAuthError('');
              setAuthSuccess('');
              if (authModal.role === 'admin' && !adminUser) {
                resetAdminUrlToRoot();
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="modal-home-btn"
            aria-label={t.navHome}
          >
            <Home className="icon-md" />
          </button>

          <motion.div
            className={`modal-box modal-box-portal ${(authModal.role === 'employer' || authModal.role === 'worker') && authMode === 'register' ? 'is-register-no-scroll' : ''}`}
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
          >
            <div className={`modal-box-inner cs-auth-box-inner ${(authModal.role === 'employer' || authModal.role === 'worker') && authMode === 'register' ? 'is-register-no-scroll' : ''}`}>
              <div className="cs-auth-top-accent" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  setAuthModal({ ...authModal, open: false });
                  setAuthError('');
                  if (authModal.role === 'admin' && !adminUser) {
                    resetAdminUrlToRoot();
                  }
                }}
                className="modal-close-btn"
                aria-label={t.closeBtn}
              >
                <X className="icon-md" />
              </button>

              <div className="modal-brand-wrap">
                <div className="modal-brand-lockup">
                  <div className="modal-brand-halo" aria-hidden="true">
                    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 27H35" stroke="#1E3A8A" strokeWidth="2.4" strokeLinecap="round" />
                      <path d="M12 12V29M28 12V29" stroke="#1E40AF" strokeWidth="2.6" strokeLinecap="round" />
                      <path d="M5 24C8.5 22 10.5 17 12 12C15.5 19.5 24.5 19.5 28 12C29.5 17 31.5 22 35 24" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M16 17.5V27M20 18.2V27M24 17.5V27" stroke="#3B82F6" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="modal-brand-text">
                    <span className="modal-brand-name">CareerSetu</span>
                    <span className="modal-brand-tagline">{t.tagline}</span>
                  </div>
                </div>
              </div>

              <div className="modal-header-center">
                <span className="modal-badge">{t.modalBadge}</span>
                <div className="modal-title-row">
                  <span className={`modal-role-icon ${authModal.role === 'admin' ? 'is-admin' : ''}`} aria-hidden="true">
                    {authModal.role === 'admin' ? (
                      <ShieldCheck className="icon-sm" />
                    ) : authModal.role === 'employer' ? (
                      <Building2 className="icon-sm" />
                    ) : (
                      <Users className="icon-sm" />
                    )}
                  </span>
                  <h3 className="modal-title">{t.loginRoles[authModal.role]}</h3>
                </div>
                <p className="modal-subtitle">
                  {authMode === 'login' ? t.modalSubtitle : t.modalRegisterSubtitle}
                </p>
              </div>

              {/* SEGMENTED LOGIN / REGISTER TABS */}
              <div className="auth-tabs cs-auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'login'}
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  className={`auth-tab-btn cs-auth-tab-btn ${authMode === 'login' ? 'active' : ''}`}
                >
                  {authMode === 'login' && (
                    <motion.span
                      layoutId="authTabActivePill"
                      className="cs-auth-tab-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="cs-auth-tab-content">
                    {authMode === 'login' ? <span className="auth-tab-check" aria-hidden="true">✓</span> : <User className="icon-sm" />}
                    <span>{t.loginTab}</span>
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'register'}
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  className={`auth-tab-btn cs-auth-tab-btn ${authMode === 'register' ? 'active' : ''}`}
                >
                  {authMode === 'register' && (
                    <motion.span
                      layoutId="authTabActivePill"
                      className="cs-auth-tab-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="cs-auth-tab-content">
                    {authMode === 'register' ? <span className="auth-tab-check" aria-hidden="true">✓</span> : <UserPlus className="icon-sm" />}
                    <span>{t.registerTab}</span>
                  </span>
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="modal-form" autoComplete="off">
                <AnimatePresence initial={false} mode="popLayout">
                  {authMode === 'register' && (
                    <motion.div
                      key="auth-register-name"
                      className="form-group"
                      initial={{ opacity: 0, height: 0, y: -8 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: MOTION_EASE }}
                      style={{ overflow: 'hidden' }}
                    >
                      <label className="form-label">{t.formLabels.fullName}</label>
                      <div className="modal-input-wrap">
                        <User className="modal-input-icon" />
                        <input
                          type="text"
                          required
                          autoComplete="off"
                          value={authForm.name}
                          onChange={(e) => {
                            setAuthForm({ ...authForm, name: e.target.value });
                            if (authError) setAuthError('');
                          }}
                          placeholder={t.formPlaceholders.fullName}
                          className="modal-input has-left-icon"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="form-group">
                  <label className="form-label">{t.emailOrMobileLabel}</label>
                  <div className="modal-input-wrap">
                    <Mail className="modal-input-icon" />
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={authForm.emailOrMobile}
                      onChange={(e) => {
                        setAuthForm({ ...authForm, emailOrMobile: e.target.value });
                        if (authError) setAuthError('');
                      }}
                      placeholder={t.emailOrMobilePlaceholder}
                      className="modal-input has-left-icon"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <div className="form-label-row">
                    <label className="form-label">{t.passwordLabel}</label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => showNotification(t.forgotPasswordSent)}
                        className="forgot-link-btn"
                      >
                        {t.forgotPassword}
                      </button>
                    )}
                  </div>
                  <div className="modal-input-wrap">
                    <Lock className="modal-input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={authForm.password}
                      onChange={(e) => {
                        setAuthForm({ ...authForm, password: e.target.value });
                        if (authError) setAuthError('');
                      }}
                      placeholder={t.passwordPlaceholder}
                      className="modal-input has-left-icon has-right-icon"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="password-toggle-btn"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="icon-sm" /> : <Eye className="icon-sm" />}
                    </button>
                  </div>
                </div>

                {authMode === 'login' && (
                  <label className="remember-row">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="remember-checkbox"
                    />
                    <span>{t.rememberMe}</span>
                  </label>
                )}

                {authSuccess && (
                  <div className="cs-emp-publish-notice" role="status">
                    {authSuccess}
                  </div>
                )}

                {authError && (
                  <p className="company-form-error" role="alert">
                    {authError}
                  </p>
                )}

                <motion.button
                  type="submit"
                  className={`btn-modal-submit cs-shimmer-btn ${authModal.role === 'admin' ? 'is-admin' : ''}`}
                  whileHover={{ scale: 1.018, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                >
                  <LogIn className="icon-sm" />
                  <span>{authMode === 'login' ? t.signInBtn : t.createAccountBtn}</span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={() => handleLogout(authModal.role)}
                  className="btn-modal-logout"
                  whileHover={{ scale: 1.012, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                >
                  <LogOut className="icon-sm" />
                  <span>{t.logoutBtn}</span>
                </motion.button>
              </form>

              <div className="modal-switch-footer">
                <span>{authMode === 'login' ? t.noAccountText : t.hasAccountText}</span>{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'));
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  className="modal-switch-link"
                >
                  {authMode === 'login' ? t.registerTab : t.loginTab}
                </button>
              </div>

              <div className="modal-trust-note">
                {authModal.role === 'admin'
                  ? '🔒 Encrypted Session • Authorized Personnel Only'
                  : authModal.role === 'employer'
                    ? '✓ Instant Candidate Verification Active'
                    : '✓ Candidate Profile & Instant Application'}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* TERMS / PRIVACY INFO MODAL */}
      {infoModal && (
        <div className="modal-backdrop">
          <div className="modal-box modal-box-lg">
            <button type="button" onClick={() => setInfoModal(null)} className="modal-close-btn">
              <X className="icon-md" />
            </button>
            <h3 className="info-modal-title">
              {infoModal === 'terms' ? t.termsTitle : t.privacyTitle}
            </h3>
            <p className="info-modal-text">{t.infoModalText}</p>
            <button type="button" onClick={() => setInfoModal(null)} className="btn-info-close">
              {t.closeBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}