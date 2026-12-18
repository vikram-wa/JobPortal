import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  Home,
  LogOut,
  RotateCcw,
  Save,
  Search,
  Trash2
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { getUserContact, getUserDisplayName } from './userDisplay';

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
      address: parsed?.address || '',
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
  Selected: 'cs-status-badge cs-status-selected',
  Rejected: 'cs-status-badge cs-status-rejected'
};

function getInitials(name) {
  const parts = (name || 'JS').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function WorkerPanelSection(props) {
  if (!props.loggedInUser || props.loggedInUser.role !== 'worker') {
    return null;
  }
  return <WorkerPanelContent {...props} />;
}

function WorkerPanelContent({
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
  const [activeNav, setActiveNav] = useState('applications');
  const [activeTab, setActiveTab] = useState('applications');
  const [selectedCity, setSelectedCity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const currentLanguage =
    activeLanguage ||
    languages.find((item) => item.code === lang) ||
    languages[0] ||
    DEFAULT_LANGUAGES[0];
  const activeCitiesLabel = 'Pune, Mumbai, Sangli +3';

  const [profile, setProfile] = useState(() => loadWorkerProfileForUser(loggedInUser));

  const [profileForm, setProfileForm] = useState(() => loadWorkerProfileForUser(loggedInUser));

  useEffect(() => {
    const nextProfile = loadWorkerProfileForUser(loggedInUser);
    setProfile(nextProfile);
    setProfileForm(nextProfile);
    setProfileSavedNotice(false);
  }, [loggedInUser]);

  const [localSavedJobIds, setLocalSavedJobIds] = useState(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_JOBS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const savedJobIds = Array.isArray(savedJobIdsProp) ? savedJobIdsProp : localSavedJobIds;

  const [localApplications, setLocalApplications] = useState(() => {
    try {
      const raw = window.localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (Array.isArray(savedJobIdsProp)) return;
    try {
      window.localStorage.setItem(SAVED_JOBS_STORAGE_KEY, JSON.stringify(localSavedJobIds));
    } catch {
      // ignore storage errors
    }
  }, [localSavedJobIds, savedJobIdsProp]);

  const effectiveApplications = useMemo(() => {
    const incoming = Array.isArray(jobApplications) ? jobApplications : applications;
    return incoming && incoming.length > 0 ? incoming : localApplications;
  }, [jobApplications, applications, localApplications]);

  const myApplications = useMemo(() => {
    const userContact = getUserContact(loggedInUser).trim().toLowerCase();
    const userName = (loggedInUser?.name || '').trim().toLowerCase();
    const profileName = (profile?.name || '').trim().toLowerCase();
    return effectiveApplications.filter((app) => {
      const appContact = (app.workerContact || '').trim().toLowerCase();
      const appName = (app.workerName || '').trim().toLowerCase();
      if (userContact && appContact) {
        return appContact === userContact;
      }
      return appName === userName || (profileName && appName === profileName);
    });
  }, [effectiveApplications, loggedInUser, profile?.name]);

  const appliedJobMap = useMemo(() => {
    const map = new Map();
    for (const app of myApplications) {
      if (app.jobId !== undefined && app.jobId !== null) {
        map.set(app.jobId, app);
      }
    }
    return map;
  }, [myApplications]);

  const savedJobs = useMemo(
    () => jobs.filter((job) => savedJobIds.includes(job.id)),
    [jobs, savedJobIds]
  );

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cityLower = selectedCity !== 'All' ? selectedCity.toLowerCase() : '';

    return myApplications.filter((app) => {
      if (cityLower && !(app.location || '').toLowerCase().includes(cityLower)) {
        return false;
      }
      if (q) {
        const haystack = `${app.jobTitle || ''} ${app.company || ''} ${app.location || ''} ${app.status || ''}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [myApplications, selectedCity, searchQuery]);

  const filterJobsList = (sourceJobs) => {
    const q = searchQuery.trim().toLowerCase();
    const cityLower = selectedCity !== 'All' ? selectedCity.toLowerCase() : '';

    return sourceJobs.filter((job) => {
      if (cityLower && !(job.location || '').toLowerCase().includes(cityLower)) {
        return false;
      }
      if (q) {
        const haystack = `${job.title || ''} ${job.company || ''} ${job.location || ''}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    });
  };

  const filteredJobs = useMemo(
    () => filterJobsList(jobs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [jobs, selectedCity, searchQuery]
  );

  const filteredSavedJobs = useMemo(
    () => filterJobsList(savedJobs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [savedJobs, selectedCity, searchQuery]
  );

  const handleToggleSave = (jobId) => {
    if (onToggleSaveJob) {
      onToggleSaveJob(jobId);
      return;
    }
    setLocalSavedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [jobId, ...prev]
    );
  };

  const handleDeleteApplication = (appId) => {
    if (onDeleteApplication) {
      onDeleteApplication(appId);
      return;
    }
    setLocalApplications((prev) => {
      const updated = prev.filter((app) => app.id !== appId);
      try {
        window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updatedProfile = {
      name: profileForm.name.trim() || getUserDisplayName(loggedInUser, 'Job Seeker'),
      experience: profileForm.experience.trim(),
      previousWork: profileForm.previousWork.trim(),
      contact: profileForm.contact.trim(),
      address: profileForm.address.trim(),
      resume: profileForm.resume.trim()
    };
    setProfile(updatedProfile);
    setProfileForm(updatedProfile);
    try {
      window.localStorage.setItem(
        getWorkerProfileStorageKey(loggedInUser),
        JSON.stringify(updatedProfile)
      );
    } catch {
      // ignore storage errors
    }
    if (onSaveProfile) {
      onSaveProfile(updatedProfile, loggedInUser);
    }
    setProfileSavedNotice(true);
    setTimeout(() => setProfileSavedNotice(false), 2500);
  };

  const handleApply = (job) => {
    if (appliedJobMap.has(job.id)) {
      return;
    }
    if (onApplyJob) {
      onApplyJob(job, profile);
      return;
    }
    const applicationRecord = {
      id: `app_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      workerName: profile.name || loggedInUser.name,
      workerContact: profile.contact || loggedInUser.emailOrMobile || loggedInUser.phone || '-',
      workerExperience: profile.experience || '',
      previousWork: profile.previousWork || '',
      workerAddress: profile.address || '',
      workerResume: profile.resume || '',
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      status: 'Applied',
      appliedAt: new Date().toLocaleString()
    };
    setLocalApplications((prev) => {
      const updated = [applicationRecord, ...prev];
      try {
        window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleReset = () => {
    setSelectedCity('All');
    setSearchQuery('');
  };

  const handleSidebarNav = (section) => {
    setActiveNav(section);
    if (section === 'applications') {
      setActiveTab('applications');
    } else if (section === 'jobs') {
      setActiveTab('jobs');
    } else if (section === 'saved') {
      setActiveTab('saved');
    }
  };

  const handleTabSelect = (tab) => {
    setActiveTab(tab);
    if (activeNav !== 'overview') {
      setActiveNav(tab);
    }
  };

  const hasActiveFilters = selectedCity !== 'All' || searchQuery.trim() !== '';

  const renderApplicationsTable = () => (
    <table className="cs-dash-table">
      <thead>
        <tr>
          <th>Job Role</th>
          <th>Company &amp; City / Location</th>
          <th>Applied Time</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {filteredApplications.length === 0 ? (
          <tr>
            <td colSpan={5} className="cs-dash-empty">
              No applications found yet. Switch to Find Job to apply.
            </td>
          </tr>
        ) : (
          filteredApplications.map((app) => {
            const status = app.status || 'Applied';
            const isSaved = app.jobId ? savedJobIds.includes(app.jobId) : false;
            return (
              <tr key={app.id}>
                <td className="cs-dash-cell-strong">{app.jobTitle}</td>
                <td>
                  {app.company} • {app.location}
                </td>
                <td className="cs-dash-posted">{app.appliedAt}</td>
                <td>
                  <span className={STATUS_BADGE_CLASS[status] || STATUS_BADGE_CLASS.Applied}>
                    {status}
                  </span>
                </td>
                <td>
                  <div className="cs-dash-row-actions">
                    {app.jobId ? (
                      <button
                        type="button"
                        onClick={() => handleToggleSave(app.jobId)}
                        className={isSaved ? 'cs-dash-action-approve' : 'cs-dash-reset-btn'}
                      >
                        {isSaved ? 'Saved' : 'Save'}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleDeleteApplication(app.id)}
                      className="cs-dash-action-remove cs-dash-icon-btn"
                      aria-label={`Delete application for ${app.jobTitle}`}
                      title="Delete application"
                    >
                      <Trash2 className="icon-xs" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );

  const renderJobsListTable = (rows, emptyMessage) => (
    <table className="cs-dash-table">
      <thead>
        <tr>
          <th>Job Role</th>
          <th>Company &amp; City / Location</th>
          <th>Applied Time</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={5} className="cs-dash-empty">
              {emptyMessage}
            </td>
          </tr>
        ) : (
          rows.map((job) => {
            const existingApp = appliedJobMap.get(job.id);
            const isSaved = savedJobIds.includes(job.id);
            const status = existingApp ? existingApp.status || 'Applied' : 'Open';
            return (
              <tr key={job.id}>
                <td className="cs-dash-cell-strong">
                  {job.title}
                  {job.salary ? <div className="cs-dash-cell-salary">{job.salary}</div> : null}
                </td>
                <td>
                  {job.company} • {job.location}
                </td>
                <td className="cs-dash-posted">
                  {existingApp ? existingApp.appliedAt : job.posted || 'Live'}
                </td>
                <td>
                  {existingApp ? (
                    <span className={STATUS_BADGE_CLASS[status] || STATUS_BADGE_CLASS.Applied}>
                      {status}
                    </span>
                  ) : (
                    <span className="cs-dash-verified">
                      <CheckCircle2 className="icon-xs" />
                      <span>Open</span>
                    </span>
                  )}
                </td>
                <td>
                  <div className="cs-dash-row-actions">
                    <button
                      type="button"
                      disabled={Boolean(existingApp)}
                      onClick={() => handleApply(job)}
                      className={existingApp ? 'cs-dash-reset-btn' : 'cs-dash-action-approve'}
                    >
                      {existingApp ? 'Applied' : 'Apply'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(job.id)}
                      className={isSaved ? 'cs-dash-action-remove' : 'cs-dash-reset-btn'}
                    >
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );

  const displayName = profile.name || getUserDisplayName(loggedInUser, 'Job Seeker');

  return (
    <section
      className="cs-dashboard cs-worker-panel cs-split-panel cs-admin-dashboard"
      aria-label="CareerSetu Job Seeker Panel"
      onClick={() => {
        if (langMenuOpen) setLangMenuOpen(false);
      }}
    >
      <div className="cs-dash-shell cs-admin-shell">
        <aside className="cs-dash-sidebar cs-admin-sidebar" aria-label="Job Seeker Navigation">
          <div className="cs-sidebar-top">
            <div className="cs-sidebar-brand cs-admin-sidebar-brand">
              <BrandLogo lightText={true} tagline="WORK • HIRE • GROW" />
            </div>

              <div className="cs-sidebar-profile" aria-label="Job Seeker Profile">
                <div className="cs-sidebar-profile-head">
                  <div className="cs-worker-avatar" aria-hidden="true">
                    {getInitials(displayName)}
                  </div>
                  <div className="cs-sidebar-profile-info">
                    <div className="cs-sidebar-profile-name">{displayName}</div>
                    {loggedInUser?.emailOrMobile && loggedInUser.emailOrMobile.includes('@') && (
                      <div className="cs-sidebar-profile-sub">{loggedInUser.emailOrMobile}</div>
                    )}
                    <div className="cs-sidebar-profile-sub">
                      {profile.experience
                        ? `${profile.experience} Years Experience`
                        : 'Experience: Not set'}
                    </div>
                  </div>
                </div>
                <div className="cs-sidebar-profile-prev">
                  <div>
                    <span className="cs-sidebar-profile-label">Previous Work:</span>{' '}
                    <span>{profile.previousWork || 'Not set'}</span>
                  </div>
                  <div>
                    <span className="cs-sidebar-profile-label">Contact:</span>{' '}
                    <span>{profile.contact || 'Not set'}</span>
                  </div>
                  <div>
                    <span className="cs-sidebar-profile-label">Address:</span>{' '}
                    <span>{profile.address || 'Not set'}</span>
                  </div>
                  <div className="cs-sidebar-resume-row">
                    <span className="cs-sidebar-profile-label">Resume:</span>
                    <span className="cs-sidebar-resume-pill">
                      <FileText className="icon-xs" />
                      <span>{profile.resume || 'Not uploaded'}</span>
                    </span>
                  </div>
                </div>
              </div>

              <nav className="cs-dash-nav">
                <button
                  type="button"
                  onClick={() => handleSidebarNav('overview')}
                  className={`cs-dash-nav-item ${activeNav === 'overview' ? 'is-active' : ''}`}
                >
                  <Home className="icon-sm" />
                  <span>Overview</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSidebarNav('applications')}
                  className={`cs-dash-nav-item ${activeNav === 'applications' ? 'is-active' : ''}`}
                >
                  <FileText className="icon-sm" />
                  <span>My Applications ({myApplications.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSidebarNav('jobs')}
                  className={`cs-dash-nav-item ${activeNav === 'jobs' ? 'is-active' : ''}`}
                >
                  <Briefcase className="icon-sm" />
                  <span>Find Job ({jobs.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSidebarNav('saved')}
                  className={`cs-dash-nav-item ${activeNav === 'saved' ? 'is-active' : ''}`}
                >
                  <Bookmark className="icon-sm" />
                  <span>Saved Jobs ({savedJobs.length})</span>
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
                <span>Logout</span>
              </button>
            </div>
          </aside>

          <div className="cs-worker-right-col cs-split-right-col cs-admin-workspace">
            <header className="cs-dash-topbar cs-admin-topbar">
              <div className="cs-dash-topbar-left">
                <span className="cs-dash-panel-title cs-admin-section-title">Job Seeker Portal</span>
              </div>

              <div
                className="cs-dash-topbar-right cs-admin-topbar-right"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="cs-dash-user-pill cs-admin-user-pill">
                  <span className="cs-dash-user-name">
                    {displayName}
                  </span>
                  <span className="cs-dash-user-role">Job Seeker</span>
                </div>
                <button
                  type="button"
                  onClick={onBackToWebsite}
                  className="cs-dash-btn cs-dash-btn-secondary cs-admin-back-btn"
                >
                  <ArrowLeft className="icon-sm" />
                  <span>Back to Website</span>
                </button>
                <div className="cs-admin-lang-wrap">
                  <button
                    type="button"
                    onClick={() => setLangMenuOpen((prev) => !prev)}
                    className="cs-admin-lang-btn"
                    aria-label="Select Language"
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
                            if (onLanguageChange) onLanguageChange(item.code);
                          }}
                          className={`cs-admin-lang-option ${currentLanguage.code === item.code ? 'is-active' : ''}`}
                        >
                          <span>{item.label}</span>
                          {currentLanguage.code === item.code && (
                            <span className="cs-admin-lang-dot" aria-hidden="true" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </header>

            <main className="cs-dash-main cs-admin-main">
            <div className="cs-dash-summary-grid">
              <div className="cs-dash-card">
                <div className="cs-dash-card-label">My Applications</div>
                <div className="cs-dash-card-value">{myApplications.length}</div>
              </div>

              <div className="cs-dash-card">
                <div className="cs-dash-card-label">Saved Jobs</div>
                <div className="cs-dash-card-value">{savedJobs.length}</div>
              </div>

              <div className="cs-dash-card">
                <div className="cs-dash-card-label">Total Live Jobs</div>
                <div className="cs-dash-card-value">{jobs.length}</div>
              </div>

              <div className="cs-dash-card">
                <div className="cs-dash-card-label">Active Cities</div>
                <div className="cs-dash-card-value cs-dash-card-value-sm">
                  {activeCitiesLabel}
                </div>
              </div>
            </div>

            <div className="cs-dash-filter-row">
              {/* LEFT: MODERN WORKER PROFILE CARD + EDITABLE FORM */}
              <div className="cs-dash-panel">
                <div className="cs-worker-profile-header">
                  <div className="cs-worker-avatar" aria-hidden="true">
                    {getInitials(displayName)}
                  </div>
                  <div className="cs-worker-profile-meta">
                    <h2 className="cs-dash-panel-title">{displayName}</h2>
                    <p className="cs-dash-filter-meta">
                      {profile.experience
                        ? `${profile.experience} Years Experience`
                        : 'Add experience years'}{' '}
                      •{' '}
                      {profile.previousWork
                        ? `Prev: ${profile.previousWork}`
                        : 'Add previous work'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile} className="cs-worker-profile-form">
                  <div className="cs-dash-panel-head">
                    <span className="cs-dash-sub-label">Profile Details</span>
                    {profileSavedNotice && (
                      <span className="cs-dash-verified">
                        <CheckCircle2 className="icon-xs" />
                        <span>Saved</span>
                      </span>
                    )}
                  </div>

                  <div className="cs-worker-form-grid">
                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Name</span>
                      <input
                        type="text"
                        required
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder="Your full name"
                        className="cs-dash-compact-input"
                      />
                    </label>

                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Experience (Years)</span>
                      <input
                        type="text"
                        value={profileForm.experience}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, experience: e.target.value }))
                        }
                        placeholder="e.g. 3"
                        className="cs-dash-compact-input"
                      />
                    </label>
                  </div>

                  <div className="cs-worker-form-grid">
                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Previous Work</span>
                      <input
                        type="text"
                        value={profileForm.previousWork}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, previousWork: e.target.value }))
                        }
                        placeholder="e.g. Chakan MIDC, Pune"
                        className="cs-dash-compact-input"
                      />
                    </label>

                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Contact</span>
                      <input
                        type="text"
                        value={profileForm.contact}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, contact: e.target.value }))
                        }
                        placeholder="Mobile or email"
                        className="cs-dash-compact-input"
                      />
                    </label>
                  </div>

                  <div className="cs-worker-form-grid">
                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Address</span>
                      <input
                        type="text"
                        value={profileForm.address}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, address: e.target.value }))
                        }
                        placeholder="City / Area, Maharashtra"
                        className="cs-dash-compact-input"
                      />
                    </label>

                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Resume</span>
                      <input
                        type="text"
                        value={profileForm.resume}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, resume: e.target.value }))
                        }
                        placeholder="Resume filename or link"
                        className="cs-dash-compact-input"
                      />
                    </label>
                  </div>

                  <div className="cs-employer-form-actions">
                    <button type="submit" className="cs-dash-btn cs-dash-btn-primary">
                      <Save className="icon-sm" />
                      <span>Save Profile</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* RIGHT: FIND JOB CONTROLS */}
              <div className="cs-dash-panel">
                <div className="cs-dash-panel-head">
                  <h2 className="cs-dash-panel-title">Find Job</h2>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={!hasActiveFilters}
                    className="cs-dash-reset-btn"
                  >
                    <RotateCcw className="icon-xs" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="cs-dash-search-wrap">
                  <Search className="icon-sm cs-dash-search-icon" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search job title, company, or city..."
                    className="cs-dash-search-input"
                    aria-label="Search jobs or applications"
                  />
                </div>

                <div className="cs-dash-panel-head">
                  <span className="cs-dash-sub-label">Maharashtra Cities</span>
                </div>

                <div className="cs-dash-city-chips" role="group" aria-label="Quick city filters">
                  {QUICK_CITIES.map((city) => {
                    const isActive = selectedCity === city;
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedCity(city)}
                        className={`cs-dash-chip ${isActive ? 'is-active' : ''}`}
                      >
                        {city}
                      </button>
                    );
                  })}
                </div>

                <p className="cs-dash-filter-meta">
                  Showing <strong>{filteredApplications.length}</strong> applications,{' '}
                  <strong>{filteredJobs.length}</strong> live jobs &amp;{' '}
                  <strong>{filteredSavedJobs.length}</strong> saved jobs
                  {selectedCity !== 'All' ? ` in ${selectedCity}` : ''}.
                </p>
              </div>
            </div>

            <div className="cs-dash-table-card">
              <div className="cs-dash-table-header">
                <div className="cs-dash-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'applications'}
                    onClick={() => handleTabSelect('applications')}
                    className={`cs-dash-tab ${activeTab === 'applications' ? 'is-active' : ''}`}
                  >
                    My Applications ({filteredApplications.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'jobs'}
                    onClick={() => handleTabSelect('jobs')}
                    className={`cs-dash-tab ${activeTab === 'jobs' ? 'is-active' : ''}`}
                  >
                    Find Job ({filteredJobs.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'saved'}
                    onClick={() => handleTabSelect('saved')}
                    className={`cs-dash-tab ${activeTab === 'saved' ? 'is-active' : ''}`}
                  >
                    Saved Jobs ({filteredSavedJobs.length})
                  </button>
                </div>

                <div className="cs-dash-table-search">
                  <Search className="icon-xs cs-dash-search-icon" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter table..."
                    className="cs-dash-table-search-input"
                    aria-label="Filter table rows"
                  />
                </div>
              </div>

              <div className="cs-dash-table-wrap">
                {activeTab === 'applications' && renderApplicationsTable()}
                {activeTab === 'jobs' &&
                  renderJobsListTable(filteredJobs, 'No matching live jobs found. Try clearing your filters.')}
                {activeTab === 'saved' &&
                  renderJobsListTable(filteredSavedJobs, 'No saved jobs yet. Save any job to view it here.')}
              </div>
            </div>
          </main>
        </div>
      </div>
    </section>
  );
}
