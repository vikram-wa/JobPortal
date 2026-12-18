import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Phone,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  X
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import JobCard from './JobCard';
import { getUserContact, getUserDisplayName } from './userDisplay';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_LANGUAGES = [{ code: 'en', label: 'English' }];
const QUICK_CITIES = ['All', 'Pune', 'Mumbai', 'Sangli', 'Kolhapur', 'Nashik'];
const SAVED_JOBS_STORAGE_KEY = 'careersetu-saved-jobs';
const APPLICATIONS_STORAGE_KEY = 'careersetu-job-applications';
const WORKER_PROFILE_PREFIX = 'careersetu-worker-profile';

function getWorkerProfileStorageKey(user) {
  const userKey = (user?.emailOrMobile || user?.phone || user?.name || 'guest')
    .trim()
    .toLowerCase();
  return `${WORKER_PROFILE_PREFIX}:${userKey}`;
}

function loadWorkerProfileForUser(user) {
  const fallbackName = getUserDisplayName(user, 'Job Seeker');
  const fallbackContact = getUserContact(user);
  const fallback = {
    name: fallbackName,
    experience: '',
    previousWork: '',
    contact: fallbackContact,
    address: user?.address || '',
    skills: '',
    resume: ''
  };
  try {
    const raw = window.localStorage.getItem(getWorkerProfileStorageKey(user));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const savedName =
      typeof parsed?.name === 'string' && !parsed.name.includes('@') ? parsed.name : '';
    const savedContact =
      typeof parsed?.contact === 'string' && !parsed.contact.includes('@')
        ? parsed.contact
        : fallbackContact;
    return {
      name: savedName || fallback.name,
      experience: parsed?.experience || '',
      previousWork: parsed?.previousWork || '',
      contact: savedContact || fallback.contact,
      address: parsed?.address || fallback.address,
      skills: parsed?.skills || '',
      resume: parsed?.resume || ''
    };
  } catch {
    return fallback;
  }
}

const STATUS_BADGE_CLASS = {
  Applied: 'cs-status-badge cs-status-applied',
  Pending: 'cs-status-badge cs-status-pending',
  Shortlisted: 'cs-status-badge cs-status-shortlisted',
  Interview: 'cs-status-badge cs-status-interview',
  'Interview Scheduled': 'cs-status-badge cs-status-interview',
  Selected: 'cs-status-badge cs-status-selected',
  Rejected: 'cs-status-badge cs-status-rejected'
};

function getInitials(name) {
  const parts = (name || 'JS').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function JobSeekerDashboard(props) {
  if (!props.loggedInUser || props.loggedInUser.role !== 'worker') {
    return null;
  }
  return <JobSeekerDashboardContent {...props} />;
}

function JobSeekerDashboardContent({
  jobs = [],
  applications = [],
  jobApplications,
  savedJobIds: savedJobIdsProp,
  onToggleSaveJob,
  loggedInUser,
  lang = 'en',
  languages = DEFAULT_LANGUAGES,
  activeLanguage = null,
  onLanguageChange,
  onApplyJob,
  onDeleteApplication,
  onSaveProfile,
  onLogout,
  onBackToWebsite
}) {
  const { ui, setLang: setGlobalLang } = useLanguage(lang);
  const wp = ui.workerPanel;
  const [activeNav, setActiveNav] = useState('dashboard');
  const [selectedCity, setSelectedCity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState('idle');
  const [autoSavedAt, setAutoSavedAt] = useState('');
  const autoSaveTimerRef = useRef(null);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const currentLanguage =
    activeLanguage ||
    languages.find((item) => item.code === lang) ||
    languages[0] ||
    DEFAULT_LANGUAGES[0];

  const [localSavedIds, setLocalSavedIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem(SAVED_JOBS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [localApplications, setLocalApplications] = useState(() => {
    try {
      const saved = window.localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const userStorageKey = useMemo(() => getWorkerProfileStorageKey(loggedInUser), [loggedInUser]);
  const prevStorageKeyRef = useRef(userStorageKey);
  const [profile, setProfile] = useState(() => loadWorkerProfileForUser(loggedInUser));

  useEffect(() => {
    if (prevStorageKeyRef.current !== userStorageKey) {
      prevStorageKeyRef.current = userStorageKey;
      setProfile(loadWorkerProfileForUser(loggedInUser));
      setAutoSaveStatus('idle');
    }
  }, [userStorageKey, loggedInUser]);

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  const savedIds = savedJobIdsProp !== undefined ? savedJobIdsProp : localSavedIds;
  const effectiveApplications =
    jobApplications !== undefined ? jobApplications : applications.length > 0 ? applications : localApplications;

  const myApplications = useMemo(() => {
    const contact = (loggedInUser?.emailOrMobile || '').trim().toLowerCase();
    const phone = (loggedInUser?.phone || '').trim().toLowerCase();
    const userName = (loggedInUser?.name || '').trim().toLowerCase();
    return effectiveApplications.filter((app) => {
      const appContact = (app.workerContact || app.applicantContact || '').trim().toLowerCase();
      const appName = (app.workerName || app.applicantName || '').trim().toLowerCase();
      if (contact && appContact === contact) return true;
      if (phone && appContact === phone) return true;
      if (userName && appName === userName) return true;
      return false;
    });
  }, [effectiveApplications, loggedInUser]);

  const appliedJobIds = useMemo(
    () => new Set(myApplications.map((app) => app.jobId)),
    [myApplications]
  );

  const savedJobs = useMemo(
    () => jobs.filter((job) => savedIds.includes(job.id)),
    [jobs, savedIds]
  );

  const interviewsScheduledCount = useMemo(
    () =>
      myApplications.filter(
        (app) => app.status === 'Interview' || app.status === 'Interview Scheduled'
      ).length,
    [myApplications]
  );

  const profileScore = useMemo(() => {
    let score = 20;
    if (profile.name?.trim()) score += 15;
    if (profile.contact?.trim()) score += 15;
    if (profile.address?.trim()) score += 15;
    if (profile.experience?.trim()) score += 10;
    if (profile.previousWork?.trim() || profile.skills?.trim()) score += 10;
    if (profile.resume?.trim()) score += 15;
    return Math.min(score, 100);
  }, [profile]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const cityOk =
        selectedCity === 'All' ||
        (job.location || '').toLowerCase().includes(selectedCity.toLowerCase());
      const queryOk =
        !q ||
        (job.title || '').toLowerCase().includes(q) ||
        (job.company || '').toLowerCase().includes(q) ||
        (job.location || '').toLowerCase().includes(q);
      return cityOk && queryOk;
    });
  }, [jobs, searchQuery, selectedCity]);

  const handleToggleSave = (jobId) => {
    if (onToggleSaveJob) {
      onToggleSaveJob(jobId);
      return;
    }
    setLocalSavedIds((prev) => {
      const updated = prev.includes(jobId)
        ? prev.filter((id) => id !== jobId)
        : [jobId, ...prev];
      try {
        window.localStorage.setItem(SAVED_JOBS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleApply = (job) => {
    if (onApplyJob) {
      onApplyJob(job, profile);
      return;
    }
    if (appliedJobIds.has(job.id)) return;
    const record = {
      id: Date.now(),
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      applicantName: profile.name || getUserDisplayName(loggedInUser, 'Job Seeker'),
      applicantContact: profile.contact || loggedInUser?.emailOrMobile || '',
      applicantAddress: profile.address || '',
      applicantExperience: profile.experience || '',
      applicantPreviousWork: profile.previousWork || '',
      applicantResume: profile.resume || '',
      status: 'Applied',
      appliedAt: new Date().toLocaleDateString()
    };
    setLocalApplications((prev) => {
      const updated = [record, ...prev];
      try {
        window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleWithdrawApplication = (appId) => {
    if (onDeleteApplication) {
      onDeleteApplication(appId);
      return;
    }
    setLocalApplications((prev) => {
      const updated = prev.filter((item) => item.id !== appId);
      try {
        window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const persistProfile = (nextProfile, showAutoSaved = true) => {
    try {
      window.localStorage.setItem(userStorageKey, JSON.stringify(nextProfile));
    } catch {
      // ignore storage errors
    }
    if (onSaveProfile) {
      onSaveProfile(nextProfile);
    }
    if (showAutoSaved) {
      setAutoSaveStatus('saved');
      setAutoSavedAt(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = setTimeout(() => {
        setAutoSaveStatus('idle');
      }, 3000);
    }
  };

  const updateProfileField = (field, value) => {
    setProfile((prev) => {
      const nextProfile = { ...prev, [field]: value };
      persistProfile(nextProfile, true);
      return nextProfile;
    });
  };

  const handleSaveProfileForm = (e) => {
    e.preventDefault();
    persistProfile(profile, true);
    setProfileSavedNotice(true);
    setTimeout(() => setProfileSavedNotice(false), 2500);
  };

  const handleSidebarNav = (navKey) => {
    setActiveNav(navKey);
    setMobileNavOpen(false);
  };

  const displayName = profile.name || getUserDisplayName(loggedInUser, wp.roleLabel);
  const displayCity = profile.address || loggedInUser?.address || wp.cityNotSet;
  const displayMobile = profile.contact || loggedInUser?.phone || loggedInUser?.emailOrMobile || wp.notSet;
  const resumeStatusLabel = profile.resume ? `${wp.uploaded} (${profile.resume})` : wp.notUploaded;

  const renderApplicationsTable = (rows) => (
    <div className="cs-dash-table-wrap">
      <table className="cs-dash-table cs-jp-table">
        <thead>
          <tr>
            <th>{wp.colRole}</th>
            <th>{wp.colCompany}</th>
            <th>{wp.colLocation}</th>
            <th>{wp.colSalary}</th>
            <th>{wp.colAppliedDate}</th>
            <th>{wp.colStatus}</th>
            <th>{wp.colAction}</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={7} className="cs-dash-empty-row">
                <div className="cs-jp-empty-state">
                  <span className="cs-jp-empty-icon" aria-hidden="true">
                    <Briefcase className="icon-md" />
                  </span>
                  <span>{wp.emptyApps}</span>
                </div>
              </td>
            </tr>
          ) : (
            rows.map((app) => {
              const rawStatus = app.status || 'Applied';
              const displayStatus = wp.statuses[rawStatus] || rawStatus;
              return (
                <tr key={app.id}>
                  <td className="cs-dash-cell-strong">{app.jobTitle}</td>
                  <td>{app.company}</td>
                  <td>{app.location}</td>
                  <td>{app.salary || '—'}</td>
                  <td>{app.appliedAt || '—'}</td>
                  <td>
                    <span className={STATUS_BADGE_CLASS[app.status] || STATUS_BADGE_CLASS.Applied}>
                      {displayStatus}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleWithdrawApplication(app.id)}
                      className="cs-dash-btn cs-dash-btn-secondary cs-dash-btn-sm"
                    >
                      <Trash2 className="icon-xs" />
                      <span>{wp.withdrawBtn}</span>
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );

  const renderJobCards = (jobList, emptyMsg, showExploreCta = false) => (
    <div className="cs-dash-cards-grid">
      {jobList.length === 0 ? (
        <div className="cs-dash-empty-card cs-js-empty-box">
          <div className="cs-js-empty-icon" aria-hidden="true">
            {showExploreCta ? <Bookmark className="icon-lg" /> : <Search className="icon-lg" />}
          </div>
          <p className="cs-js-empty-text">{emptyMsg}</p>
          {showExploreCta && (
            <motion.button
              type="button"
              onClick={() => handleSidebarNav('explore')}
              className="cs-dash-btn cs-dash-btn-primary cs-shimmer-btn cs-js-empty-cta"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            >
              <Search className="icon-sm" />
              <span>{wp.browseNewJobsBtn}</span>
            </motion.button>
          )}
        </div>
      ) : (
        jobList.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isApplied={appliedJobIds.has(job.id)}
            isSaved={savedIds.includes(job.id)}
            onApply={handleApply}
            onToggleSave={handleToggleSave}
            applyLabel={wp.applyNowBtn}
            appliedLabel={wp.appliedBtn}
          />
        ))
      )}
    </div>
  );

  return (
    <section
      className="cs-dashboard cs-worker-panel cs-split-panel cs-admin-dashboard"
      aria-label="CareerSetu Job Seeker Dashboard"
      onClick={() => {
        if (langMenuOpen) setLangMenuOpen(false);
      }}
    >
      <div className="cs-dash-shell cs-admin-shell">
        <aside
          className={`cs-dash-sidebar cs-admin-sidebar${mobileNavOpen ? ' is-mobile-open' : ''}`}
          aria-label="Job Seeker Navigation"
          id="cs-worker-navigation"
        >
          <div className="cs-sidebar-top">
            <div className="cs-sidebar-brand cs-admin-sidebar-brand">
              <BrandLogo lightText={true} tagline="WORK • HIRE • GROW" />
            </div>

            <div className="cs-sidebar-profile" aria-label="Verified Job Seeker Profile">
              <div className="cs-sidebar-profile-head">
                <div className="cs-worker-avatar" aria-hidden="true">
                  {getInitials(displayName)}
                </div>
                <div className="cs-sidebar-profile-info">
                  <div className="cs-sidebar-profile-name">{displayName}</div>
                  <div className="cs-role-verified-pill">
                    <ShieldCheck className="icon-xs" />
                    <span>{wp.verifiedBadge}</span>
                  </div>
                </div>
              </div>
              <div className="cs-sidebar-profile-prev">
                <div className="cs-sidebar-profile-line">
                  <MapPin className="icon-xs" />
                  <span>{displayCity}</span>
                </div>
                <div className="cs-sidebar-profile-line">
                  <Phone className="icon-xs" />
                  <span>{displayMobile}</span>
                </div>
                <div className="cs-sidebar-resume-row">
                  <span className="cs-sidebar-profile-label">{wp.resumeLabel}</span>
                  <span className="cs-sidebar-resume-pill">
                    <FileText className="icon-xs" />
                    <span>{resumeStatusLabel}</span>
                  </span>
                </div>
              </div>
            </div>

            <nav className="cs-dash-nav">
              <button
                type="button"
                aria-current={activeNav === 'dashboard' ? 'page' : undefined}
                onClick={() => handleSidebarNav('dashboard')}
                className={`cs-dash-nav-item ${activeNav === 'dashboard' ? 'is-active' : ''}`}
              >
                <LayoutDashboard className="icon-sm" />
                <span>{wp.navDashboard}</span>
              </button>

              <button
                type="button"
                aria-current={activeNav === 'applied' ? 'page' : undefined}
                onClick={() => handleSidebarNav('applied')}
                className={`cs-dash-nav-item ${activeNav === 'applied' ? 'is-active' : ''}`}
              >
                <FileText className="icon-sm" />
                <span>{wp.navApplied} ({myApplications.length})</span>
              </button>

              <button
                type="button"
                aria-current={activeNav === 'saved' ? 'page' : undefined}
                onClick={() => handleSidebarNav('saved')}
                className={`cs-dash-nav-item ${activeNav === 'saved' ? 'is-active' : ''}`}
              >
                <Bookmark className="icon-sm" />
                <span>{wp.navSaved} ({savedJobs.length})</span>
              </button>

              <button
                type="button"
                aria-current={activeNav === 'explore' ? 'page' : undefined}
                onClick={() => handleSidebarNav('explore')}
                className={`cs-dash-nav-item ${activeNav === 'explore' ? 'is-active' : ''}`}
              >
                <Briefcase className="icon-sm" />
                <span>{wp.navExplore} ({jobs.length})</span>
              </button>

              <button
                type="button"
                aria-current={activeNav === 'profile' ? 'page' : undefined}
                onClick={() => handleSidebarNav('profile')}
                className={`cs-dash-nav-item ${activeNav === 'profile' ? 'is-active' : ''}`}
              >
                <UserCheck className="icon-sm" />
                <span>{wp.navProfile}</span>
              </button>
            </nav>
          </div>

          <div className="cs-dash-sidebar-footer">
            <button
              type="button"
              onClick={onLogout}
              className="cs-dash-sidebar-logout"
            >
              <LogOut className="icon-sm" />
              <span>{wp.logout}</span>
            </button>
          </div>
        </aside>

        <div className="cs-worker-right-col cs-split-right-col cs-admin-workspace">
          <header className="cs-dash-topbar cs-admin-topbar">
            <div className="cs-dash-topbar-left">
              <button
                type="button"
                className="cs-admin-mobile-menu"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileNavOpen}
                aria-controls="cs-worker-navigation"
              >
                {mobileNavOpen ? <X className="icon-sm" /> : <Menu className="icon-sm" />}
              </button>
              <span className="cs-dash-panel-title cs-admin-section-title">
                {wp.portalTitle}
              </span>
            </div>

            <div
              className="cs-dash-topbar-right cs-admin-topbar-right"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="cs-dash-user-pill cs-admin-user-pill">
                <span className="cs-dash-user-name">{displayName}</span>
                <span className="cs-dash-user-role">{wp.roleLabel}</span>
              </div>
              <button
                type="button"
                onClick={onBackToWebsite}
                className="cs-dash-btn cs-dash-btn-secondary cs-admin-back-btn"
              >
                <ArrowLeft className="icon-sm" />
                <span>{wp.backToWebsite}</span>
              </button>
              <div className="cs-admin-lang-wrap">
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((prev) => !prev)}
                  className="cs-admin-lang-btn"
                  aria-label={wp.selectLanguage}
                  aria-expanded={langMenuOpen}
                >
                  <Globe className="icon-sm cs-admin-lang-icon" />
                  <span>{currentLanguage.label}</span>
                  <span className="cs-admin-lang-dot" aria-hidden="true" />
                  <ChevronDown className={`icon-xs cs-admin-chevron ${langMenuOpen ? 'is-open' : ''}`} />
                </button>
                {langMenuOpen && (
                  <div className="cs-admin-lang-menu" role="menu">
                    {languages.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setLangMenuOpen(false);
                          if (onLanguageChange) {
                            onLanguageChange(item.code);
                          } else {
                            setGlobalLang(item.code);
                          }
                        }}
                        className={`cs-admin-lang-item ${item.code === currentLanguage.code ? 'is-active' : ''}`}
                        role="menuitem"
                      >
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="cs-dash-main">
            <div className="cs-page-corner-notif">
              <button
                type="button"
                onClick={() => {
                  if (activeNav !== 'dashboard') {
                    setActiveNav('dashboard');
                  } else if (onBackToWebsite) {
                    onBackToWebsite();
                  }
                }}
                className="cs-admin-notif-btn cs-page-notif-btn"
                aria-label="Close Page"
                title={activeNav !== 'dashboard' ? 'Back to Dashboard' : 'Back to Website'}
              >
                <X className="icon-sm" />
              </button>
            </div>
            {activeNav === 'dashboard' && (
              <>
                <motion.div
                  className="cs-kpi-grid cs-role-kpi-grid cs-jp-kpi-sticky"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.div
                    className="cs-kpi-card cs-jp-kpi-card is-blue"
                    whileHover={{ y: -4, scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  >
                    <div className="cs-kpi-icon cs-jp-kpi-icon cs-kpi-icon-blue">
                      <FileText className="icon-md" />
                    </div>
                    <div className="cs-jp-kpi-meta">
                      <div className="cs-kpi-label">{wp.kpiApplied}</div>
                      <div className="cs-kpi-value">{myApplications.length}</div>
                    </div>
                  </motion.div>
                  <motion.div
                    className="cs-kpi-card cs-jp-kpi-card is-emerald"
                    whileHover={{ y: -4, scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  >
                    <div className="cs-kpi-icon cs-jp-kpi-icon cs-kpi-icon-emerald">
                      <CalendarCheck2 className="icon-md" />
                    </div>
                    <div className="cs-jp-kpi-meta">
                      <div className="cs-kpi-label">{wp.kpiInterviews}</div>
                      <div className="cs-kpi-value">{interviewsScheduledCount}</div>
                    </div>
                  </motion.div>
                  <motion.div
                    className="cs-kpi-card cs-jp-kpi-card is-indigo"
                    whileHover={{ y: -4, scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  >
                    <div className="cs-kpi-icon cs-jp-kpi-icon cs-kpi-icon-indigo">
                      <Sparkles className="icon-md" />
                    </div>
                    <div className="cs-jp-kpi-meta">
                      <div className="cs-kpi-label">{wp.kpiScore}</div>
                      <div className="cs-kpi-value">{profileScore}%</div>
                    </div>
                  </motion.div>
                  <motion.div
                    className="cs-kpi-card cs-jp-kpi-card is-amber"
                    whileHover={{ y: -4, scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  >
                    <div className="cs-kpi-icon cs-jp-kpi-icon cs-kpi-icon-amber">
                      <Bookmark className="icon-md" />
                    </div>
                    <div className="cs-jp-kpi-meta">
                      <div className="cs-kpi-label">{wp.kpiSaved}</div>
                      <div className="cs-kpi-value">{savedJobs.length}</div>
                    </div>
                  </motion.div>
                </motion.div>

                <motion.div
                  className="cs-role-quick-actions-card cs-jp-panel-card"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div>
                    <h3 className="cs-dash-section-title">{wp.quickActionsTitle}</h3>
                    <p className="cs-dash-section-sub">{wp.quickActionsSub}</p>
                  </div>
                  <div className="cs-role-quick-actions-btns">
                    <motion.button
                      type="button"
                      onClick={() => handleSidebarNav('profile')}
                      className="cs-dash-btn cs-dash-btn-secondary cs-jp-action-btn"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <FileText className="icon-sm" />
                      <span>{wp.updateResumeBtn}</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      onClick={() => handleSidebarNav('explore')}
                      className="cs-dash-btn cs-dash-btn-primary cs-shimmer-btn cs-js-empty-cta"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Search className="icon-sm" />
                      <span>{wp.browseNewJobsBtn}</span>
                    </motion.button>
                  </div>
                </motion.div>

                <motion.div
                  className="cs-dash-section-card cs-jp-panel-card cs-jp-manage-card"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="cs-dash-section-header">
                    <div>
                      <h3 className="cs-dash-section-title">{wp.recentAppsTitle}</h3>
                      <p className="cs-dash-section-sub">{wp.recentAppsSub}</p>
                    </div>
                  </div>
                  {renderApplicationsTable(myApplications)}
                </motion.div>
              </>
            )}

            {activeNav === 'applied' && (
              <motion.div
                className="cs-dash-section-card cs-jp-panel-card cs-jp-manage-card"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="cs-dash-section-header">
                  <div>
                    <h3 className="cs-dash-section-title">{wp.appliedJobsTitle} ({myApplications.length})</h3>
                    <p className="cs-dash-section-sub">{wp.appliedJobsSub}</p>
                  </div>
                </div>
                {renderApplicationsTable(myApplications)}
              </motion.div>
            )}

            {activeNav === 'saved' && (
              <motion.div
                className="cs-dash-section-card cs-jp-panel-card cs-jp-manage-card"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="cs-dash-section-header">
                  <div>
                    <h3 className="cs-dash-section-title">{wp.savedJobsTitle} ({savedJobs.length})</h3>
                    <p className="cs-dash-section-sub">{wp.savedJobsSub}</p>
                  </div>
                </div>
                {renderJobCards(savedJobs, wp.emptySaved, true)}
              </motion.div>
            )}

            {activeNav === 'explore' && (
              <motion.div
                className="cs-dash-section-card cs-jp-panel-card cs-jp-manage-card"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="cs-dash-section-header">
                  <div>
                    <h3 className="cs-dash-section-title">{wp.exploreJobsTitle} ({filteredJobs.length})</h3>
                    <p className="cs-dash-section-sub">{wp.exploreJobsSub}</p>
                  </div>
                  <div className="cs-role-filter-bar">
                    <div className="cs-role-search-wrap cs-jp-search-wrap">
                      <Search className="icon-sm" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={wp.searchPlaceholder}
                        className="cs-role-search-input"
                      />
                    </div>
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      aria-label="Filter by city"
                      className="cs-role-city-select"
                    >
                      {QUICK_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city === 'All' ? wp.allCities : city}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {renderJobCards(filteredJobs, wp.emptyExplore, false)}
              </motion.div>
            )}

            {activeNav === 'profile' && (
              <motion.div
                className="cs-dash-section-card cs-profile-card cs-door-panel-card cs-js-profile-card"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="cs-js-profile-accent" aria-hidden="true" />
                <div className="cs-profile-header">
                  <div className="cs-profile-header-copy">
                    <div className="cs-profile-title-row">
                      <h3 className="cs-dash-section-title">{wp.profileTitle}</h3>
                      <span className="cs-profile-live-badge">
                        <span className="cs-profile-live-dot" aria-hidden="true" />
                        <span>Live Auto-saving enabled</span>
                      </span>
                    </div>
                    <p className="cs-dash-section-sub">{wp.profileSub}</p>
                  </div>
                  <motion.div
                    className="cs-profile-score-badge cs-js-score-card"
                    aria-label={`${wp.kpiScore}: ${profileScore}%`}
                    whileHover={{ scale: 1.03 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  >
                    <div className="cs-profile-score-top">
                      <Sparkles className="icon-xs cs-js-sparkle-pulse" />
                      <span className="cs-profile-score-label">{wp.kpiScore}</span>
                      <strong className="cs-profile-score-val">{profileScore}%</strong>
                    </div>
                    <div className="cs-profile-score-track" aria-hidden="true">
                      <div
                        className="cs-profile-score-fill cs-js-score-fill"
                        style={{ width: `${profileScore}%` }}
                      />
                    </div>
                  </motion.div>
                </div>

                <form onSubmit={handleSaveProfileForm} className="cs-profile-form">
                  <div className="cs-door-panel-recess cs-js-profile-recess">
                    <div className="cs-profile-grid">
                      <div className="cs-profile-field">
                        <label className="cs-profile-label" htmlFor="js-profile-name">
                          {wp.fullNameLabel}
                        </label>
                        <div className="cs-js-input-wrap">
                          <UserCheck className="cs-js-input-icon" />
                          <input
                            id="js-profile-name"
                            type="text"
                            required
                            value={profile.name}
                            onChange={(e) => updateProfileField('name', e.target.value)}
                            className="cs-profile-input cs-js-input-with-icon"
                          />
                        </div>
                      </div>
                      <div className="cs-profile-field">
                        <label className="cs-profile-label" htmlFor="js-profile-contact">
                          {wp.contactLabel}
                        </label>
                        <div className="cs-js-input-wrap">
                          <Phone className="cs-js-input-icon" />
                          <input
                            id="js-profile-contact"
                            type="text"
                            required
                            value={profile.contact}
                            onChange={(e) => updateProfileField('contact', e.target.value)}
                            className="cs-profile-input cs-js-input-with-icon"
                          />
                        </div>
                      </div>
                      <div className="cs-profile-field">
                        <label className="cs-profile-label" htmlFor="js-profile-city">
                          {wp.cityLabel}
                        </label>
                        <div className="cs-js-input-wrap">
                          <MapPin className="cs-js-input-icon" />
                          <input
                            id="js-profile-city"
                            type="text"
                            value={profile.address}
                            onChange={(e) => updateProfileField('address', e.target.value)}
                            placeholder={wp.cityPlaceholder}
                            className="cs-profile-input cs-js-input-with-icon"
                          />
                        </div>
                      </div>
                      <div className="cs-profile-field">
                        <label className="cs-profile-label" htmlFor="js-profile-exp">
                          {wp.expLabel}
                        </label>
                        <div className="cs-js-input-wrap">
                          <Briefcase className="cs-js-input-icon" />
                          <input
                            id="js-profile-exp"
                            type="text"
                            value={profile.experience}
                            onChange={(e) => updateProfileField('experience', e.target.value)}
                            placeholder={wp.expPlaceholder}
                            className="cs-profile-input cs-js-input-with-icon"
                          />
                        </div>
                      </div>
                      <div className="cs-profile-field cs-profile-field-full">
                        <label className="cs-profile-label" htmlFor="js-profile-skills">
                          {wp.skillsLabel}
                        </label>
                        <div className="cs-js-input-wrap">
                          <Sparkles className="cs-js-input-icon" />
                          <input
                            id="js-profile-skills"
                            type="text"
                            value={profile.previousWork}
                            onChange={(e) => updateProfileField('previousWork', e.target.value)}
                            placeholder={wp.skillsPlaceholder}
                            className="cs-profile-input cs-js-input-with-icon"
                          />
                        </div>
                        {profile.previousWork && profile.previousWork.trim() && (
                          <div className="cs-profile-skill-tags" aria-label="Skill tags">
                            {profile.previousWork
                              .split(',')
                              .map((tag) => tag.trim())
                              .filter(Boolean)
                              .map((tag) => (
                                <span key={tag} className="cs-profile-skill-tag">
                                  {tag}
                                </span>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="cs-profile-resume-row cs-js-resume-row">
                    <div className="cs-profile-resume-info">
                      <div className="cs-profile-resume-icon cs-js-resume-icon" aria-hidden="true">
                        <FileText className="icon-md" />
                      </div>
                      <div className="cs-profile-resume-copy">
                        <label className="cs-profile-label" htmlFor="js-profile-resume">
                          {wp.resumeUploadLabel}
                        </label>
                        <p className="cs-profile-resume-hint">
                          {wp.resumeFormatsHint || 'PDF, DOC, DOCX, JPG, or PNG'}
                        </p>
                      </div>
                    </div>

                    <div className="cs-profile-resume-controls">
                      {profile.resume ? (
                        <span className="cs-profile-resume-pill">
                          <CheckCircle2 className="icon-xs" />
                          <span>{wp.uploaded}: {profile.resume}</span>
                        </span>
                      ) : (
                        <span className="cs-profile-resume-pill is-empty">
                          {wp.notUploaded}
                        </span>
                      )}
                      <label htmlFor="js-profile-resume" className="cs-profile-choose-btn cs-js-choose-btn">
                        Choose File
                      </label>
                      <input
                        id="js-profile-resume"
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            updateProfileField('resume', file.name);
                          }
                        }}
                        className="cs-profile-file-input-hidden"
                      />
                    </div>
                  </div>

                  {profileSavedNotice && (
                    <div className="cs-emp-publish-notice" role="status">
                      {wp.profileSavedMsg}
                    </div>
                  )}

                  <div className="cs-profile-actions">
                    <div className="cs-profile-actions-left">
                      <motion.button
                        type="submit"
                        className="cs-dash-btn cs-dash-btn-primary cs-shimmer-btn cs-js-save-btn"
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      >
                        <Save className="icon-sm" />
                        <span>{wp.saveProfileBtn}</span>
                      </motion.button>
                      {autoSaveStatus === 'saved' && (
                        <span className="cs-profile-autosave-indicator" role="status" aria-live="polite">
                          <CheckCircle2 className="icon-xs" />
                          <span>
                            {wp.autoSavedLabel || 'Auto-saved'}
                            {autoSavedAt ? ` at ${autoSavedAt}` : ''}
                          </span>
                        </span>
                      )}
                    </div>
                    <span className="cs-profile-autosave-note">
                      All changes are saved automatically as you type
                    </span>
                  </div>
                </form>
              </motion.div>
            )}
          </main>
        </div>
      </div>
    </section>
  );
}
