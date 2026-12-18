import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Cog,
  Eye,
  Factory,
  Gauge,
  Globe,
  HeartPulse,
  Home,
  Laptop,
  LayoutGrid,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  Truck,
  Users,
  X,
  Zap
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { getUserDisplayName } from './userDisplay';
import AddCompanyModal from './AddCompanyModal';
import { useLanguage } from '../context/LanguageContext';
import { getCompanyDomainCategory } from '../data/verifiedCompanies';

const QUICK_CITIES = ['All', 'Pune', 'Mumbai', 'Sangli', 'Kolhapur', 'Nashik'];

const DEFAULT_CATEGORIES = [
  { id: 'it', name: 'IT & Software' },
  { id: 'mech', name: 'Mechanical Engineering' },
  { id: 'tech', name: 'Technical & Electrical' },
  { id: 'instru', name: 'Instrumentation & Control' },
  { id: 'factory', name: 'Manufacturing & Plant' },
  { id: 'transport', name: 'Transport & Logistics' },
  { id: 'office', name: 'Office & Admin Staff' },
  { id: 'healthcare', name: 'Healthcare & Hospital' }
];

const CATEGORY_ICONS = {
  it: Laptop,
  mech: Cog,
  tech: Zap,
  instru: Gauge,
  factory: Factory,
  electrician: Zap,
  office: Building2,
  transport: Truck,
  security: Shield,
  healthcare: HeartPulse
};

const SEEN_SEEKER_STORAGE_KEY = 'careersetu-admin-seen-seeker-notifs';
const SEEN_POSTER_STORAGE_KEY = 'careersetu-admin-seen-poster-notifs';
const DELETED_APPS_STORAGE_KEY = 'careersetu-admin-deleted-apps';
const APP_STATUS_STORAGE_KEY = 'careersetu-admin-app-statuses';
const DELETED_WORKERS_STORAGE_KEY = 'careersetu-admin-deleted-workers';
const WORKER_STATUS_STORAGE_KEY = 'careersetu-admin-worker-statuses';

const readSeenIds = (storageKey) => {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

const writeSeenIds = (storageKey, ids) => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
};

const readStoredMap = (storageKey) => {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const writeStoredMap = (storageKey, mapObj) => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(mapObj));
  } catch {
    // ignore storage errors
  }
};

const DEFAULT_LANGUAGES = [{ code: 'en', label: 'English' }];

const STATUS_BADGE_CLASS = {
  Applied: 'cs-status-badge cs-status-applied',
  Pending: 'cs-status-badge cs-status-pending',
  Shortlisted: 'cs-status-badge cs-status-shortlisted',
  Interview: 'cs-status-badge cs-status-interview',
  Selected: 'cs-status-badge cs-status-selected',
  Rejected: 'cs-status-badge cs-status-rejected',
  'Profile Ready': 'cs-status-badge cs-status-pending'
};

export default function DashboardSection(props) {
  if (
    !props.isDashboardUnlocked ||
    (props.loggedInUser && props.loggedInUser.role !== 'admin')
  ) {
    return null;
  }
  return <AdminDashboardContent {...props} />;
}

function AdminDashboardContent({
  jobs = [],
  companies = [],
  jobApplications = [],
  workerSummaries = null,
  employerSummaries = null,
  savedJobsCount = 0,
  categories = DEFAULT_CATEGORIES,
  loggedInUser = null,
  lang = 'en',
  languages = DEFAULT_LANGUAGES,
  activeLanguage = null,
  onLanguageChange,
  onAddCompany,
  onAddCompanyClick,
  onApproveCompany,
  onRemoveCompany,
  onApproveJob,
  onRemoveJob,
  onLogout,
  onBackToWebsite
}) {
  const { ui, setLang: setGlobalLang } = useLanguage(lang);
  const ap = ui.adminPanel;
  const [sidebarSection, setSidebarSection] = useState('overview');
  const [activeTab, setActiveTab] = useState('applications');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [activeNotifPopover, setActiveNotifPopover] = useState(null);
  const [seenSeekerIds, setSeenSeekerIds] = useState(() => readSeenIds(SEEN_SEEKER_STORAGE_KEY));
  const [seenPosterIds, setSeenPosterIds] = useState(() => readSeenIds(SEEN_POSTER_STORAGE_KEY));
  const [openSeekerItems, setOpenSeekerItems] = useState([]);
  const [openPosterItems, setOpenPosterItems] = useState([]);
  const [addCompanyModalOpen, setAddCompanyModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [editingApplicationId, setEditingApplicationId] = useState(null);
  const [appStatusOverrides, setAppStatusOverrides] = useState(() => readStoredMap(APP_STATUS_STORAGE_KEY));
  const [deletedAppIds, setDeletedAppIds] = useState(() => readSeenIds(DELETED_APPS_STORAGE_KEY));
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [editingWorkerId, setEditingWorkerId] = useState(null);
  const [workerStatusOverrides, setWorkerStatusOverrides] = useState(() => readStoredMap(WORKER_STATUS_STORAGE_KEY));
  const [deletedWorkerIds, setDeletedWorkerIds] = useState(() => readSeenIds(DELETED_WORKERS_STORAGE_KEY));

  const handleOpenAddCompany = () => {
    if (onAddCompany) {
      setAddCompanyModalOpen(true);
    } else if (onAddCompanyClick) {
      onAddCompanyClick();
    }
  };

  const currentLanguage =
    activeLanguage ||
    languages.find((item) => item.code === lang) ||
    languages[0] ||
    DEFAULT_LANGUAGES[0];
  const displayName = getUserDisplayName(loggedInUser, 'Admin');
  const activeCitiesLabel = 'Pune, Mumbai, Sangli +3';

  const jobCategories = useMemo(
    () => categories.filter((cat) => cat.id !== 'all'),
    [categories]
  );

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const cat of jobCategories) {
      counts[cat.id] = 0;
    }
    for (const job of jobs) {
      if (job.category && counts[job.category] !== undefined) {
        counts[job.category] += 1;
      }
    }
    return counts;
  }, [jobs, jobCategories]);

  const companyCategoryCounts = useMemo(() => {
    const counts = {};
    for (const cat of jobCategories) {
      counts[cat.id] = 0;
    }
    for (const company of companies) {
      const domainCat = getCompanyDomainCategory(company);
      if (domainCat && counts[domainCat] !== undefined) {
        counts[domainCat] += 1;
      }
    }
    return counts;
  }, [companies, jobCategories]);

  const sortedCategories = useMemo(
    () => [...jobCategories].sort((a, b) => (categoryCounts[b.id] || 0) - (categoryCounts[a.id] || 0)),
    [jobCategories, categoryCounts]
  );

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cityLower = selectedCity !== 'All' ? selectedCity.toLowerCase() : '';

    return jobApplications
      .filter((app) => {
        if (deletedAppIds.includes(String(app.id))) {
          return false;
        }
        if (cityLower && !(app.location || '').toLowerCase().includes(cityLower)) {
          return false;
        }
        if (q) {
          const haystack = `${app.workerName || ''} ${app.workerContact || ''} ${app.jobTitle || ''} ${app.company || ''} ${app.location || ''}`.toLowerCase();
          if (!haystack.includes(q)) {
            return false;
          }
        }
        return true;
      })
      .map((app) =>
        appStatusOverrides[String(app.id)]
          ? { ...app, status: appStatusOverrides[String(app.id)] }
          : app
      );
  }, [jobApplications, deletedAppIds, appStatusOverrides, selectedCity, searchQuery]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cityLower = selectedCity !== 'All' ? selectedCity.toLowerCase() : '';

    return jobs.filter((job) => {
      if (selectedCategory !== 'all' && job.category !== selectedCategory) {
        return false;
      }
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
  }, [jobs, selectedCategory, selectedCity, searchQuery]);

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cityLower = selectedCity !== 'All' ? selectedCity.toLowerCase() : '';

    return companies.filter((company) => {
      if (cityLower && !(company.city || '').toLowerCase().includes(cityLower)) {
        return false;
      }
      if (q) {
        const haystack = `${company.name || ''} ${company.city || ''} ${company.category || ''} ${company.industry || ''} ${company.companyType || ''}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [companies, selectedCity, searchQuery]);

  const effectiveWorkerSummaries = useMemo(() => {
    if (Array.isArray(workerSummaries)) return workerSummaries;
    const byKey = new Map();
    jobApplications.forEach((app) => {
      const key = ((app.workerContact || app.workerName || 'worker') + '').trim().toLowerCase();
      const existing = byKey.get(key) || {
        id: key,
        name: app.workerName || 'Worker',
        contact: app.workerContact || '-',
        city: app.workerAddress || app.location || '-',
        experience: app.workerExperience || '-',
        previousWork: app.previousWork || '-',
        hasResume: Boolean(app.workerResume),
        applicationsCount: 0,
        latestStatus: 'Applied'
      };
      existing.applicationsCount += 1;
      existing.latestStatus = app.status || 'Applied';
      byKey.set(key, existing);
    });
    return Array.from(byKey.values());
  }, [workerSummaries, jobApplications]);

  const effectiveEmployerSummaries = useMemo(() => {
    if (Array.isArray(employerSummaries)) return employerSummaries;
    const byCompany = new Map();
    jobs.forEach((job) => {
      const companyName = (job.company || 'Employer').trim();
      const key = companyName.toLowerCase();
      const existing = byCompany.get(key) || {
        id: key,
        company: companyName,
        employerName: companyName,
        city: job.location || '-',
        planName: job.plan || 'Starter Pack',
        planPrice: job.postingCharge ?? 100,
        jobsLeft: '-',
        paymentMethod: job.paymentMethod || 'UPI',
        jobsPostedCount: 0,
        applicantsCount: 0,
        hiredCount: 0
      };
      existing.jobsPostedCount += 1;
      byCompany.set(key, existing);
    });
    jobApplications.forEach((app) => {
      const companyName = (app.company || 'Employer').trim();
      const key = companyName.toLowerCase();
      const existing = byCompany.get(key) || {
        id: key,
        company: companyName,
        employerName: companyName,
        city: app.location || '-',
        planName: 'Starter Pack',
        planPrice: 100,
        jobsLeft: '-',
        paymentMethod: 'UPI',
        jobsPostedCount: 0,
        applicantsCount: 0,
        hiredCount: 0
      };
      existing.applicantsCount += 1;
      if ((app.status || '') === 'Selected') {
        existing.hiredCount += 1;
      }
      byCompany.set(key, existing);
    });
    return Array.from(byCompany.values());
  }, [employerSummaries, jobs, jobApplications]);

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cityLower = selectedCity !== 'All' ? selectedCity.toLowerCase() : '';
    return effectiveWorkerSummaries
      .filter((worker) => {
        if (deletedWorkerIds.includes(String(worker.id))) {
          return false;
        }
        if (cityLower && !(worker.city || '').toLowerCase().includes(cityLower)) {
          return false;
        }
        if (q) {
          const haystack = `${worker.name || ''} ${worker.contact || ''} ${worker.city || ''} ${worker.experience || ''} ${worker.latestStatus || ''}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .map((worker) =>
        workerStatusOverrides[String(worker.id)]
          ? { ...worker, latestStatus: workerStatusOverrides[String(worker.id)] }
          : worker
      );
  }, [effectiveWorkerSummaries, deletedWorkerIds, workerStatusOverrides, selectedCity, searchQuery]);

  const filteredEmployers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cityLower = selectedCity !== 'All' ? selectedCity.toLowerCase() : '';
    return effectiveEmployerSummaries.filter((emp) => {
      if (cityLower && !(emp.city || '').toLowerCase().includes(cityLower)) {
        return false;
      }
      if (q) {
        const haystack = `${emp.company || ''} ${emp.employerName || ''} ${emp.city || ''} ${emp.planName || ''} ${emp.paymentMethod || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [effectiveEmployerSummaries, selectedCity, searchQuery]);

  const workerKeyMetrics = useMemo(() => {
    const resumesReady = effectiveWorkerSummaries.filter((w) => w.hasResume).length;
    const progressed = jobApplications.filter((app) =>
      ['Shortlisted', 'Interview', 'Selected'].includes(app.status || 'Applied')
    ).length;
    return {
      totalWorkers: effectiveWorkerSummaries.length,
      resumesReady,
      progressed
    };
  }, [effectiveWorkerSummaries, jobApplications]);

  const employerKeyMetrics = useMemo(() => {
    const totalHired = effectiveEmployerSummaries.reduce(
      (sum, emp) => sum + (emp.hiredCount || 0),
      0
    );
    const totalApplicants = effectiveEmployerSummaries.reduce(
      (sum, emp) => sum + (emp.applicantsCount || 0),
      0
    );
    return {
      totalEmployers: effectiveEmployerSummaries.length,
      totalApplicants,
      totalHired
    };
  }, [effectiveEmployerSummaries]);

  const seekerNotifications = useMemo(() => {
    const seenSet = new Set(seenSeekerIds);
    return jobApplications
      .filter((app) => !seenSet.has(String(app.id || `${app.workerName}-${app.jobTitle}`)))
      .map((app, index) => {
        const id = String(app.id || `${app.workerName}-${app.jobTitle}-${index}`);
        const city = String(app.location || 'Pune').split(',')[0].trim();
        return {
          id,
          title: `${app.workerName || 'Candidate'} — ${app.jobTitle || 'Role'}`,
          meta: `New Job Applied • ${city} • ${app.status || 'Applied'}`,
          time: app.appliedAt || 'Just now'
        };
      });
  }, [jobApplications, seenSeekerIds]);

  const posterNotifications = useMemo(() => {
    const seenSet = new Set(seenPosterIds);
    return jobs
      .filter((job) => {
        const id = String(job.id || `${job.company}-${job.title}`);
        if (seenSet.has(id)) return false;
        return (
          job.verified === false ||
          job.posted === 'Just now' ||
          Boolean(job.employerKey) ||
          String(job.id).startsWith('job-')
        );
      })
      .map((job, index) => {
        const id = String(job.id || `${job.company}-${job.title}-${index}`);
        const city = String(job.location || 'Pune').split(',')[0].trim();
        return {
          id,
          title: `${job.company || 'Employer'} — ${job.title || 'Job Opening'}`,
          meta: `New Job Posted • ${city} • ${job.salary || 'Competitive'}`,
          time: job.posted || 'Just now'
        };
      });
  }, [jobs, seenPosterIds]);

  const handleMarkSeekerSeen = () => {
    setOpenSeekerItems([]);
    if (seekerNotifications.length === 0) return;
    const nextIds = Array.from(
      new Set([...seenSeekerIds, ...seekerNotifications.map((item) => item.id)])
    );
    setSeenSeekerIds(nextIds);
    writeSeenIds(SEEN_SEEKER_STORAGE_KEY, nextIds);
  };

  const handleMarkPosterSeen = () => {
    setOpenPosterItems([]);
    if (posterNotifications.length === 0) return;
    const nextIds = Array.from(
      new Set([...seenPosterIds, ...posterNotifications.map((item) => item.id)])
    );
    setSeenPosterIds(nextIds);
    writeSeenIds(SEEN_POSTER_STORAGE_KEY, nextIds);
  };

  const handleToggleSeekerPopover = () => {
    setLangMenuOpen(false);
    if (activeNotifPopover === 'seeker') {
      setActiveNotifPopover(null);
      setOpenSeekerItems([]);
      return;
    }
    setOpenPosterItems([]);
    const currentUnread = seekerNotifications;
    setOpenSeekerItems(currentUnread);
    setActiveNotifPopover('seeker');
    if (currentUnread.length > 0) {
      const nextIds = Array.from(
        new Set([...seenSeekerIds, ...currentUnread.map((item) => item.id)])
      );
      setSeenSeekerIds(nextIds);
      writeSeenIds(SEEN_SEEKER_STORAGE_KEY, nextIds);
    }
  };

  const handleTogglePosterPopover = () => {
    setLangMenuOpen(false);
    if (activeNotifPopover === 'poster') {
      setActiveNotifPopover(null);
      setOpenPosterItems([]);
      return;
    }
    setOpenSeekerItems([]);
    const currentUnread = posterNotifications;
    setOpenPosterItems(currentUnread);
    setActiveNotifPopover('poster');
    if (currentUnread.length > 0) {
      const nextIds = Array.from(
        new Set([...seenPosterIds, ...currentUnread.map((item) => item.id)])
      );
      setSeenPosterIds(nextIds);
      writeSeenIds(SEEN_POSTER_STORAGE_KEY, nextIds);
    }
  };

  const visibleSeekerItems =
    activeNotifPopover === 'seeker' ? openSeekerItems : seekerNotifications;
  const visiblePosterItems =
    activeNotifPopover === 'poster' ? openPosterItems : posterNotifications;

  const handleCategoryClick = (catId) => {
    setSelectedCategory((prev) => (prev === catId ? 'all' : catId));
    setActiveTab('jobs');
  };

  const handleReset = () => {
    setSelectedCategory('all');
    setSelectedCity('All');
    setSearchQuery('');
  };

  const handleSidebarNav = (section) => {
    setSidebarSection(section);
    if (section === 'applications') {
      setActiveTab('applications');
    } else if (section === 'workers') {
      setActiveTab('workers');
    } else if (section === 'employers') {
      setActiveTab('employers');
    } else if (section === 'jobs' || section === 'categories') {
      setActiveTab('jobs');
    } else if (section === 'companies') {
      setActiveTab('companies');
    }
  };

  const hasActiveFilters =
    selectedCategory !== 'all' || selectedCity !== 'All' || searchQuery.trim() !== '';

  const activeCategoryName =
    selectedCategory === 'all'
      ? 'All Categories'
      : jobCategories.find((c) => c.id === selectedCategory)?.name || 'Category';

  const renderApplicationsTable = () => (
    <>
      <table className="cs-dash-table">
        <thead>
          <tr>
            <th>Job Seeker Name</th>
            <th>Mobile / Email</th>
            <th>Applied Job Role</th>
            <th>Company &amp; City</th>
            <th>Applied Time</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredApplications.length === 0 ? (
            <tr>
              <td colSpan={7} className="cs-dash-empty">
                No job seeker applications recorded yet.
              </td>
            </tr>
          ) : (
            filteredApplications.map((app) => {
              const currentStatus = app.status || 'Applied';
              const isEditing = editingApplicationId === app.id;
              return (
                <tr key={app.id}>
                  <td className="cs-dash-cell-strong">{app.workerName}</td>
                  <td>{app.workerContact || '-'}</td>
                  <td className="cs-dash-cell-strong">{app.jobTitle}</td>
                  <td>
                    {app.company} • {app.location}
                  </td>
                  <td className="cs-dash-posted">{app.appliedAt}</td>
                  <td>
                    {isEditing ? (
                      <select
                        value={currentStatus}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setAppStatusOverrides((prev) => {
                            const next = { ...prev, [String(app.id)]: nextVal };
                            writeStoredMap(APP_STATUS_STORAGE_KEY, next);
                            return next;
                          });
                          setEditingApplicationId(null);
                        }}
                        className="cs-dash-compact-input"
                        aria-label={`Change status for ${app.workerName}`}
                      >
                        <option value="Applied">Applied</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Interview">Interview</option>
                        <option value="Selected">Selected</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    ) : (
                      <span
                        className={
                          STATUS_BADGE_CLASS[currentStatus] ||
                          'cs-status-badge cs-status-applied'
                        }
                      >
                        {currentStatus}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="cs-dash-row-actions">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedApplication((prev) =>
                            prev?.id === app.id ? null : app
                          )
                        }
                        className="cs-dash-action-icon-btn is-view"
                        title="View application"
                        aria-label={`View ${app.workerName} application`}
                      >
                        <Eye className="icon-xs" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingApplicationId((prev) =>
                            prev === app.id ? null : app.id
                          )
                        }
                        className="cs-dash-action-icon-btn is-edit"
                        title="Edit status"
                        aria-label={`Edit ${app.workerName} application`}
                      >
                        <Pencil className="icon-xs" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const idKey = String(app.id);
                          setDeletedAppIds((prev) => {
                            if (prev.includes(idKey)) return prev;
                            const next = [...prev, idKey];
                            writeSeenIds(DELETED_APPS_STORAGE_KEY, next);
                            return next;
                          });
                          if (selectedApplication?.id === app.id) {
                            setSelectedApplication(null);
                          }
                        }}
                        className="cs-dash-action-icon-btn is-delete"
                        title="Delete application"
                        aria-label={`Delete ${app.workerName} application`}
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
      {selectedApplication && (
        <div className="cs-dash-app-preview" role="status">
          <div>
            <strong>{selectedApplication.workerName}</strong> —{' '}
            {selectedApplication.jobTitle} at {selectedApplication.company} (
            {selectedApplication.location}) • Status:{' '}
            <strong>{selectedApplication.status || 'Applied'}</strong>
          </div>
          <button
            type="button"
            onClick={() => setSelectedApplication(null)}
            className="cs-dash-action-remove"
          >
            Close
          </button>
        </div>
      )}
    </>
  );

  const renderJobsTable = () => (
    <table className="cs-dash-table">
      <thead>
        <tr>
          <th>Job Role</th>
          <th>Company</th>
          <th>Location</th>
          <th>Salary (₹)</th>
          <th>Shift / Posted</th>
          <th>Verification</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {filteredJobs.length === 0 ? (
          <tr>
            <td colSpan={7} className="cs-dash-empty">
              No matching live jobs found. Try clearing your filters.
            </td>
          </tr>
        ) : (
          filteredJobs.map((job) => {
            const isVerified = job.verified !== false;
            return (
              <tr key={job.id}>
                <td className="cs-dash-cell-strong">{job.title}</td>
                <td>{job.company}</td>
                <td>{job.location}</td>
                <td className="cs-dash-cell-salary">{job.salary}</td>
                <td>
                  <span className="cs-dash-badge">{job.type}</span>
                  <span className="cs-dash-posted">{job.posted}</span>
                </td>
                <td>
                  {isVerified ? (
                    <span className="cs-dash-verified">
                      <CheckCircle2 className="icon-xs" />
                      <span>Verified</span>
                    </span>
                  ) : (
                    <span className="cs-dash-unverified">Pending</span>
                  )}
                </td>
                <td>
                  <div className="cs-dash-row-actions">
                    {!isVerified && onApproveJob && (
                      <button
                        type="button"
                        onClick={() => onApproveJob(job.id)}
                        className="cs-dash-action-approve"
                      >
                        Approve
                      </button>
                    )}
                    {onRemoveJob && (
                      <button
                        type="button"
                        onClick={() => onRemoveJob(job.id)}
                        className="cs-dash-action-remove"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );

  const renderWorkersSummaryTable = () => (
    <>
      <table className="cs-dash-table">
        <thead>
          <tr>
            <th>Job Seeker Name</th>
            <th>Contact</th>
            <th>City</th>
            <th>Experience</th>
            <th>Resume</th>
            <th>Applications</th>
            <th>Latest Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredWorkers.length === 0 ? (
            <tr>
              <td colSpan={8} className="cs-dash-empty">
                No job seeker key-term records found yet.
              </td>
            </tr>
          ) : (
            filteredWorkers.map((worker) => {
              const latestStatus = worker.latestStatus || 'Applied';
              const isEditing = editingWorkerId === worker.id;
              return (
                <tr key={worker.id}>
                  <td className="cs-dash-cell-strong">{worker.name}</td>
                  <td>{worker.contact || '-'}</td>
                  <td>{worker.city || '-'}</td>
                  <td>{worker.experience || '-'}</td>
                  <td>
                    {worker.hasResume ? (
                      <span className="cs-dash-verified">
                        <CheckCircle2 className="icon-xs" />
                        <span>Yes</span>
                      </span>
                    ) : (
                      <span className="cs-dash-unverified">No</span>
                    )}
                  </td>
                  <td className="cs-dash-cell-strong">{worker.applicationsCount}</td>
                  <td>
                    {isEditing ? (
                      <select
                        value={latestStatus}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setWorkerStatusOverrides((prev) => {
                            const next = { ...prev, [String(worker.id)]: nextVal };
                            writeStoredMap(WORKER_STATUS_STORAGE_KEY, next);
                            return next;
                          });
                          setEditingWorkerId(null);
                        }}
                        className="cs-dash-compact-input"
                        aria-label={`Change latest status for ${worker.name}`}
                      >
                        <option value="Profile Ready">Profile Ready</option>
                        <option value="Applied">Applied</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Interview">Interview</option>
                        <option value="Selected">Selected</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    ) : (
                      <span
                        className={
                          STATUS_BADGE_CLASS[latestStatus] ||
                          'cs-status-badge cs-status-applied'
                        }
                      >
                        {latestStatus}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="cs-dash-row-actions">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedWorker((prev) =>
                            prev?.id === worker.id ? null : worker
                          )
                        }
                        className="cs-dash-action-icon-btn is-view"
                        title="View job seeker"
                        aria-label={`View ${worker.name}`}
                      >
                        <Eye className="icon-xs" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingWorkerId((prev) =>
                            prev === worker.id ? null : worker.id
                          )
                        }
                        className="cs-dash-action-icon-btn is-edit"
                        title="Edit status"
                        aria-label={`Edit ${worker.name}`}
                      >
                        <Pencil className="icon-xs" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const idKey = String(worker.id);
                          setDeletedWorkerIds((prev) => {
                            if (prev.includes(idKey)) return prev;
                            const next = [...prev, idKey];
                            writeSeenIds(DELETED_WORKERS_STORAGE_KEY, next);
                            return next;
                          });
                          if (selectedWorker?.id === worker.id) {
                            setSelectedWorker(null);
                          }
                        }}
                        className="cs-dash-action-icon-btn is-delete"
                        title="Delete job seeker"
                        aria-label={`Delete ${worker.name}`}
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
      {selectedWorker && (
        <div className="cs-dash-app-preview" role="status">
          <div>
            <strong>{selectedWorker.name}</strong> ({selectedWorker.contact || '-'}) •{' '}
            {selectedWorker.city || '-'} • Experience:{' '}
            {selectedWorker.experience || '-'} • Applications:{' '}
            <strong>{selectedWorker.applicationsCount}</strong> • Status:{' '}
            <strong>{selectedWorker.latestStatus || 'Applied'}</strong>
          </div>
          <button
            type="button"
            onClick={() => setSelectedWorker(null)}
            className="cs-dash-action-remove"
          >
            Close
          </button>
        </div>
      )}
    </>
  );

  const renderEmployersSummaryTable = () => (
    <table className="cs-dash-table">
      <thead>
        <tr>
          <th>Company</th>
          <th>City</th>
          <th>Active Plan</th>
          <th>Payment</th>
          <th>Jobs Posted</th>
          <th>Quota Left</th>
          <th>Applicants / Hired</th>
        </tr>
      </thead>
      <tbody>
        {filteredEmployers.length === 0 ? (
          <tr>
            <td colSpan={7} className="cs-dash-empty">
              No company key-term records found yet.
            </td>
          </tr>
        ) : (
          filteredEmployers.map((emp) => (
            <tr key={emp.id}>
              <td className="cs-dash-cell-strong">{emp.company}</td>
              <td>{emp.city || '-'}</td>
              <td>
                <span className="cs-dash-badge">{emp.planName}</span>
                {emp.planPrice ? ` (₹${Number(emp.planPrice).toLocaleString('en-IN')})` : ''}
              </td>
              <td>{emp.paymentMethod || 'UPI'}</td>
              <td className="cs-dash-cell-strong">{emp.jobsPostedCount}</td>
              <td>{emp.jobsLeft}</td>
              <td>
                {emp.applicantsCount} applied • <strong>{emp.hiredCount}</strong> hired
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  const renderCompaniesTable = () => (
    <table className="cs-dash-table">
      <thead>
        <tr>
          <th>Company Name</th>
          <th>City</th>
          <th>Category</th>
          <th>Industry / Type</th>
          <th>Verified</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {filteredCompanies.length === 0 ? (
          <tr>
            <td colSpan={6} className="cs-dash-empty">
              No matching verified companies found. Try clearing your filters.
            </td>
          </tr>
        ) : (
          filteredCompanies.map((company) => (
            <tr key={company.id}>
              <td className="cs-dash-cell-strong">{company.name}</td>
              <td>{company.city}</td>
              <td>{company.category}</td>
              <td>
                {company.industry}
                {company.companyType ? ` • ${company.companyType}` : ''}
              </td>
              <td>
                {company.verified ? (
                  <span className="cs-dash-verified">
                    <CheckCircle2 className="icon-xs" />
                    <span>Verified</span>
                  </span>
                ) : (
                  <span className="cs-dash-unverified">Pending</span>
                )}
              </td>
              <td>
                <div className="cs-dash-row-actions">
                  {!company.verified && onApproveCompany && (
                    <button
                      type="button"
                      onClick={() => onApproveCompany(company.id)}
                      className="cs-dash-action-approve"
                    >
                      Approve
                    </button>
                  )}
                  {onRemoveCompany && (
                    <button
                      type="button"
                      onClick={() => onRemoveCompany(company.id)}
                      className="cs-dash-action-remove"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  return (
    <section
      className="cs-dashboard cs-admin-dashboard"
      aria-label="CareerSetu Dashboard"
      onClick={() => {
        if (langMenuOpen) setLangMenuOpen(false);
        if (activeNotifPopover) {
          setActiveNotifPopover(null);
          setOpenSeekerItems([]);
          setOpenPosterItems([]);
        }
      }}
    >
      <div className="cs-dash-shell cs-admin-shell">
        {/* LEFT SIDEBAR (#0f172a Dark Navy) */}
        <aside className="cs-dash-sidebar cs-admin-sidebar" aria-label="Dashboard Navigation">
          <div className="cs-admin-sidebar-top">
            <div className="cs-admin-sidebar-brand">
              <BrandLogo lightText={true} tagline="WORK • HIRE • GROW" />
            </div>
            <div className="cs-admin-sidebar-label">Admin Side bar</div>

            <nav className="cs-dash-nav">
              <button
                type="button"
                onClick={() => handleSidebarNav('overview')}
                className={`cs-dash-nav-item ${sidebarSection === 'overview' ? 'is-active' : ''}`}
              >
                <Home className="icon-sm" />
                <span>{ap.navOverview}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSidebarNav('applications')}
                className={`cs-dash-nav-item ${sidebarSection === 'applications' ? 'is-active' : ''}`}
              >
                <Users className="icon-sm" />
                <span>{ap.navApplications} ({jobApplications.length})</span>
              </button>

              <button
                type="button"
                onClick={() => handleSidebarNav('workers')}
                className={`cs-dash-nav-item ${sidebarSection === 'workers' ? 'is-active' : ''}`}
              >
                <Users className="icon-sm" />
                <span>{ap.navWorkers} ({effectiveWorkerSummaries.length})</span>
              </button>

              <button
                type="button"
                onClick={() => handleSidebarNav('employers')}
                className={`cs-dash-nav-item ${sidebarSection === 'employers' ? 'is-active' : ''}`}
              >
                <Building2 className="icon-sm" />
                <span>{ap.navEmployers} ({effectiveEmployerSummaries.length})</span>
              </button>

              <button
                type="button"
                onClick={() => handleSidebarNav('jobs')}
                className={`cs-dash-nav-item ${sidebarSection === 'jobs' ? 'is-active' : ''}`}
              >
                <Briefcase className="icon-sm" />
                <span>{ap.navJobs} ({jobs.length})</span>
              </button>

              <button
                type="button"
                onClick={() => handleSidebarNav('companies')}
                className={`cs-dash-nav-item ${sidebarSection === 'companies' ? 'is-active' : ''}`}
              >
                <ShieldCheck className="icon-sm" />
                <span>{ap.navCompanies} ({companies.length})</span>
              </button>

              <button
                type="button"
                onClick={() => handleSidebarNav('categories')}
                className={`cs-dash-nav-item ${sidebarSection === 'categories' ? 'is-active' : ''}`}
              >
                <LayoutGrid className="icon-sm" />
                <span>{ap.navCategories} ({jobCategories.length})</span>
              </button>
            </nav>
          </div>

          <div className="cs-dash-sidebar-footer">
            <button
              type="button"
              onClick={handleOpenAddCompany}
              className="cs-dash-sidebar-add"
            >
              <Plus className="icon-sm" />
              <span>{ap.addCompanyBtn}</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="cs-dash-sidebar-logout"
            >
              <LogOut className="icon-sm" />
              <span>{ap.logout}</span>
            </button>
          </div>
        </aside>

        {/* RIGHT WORKSPACE: UNIFIED HEADER + MAIN CANVAS */}
        <div className="cs-admin-workspace">
          {/* UNIFIED SINGLE HEADER (Search, Language, Admin, Back to Website) */}
          <header className="cs-dash-topbar cs-admin-topbar">
            <div className="cs-admin-header-search">
              <Search className="icon-sm cs-dash-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ap.searchPlaceholder}
                className="cs-admin-header-search-input"
                aria-label="Search dashboard"
              />
            </div>

            <div className="cs-dash-topbar-right" onClick={(e) => e.stopPropagation()}>
              <div className="cs-admin-notif-group">
                {/* SEEKER NOTIFICATION BELL + POPOVER */}
                <div className="cs-admin-notif-wrap">
                  <button
                    type="button"
                    onClick={handleToggleSeekerPopover}
                    className={`cs-admin-notif-btn cs-admin-notif-seeker ${activeNotifPopover === 'seeker' ? 'is-open' : ''}`}
                    aria-label="Seeker notifications"
                    aria-expanded={activeNotifPopover === 'seeker'}
                  >
                    <Bell className="icon-sm" />
                    <span className="cs-admin-notif-label">Seeker</span>
                    <span className="cs-admin-notif-badge cs-admin-notif-badge-blue">
                      {seekerNotifications.length}
                    </span>
                  </button>

                  {activeNotifPopover === 'seeker' && (
                    <div
                      className="cs-admin-notif-popover"
                      role="region"
                      aria-label="Job Seeker Notifications"
                    >
                      <div className="cs-admin-notif-popover-head">
                        <span className="cs-admin-notif-popover-title">Seeker Activity</span>
                        <div className="cs-admin-notif-head-actions">
                          <span className="cs-admin-notif-pill cs-admin-notif-pill-blue">
                            {visibleSeekerItems.length} New
                          </span>
                          {visibleSeekerItems.length > 0 && (
                            <button
                              type="button"
                              onClick={handleMarkSeekerSeen}
                              className="cs-admin-notif-mark-btn"
                            >
                              Mark as seen
                            </button>
                          )}
                        </div>
                      </div>

                      {visibleSeekerItems.length === 0 ? (
                        <div className="cs-admin-notif-empty">
                          <div className="cs-admin-notif-empty-icon cs-admin-notif-empty-icon-blue">
                            <CheckCircle2 className="icon-md" />
                          </div>
                          <div className="cs-admin-notif-empty-title">No new job applications</div>
                          <p className="cs-admin-notif-empty-desc">
                            All messages have been seen and removed. New notifications will appear here when candidates apply for a job.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              handleSidebarNav('applications');
                              setActiveNotifPopover(null);
                              setOpenSeekerItems([]);
                            }}
                            className="cs-admin-notif-history-btn"
                          >
                            View Application History
                          </button>
                        </div>
                      ) : (
                        <div className="cs-admin-notif-list">
                          {visibleSeekerItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                handleSidebarNav('applications');
                                setActiveNotifPopover(null);
                                setOpenSeekerItems([]);
                              }}
                              className="cs-admin-notif-item cs-admin-notif-item-btn"
                            >
                              <span className="cs-admin-notif-dot cs-admin-notif-dot-blue" aria-hidden="true" />
                              <div className="cs-admin-notif-body">
                                <div className="cs-admin-notif-item-title">{item.title}</div>
                                <div className="cs-admin-notif-item-meta">
                                  <span>{item.meta}</span>
                                  <span className="cs-admin-notif-time">{item.time}</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* POSTER NOTIFICATION BELL + POPOVER */}
                <div className="cs-admin-notif-wrap">
                  <button
                    type="button"
                    onClick={handleTogglePosterPopover}
                    className={`cs-admin-notif-btn cs-admin-notif-poster ${activeNotifPopover === 'poster' ? 'is-open' : ''}`}
                    aria-label="Poster notifications"
                    aria-expanded={activeNotifPopover === 'poster'}
                  >
                    <Bell className="icon-sm" />
                    <span className="cs-admin-notif-label">Poster</span>
                    <span className="cs-admin-notif-badge cs-admin-notif-badge-dark">
                      {posterNotifications.length}
                    </span>
                  </button>

                  {activeNotifPopover === 'poster' && (
                    <div
                      className="cs-admin-notif-popover"
                      role="region"
                      aria-label="Job Poster Notifications"
                    >
                      <div className="cs-admin-notif-popover-head">
                        <span className="cs-admin-notif-popover-title">Job Poster Activity</span>
                        <div className="cs-admin-notif-head-actions">
                          <span className="cs-admin-notif-pill cs-admin-notif-pill-dark">
                            {visiblePosterItems.length} New
                          </span>
                          {visiblePosterItems.length > 0 && (
                            <button
                              type="button"
                              onClick={handleMarkPosterSeen}
                              className="cs-admin-notif-mark-btn"
                            >
                              Mark as seen
                            </button>
                          )}
                        </div>
                      </div>

                      {visiblePosterItems.length === 0 ? (
                        <div className="cs-admin-notif-empty">
                          <div className="cs-admin-notif-empty-icon cs-admin-notif-empty-icon-green">
                            <CheckCircle2 className="icon-md" />
                          </div>
                          <div className="cs-admin-notif-empty-title">No new job posts</div>
                          <p className="cs-admin-notif-empty-desc">
                            All messages have been seen and removed. New notifications will appear here when employers post new jobs.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              handleSidebarNav('jobs');
                              setActiveNotifPopover(null);
                              setOpenPosterItems([]);
                            }}
                            className="cs-admin-notif-history-btn"
                          >
                            View Job Post History
                          </button>
                        </div>
                      ) : (
                        <div className="cs-admin-notif-list">
                          {visiblePosterItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                handleSidebarNav('jobs');
                                setActiveNotifPopover(null);
                                setOpenPosterItems([]);
                              }}
                              className="cs-admin-notif-item cs-admin-notif-item-btn"
                            >
                              <span className="cs-admin-notif-dot cs-admin-notif-dot-dark" aria-hidden="true" />
                              <div className="cs-admin-notif-body">
                                <div className="cs-admin-notif-item-title">{item.title}</div>
                                <div className="cs-admin-notif-item-meta">
                                  <span>{item.meta}</span>
                                  <span className="cs-admin-notif-time">{item.time}</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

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
                          if (onLanguageChange) {
                            onLanguageChange(item.code);
                          } else {
                            setGlobalLang(item.code);
                          }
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

              <div className="cs-dash-user-pill cs-admin-user-pill">
                <span className="cs-dash-user-name">
                  {displayName}
                </span>
                <span className="cs-dash-user-role">
                  {loggedInUser?.role || 'admin'}
                </span>
              </div>

              <button
                type="button"
                onClick={onBackToWebsite}
                className="cs-dash-btn cs-dash-btn-secondary cs-admin-back-btn"
              >
                <ArrowLeft className="icon-sm" />
                <span>{ap.backToWebsite}</span>
              </button>
            </div>
          </header>

          {/* MAIN CONTENT AREA (#f8fafc Light Slate Canvas) */}
          <main className="cs-dash-main cs-admin-main">
            <div className="cs-page-corner-notif">
              <button
                type="button"
                onClick={() => {
                  if (sidebarSection !== 'overview') {
                    setSidebarSection('overview');
                  } else if (onBackToWebsite) {
                    onBackToWebsite();
                  }
                }}
                className="cs-admin-notif-btn cs-page-notif-btn"
                aria-label="Close Page"
                title={sidebarSection !== 'overview' ? 'Back to Overview' : 'Back to Website'}
              >
                <X className="icon-sm" />
              </button>
            </div>
            {/* VIEW 1: OVERVIEW */}
            {sidebarSection === 'overview' && (
              <>
                <div className="cs-dash-summary-grid">
                  <div className="cs-dash-card">
                    <div className="cs-dash-card-label">{ap.statApplications}</div>
                    <div className="cs-dash-card-value">{jobApplications.length}</div>
                  </div>

                  <div className="cs-dash-card">
                    <div className="cs-dash-card-label">{ap.statLiveJobs}</div>
                    <div className="cs-dash-card-value">{jobs.length}</div>
                  </div>

                  <div className="cs-dash-card">
                    <div className="cs-dash-card-label">{ap.statCompanies}</div>
                    <div className="cs-dash-card-value">{companies.length}</div>
                  </div>

                  <div className="cs-dash-card">
                    <div className="cs-dash-card-label">{ap.statActiveCities}</div>
                    <div className="cs-dash-card-value cs-dash-card-value-sm">
                      {activeCitiesLabel}
                    </div>
                  </div>
                </div>

                <div className="cs-dash-filter-row">
                  <div className="cs-dash-panel">
                    <div className="cs-dash-panel-head">
                      <h2 className="cs-dash-panel-title">Job Categories</h2>
                      {selectedCategory !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setSelectedCategory('all')}
                          className="cs-dash-link-btn"
                        >
                          Show All
                        </button>
                      )}
                    </div>

                    <div className="cs-dash-cat-rows">
                      {sortedCategories.map((cat) => {
                        const isSelected = selectedCategory === cat.id;
                        const count = categoryCounts[cat.id] || 0;
                        const pct = jobs.length > 0 ? Math.min(100, Math.round((count / jobs.length) * 100 * 3)) : 0;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategoryClick(cat.id)}
                            className={`cs-dash-cat-row cs-saas-cat-row ${isSelected ? 'is-active' : ''}`}
                          >
                            <div className="cs-saas-cat-row-top">
                              <span className="cs-dash-cat-name">{cat.name}</span>
                              <span className="cs-dash-cat-count">{count}</span>
                            </div>
                            <span className="cs-saas-cat-bar-track" aria-hidden="true">
                              <span
                                className="cs-saas-cat-bar-fill"
                                style={{ width: `${Math.max(10, pct)}%` }}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="cs-dash-panel">
                    <div className="cs-dash-search-action-row">
                      <div className="cs-dash-search-wrap">
                        <Search className="icon-sm cs-dash-search-icon" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search job title, company, or city..."
                          className="cs-dash-search-input"
                          aria-label="Search jobs, companies, or applications"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenAddCompany}
                        className="cs-dash-btn cs-dash-btn-primary shrink-0"
                      >
                        <Plus className="icon-sm" />
                        <span>+ Add Company</span>
                      </button>
                    </div>

                    <div className="cs-dash-panel-head">
                      <span className="cs-dash-sub-label">Maharashtra Cities</span>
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
                      <strong>{filteredCompanies.length}</strong> verified companies
                      {selectedCity !== 'All' ? ` in ${selectedCity}` : ''}
                      {selectedCategory !== 'all' && (
                        <>
                          {' '}• Category: <strong>{activeCategoryName}</strong>
                        </>
                      )}
                      {searchQuery.trim() && (
                        <>
                          {' '}matching <strong>&quot;{searchQuery.trim()}&quot;</strong>
                        </>
                      )}
                      .
                    </p>
                  </div>
                </div>

                <div className="cs-dash-panel">
                  <div className="cs-dash-panel-head">
                    <h2 className="cs-dash-panel-title">Job Seeker &amp; Company Key Terms</h2>
                    <span className="cs-dash-filter-meta">
                      Job Seekers: <strong>{workerKeyMetrics.totalWorkers}</strong> • Resumes:{' '}
                      <strong>{workerKeyMetrics.resumesReady}</strong> • Saved Jobs:{' '}
                      <strong>{savedJobsCount}</strong> • Progressed:{' '}
                      <strong>{workerKeyMetrics.progressed}</strong> | Companies:{' '}
                      <strong>{employerKeyMetrics.totalEmployers}</strong> • Hired:{' '}
                      <strong>{employerKeyMetrics.totalHired}</strong>
                    </span>
                  </div>
                </div>

                <div className="cs-dash-table-card">
                  <div className="cs-dash-table-header">
                    <div className="cs-dash-tabs" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'applications'}
                        onClick={() => setActiveTab('applications')}
                        className={`cs-dash-tab ${activeTab === 'applications' ? 'is-active' : ''}`}
                      >
                        Job Seeker Applications ({filteredApplications.length})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'workers'}
                        onClick={() => setActiveTab('workers')}
                        className={`cs-dash-tab ${activeTab === 'workers' ? 'is-active' : ''}`}
                      >
                        Job Seekers ({filteredWorkers.length})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'employers'}
                        onClick={() => setActiveTab('employers')}
                        className={`cs-dash-tab ${activeTab === 'employers' ? 'is-active' : ''}`}
                      >
                        Companies ({filteredEmployers.length})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'jobs'}
                        onClick={() => setActiveTab('jobs')}
                        className={`cs-dash-tab ${activeTab === 'jobs' ? 'is-active' : ''}`}
                      >
                        Live Jobs ({filteredJobs.length})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'companies'}
                        onClick={() => setActiveTab('companies')}
                        className={`cs-dash-tab ${activeTab === 'companies' ? 'is-active' : ''}`}
                      >
                        Verified Companies ({filteredCompanies.length})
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
                    {activeTab === 'workers' && renderWorkersSummaryTable()}
                    {activeTab === 'employers' && renderEmployersSummaryTable()}
                    {activeTab === 'jobs' && renderJobsTable()}
                    {activeTab === 'companies' && renderCompaniesTable()}
                  </div>
                </div>
              </>
            )}

            {/* VIEW 2: WORKER APPLICATIONS */}
            {sidebarSection === 'applications' && (
              <>
                <div className="cs-dash-panel">
                  <div className="cs-dash-panel-head">
                    <div>
                      <h2 className="cs-dash-panel-title">
                        Job Seeker Applications ({filteredApplications.length})
                      </h2>
                      <p className="cs-dash-filter-meta">
                        Track job seekers who applied to jobs on CareerSetu
                      </p>
                    </div>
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
                      placeholder="Search job seeker name, mobile/email, job role, or city..."
                      className="cs-dash-search-input"
                      aria-label="Search job seeker applications"
                    />
                  </div>

                  <div className="cs-dash-city-chips" role="group" aria-label="Quick city filters">
                    {QUICK_CITIES.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedCity(city)}
                        className={`cs-dash-chip ${selectedCity === city ? 'is-active' : ''}`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cs-dash-table-card">
                  <div className="cs-dash-table-wrap">{renderApplicationsTable()}</div>
                </div>
              </>
            )}

            {/* VIEW 2B: WORKERS KEY TERMS */}
            {sidebarSection === 'workers' && (
              <>
                <div className="cs-dash-panel">
                  <div className="cs-dash-panel-head">
                    <div>
                      <h2 className="cs-dash-panel-title">
                        Job Seekers Key Terms ({filteredWorkers.length})
                      </h2>
                      <p className="cs-dash-filter-meta">
                        Resumes Ready: <strong>{workerKeyMetrics.resumesReady}</strong> • Saved Jobs:{' '}
                        <strong>{savedJobsCount}</strong> • Progressed:{' '}
                        <strong>{workerKeyMetrics.progressed}</strong>
                      </p>
                    </div>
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
                      placeholder="Search job seeker name, contact, city, or status..."
                      className="cs-dash-search-input"
                      aria-label="Search job seekers key terms"
                    />
                  </div>
                </div>

                <div className="cs-dash-table-card">
                  <div className="cs-dash-table-wrap">{renderWorkersSummaryTable()}</div>
                </div>
              </>
            )}

            {/* VIEW 2C: EMPLOYERS KEY TERMS */}
            {sidebarSection === 'employers' && (
              <>
                <div className="cs-dash-panel">
                  <div className="cs-dash-panel-head">
                    <div>
                      <h2 className="cs-dash-panel-title">
                        Companies Key Terms ({filteredEmployers.length})
                      </h2>
                      <p className="cs-dash-filter-meta">
                        Applicants: <strong>{employerKeyMetrics.totalApplicants}</strong> • Hired:{' '}
                        <strong>{employerKeyMetrics.totalHired}</strong>
                      </p>
                    </div>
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
                      placeholder="Search company, city, plan, or payment method..."
                      className="cs-dash-search-input"
                      aria-label="Search companies key terms"
                    />
                  </div>
                </div>

                <div className="cs-dash-table-card">
                  <div className="cs-dash-table-wrap">{renderEmployersSummaryTable()}</div>
                </div>
              </>
            )}

            {/* VIEW 3: LIVE JOBS */}
            {sidebarSection === 'jobs' && (
              <>
                <div className="cs-dash-panel">
                  <div className="cs-dash-panel-head">
                    <div>
                      <h2 className="cs-dash-panel-title">Live Jobs ({filteredJobs.length})</h2>
                      <p className="cs-dash-filter-meta">
                        Category: <strong>{activeCategoryName}</strong>
                        {selectedCity !== 'All' ? ` • City: ${selectedCity}` : ''}
                      </p>
                    </div>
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
                      placeholder="Search by job role, company, or location..."
                      className="cs-dash-search-input"
                      aria-label="Search live jobs"
                    />
                  </div>

                  <div className="cs-dash-city-chips" role="group" aria-label="Quick city filters">
                    {QUICK_CITIES.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedCity(city)}
                        className={`cs-dash-chip ${selectedCity === city ? 'is-active' : ''}`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cs-dash-table-card">
                  <div className="cs-dash-table-wrap">{renderJobsTable()}</div>
                </div>
              </>
            )}

            {/* VIEW 4: VERIFIED COMPANIES */}
            {sidebarSection === 'companies' && (
              <>
                <div className="cs-dash-panel">
                  <div className="cs-dash-panel-head">
                    <div>
                      <h2 className="cs-dash-panel-title">
                        Verified Companies ({filteredCompanies.length})
                      </h2>
                      <p className="cs-dash-filter-meta">
                        Browse verified employers across Maharashtra cities
                      </p>
                    </div>
                    <div className="cs-dash-actions">
                      <button
                        type="button"
                        onClick={handleReset}
                        disabled={!hasActiveFilters}
                        className="cs-dash-reset-btn"
                      >
                        <RotateCcw className="icon-xs" />
                        <span>Reset</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleOpenAddCompany}
                        className="cs-dash-btn cs-dash-btn-primary"
                      >
                        <Plus className="icon-sm" />
                        <span>+ Add Company</span>
                      </button>
                    </div>
                  </div>

                  <div className="cs-dash-search-wrap">
                    <Search className="icon-sm cs-dash-search-icon" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search company name, city, category, or industry..."
                      className="cs-dash-search-input"
                      aria-label="Search verified companies"
                    />
                  </div>

                  <div className="cs-dash-city-chips" role="group" aria-label="Quick city filters">
                    {QUICK_CITIES.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedCity(city)}
                        className={`cs-dash-chip ${selectedCity === city ? 'is-active' : ''}`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cs-dash-table-card">
                  <div className="cs-dash-table-wrap">{renderCompaniesTable()}</div>
                </div>
              </>
            )}

            {/* VIEW 5: CATEGORIES */}
            {sidebarSection === 'categories' && (
              <>
                <div className="cs-dash-panel cs-admin-cat-panel">
                  <div className="cs-dash-panel-head">
                    <div>
                      <h2 className="cs-dash-panel-title cs-admin-section-title">
                        Job Categories ({jobCategories.length})
                      </h2>
                      <p className="cs-dash-filter-meta">
                        Select a category card to filter live openings • Active: <strong>{activeCategoryName}</strong>
                      </p>
                    </div>
                    {selectedCategory !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('all')}
                        className="cs-dash-link-btn cs-admin-show-all-btn"
                      >
                        Show All
                      </button>
                    )}
                  </div>

                  <div className="cs-dash-cat-grid cs-admin-cat-grid">
                    {sortedCategories.map((cat) => {
                      const isSelected = selectedCategory === cat.id;
                      const IconComp = CATEGORY_ICONS[cat.id] || Briefcase;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryClick(cat.id)}
                          className={`cs-dash-cat-card cs-admin-cat-card ${isSelected ? 'is-active' : ''}`}
                        >
                          <div className="cs-admin-cat-card-left">
                            <span className="cs-admin-cat-icon-box" aria-hidden="true">
                              <IconComp className="icon-sm" />
                            </span>
                            <span className="cs-dash-cat-name cs-admin-cat-name">{cat.name}</span>
                          </div>
                          <span className="cs-dash-cat-card-count cs-admin-cat-badge">
                            {categoryCounts[cat.id] || 0} jobs • {companyCategoryCounts[cat.id] || 0} cos
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="cs-dash-table-card cs-admin-table-card">
                  <div className="cs-dash-table-header cs-admin-table-header">
                    <div className="cs-dash-tabs">
                      <span className="cs-dash-tab is-active">
                        {activeCategoryName} ({filteredJobs.length})
                      </span>
                    </div>

                    <div className="cs-admin-table-tools">
                      <div className="cs-dash-table-search">
                        <Search className="icon-xs cs-dash-search-icon" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Filter table..."
                          className="cs-dash-table-search-input"
                          aria-label="Filter category jobs"
                        />
                      </div>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="cs-dash-reset-btn"
                        >
                          <RotateCcw className="icon-xs" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="cs-dash-table-wrap">{renderJobsTable()}</div>
                </div>
              </>
            )}
          </main>
        </div>
      </div>
      <AddCompanyModal
        isOpen={addCompanyModalOpen}
        onClose={() => setAddCompanyModalOpen(false)}
        onAddCompany={onAddCompany}
      />
    </section>
  );
}
