import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Banknote,
  CheckCircle2,
  ChevronDown,
  Globe,
  Home,
  Layers,
  LogOut,
  Menu,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Users,
  X
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { getUserDisplayName } from './userDisplay';

const DEFAULT_LANGUAGES = [{ code: 'en', label: 'English' }];

const QUICK_CITIES = ['All', 'Pune', 'Mumbai', 'Sangli', 'Kolhapur', 'Nashik'];

const DEFAULT_CATEGORIES = [
  { id: 'transport', name: 'Transport & Logistics' },
  { id: 'electrician', name: 'Electrician & Technical' },
  { id: 'security', name: 'Security & Facility' },
  { id: 'office', name: 'Office & Admin Staff' },
  { id: 'factory', name: 'Manufacturing & Plant' },
  { id: 'it', name: 'IT & Digital Support' },
  { id: 'healthcare', name: 'Healthcare & Hospital' }
];

const EMPLOYER_STATUS_OPTIONS = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Shift-Based'];
const AUTO_SALARY = '₹16,000 - ₹26,000 / mo';
const EMPLOYER_PLANS = [
  { id: 'trial', employees: 1, name: 'Single Job Trial', price: 1, discountPercent: 0 },
  { id: 'pack-3', employees: 3, name: 'Starter Pack', price: 100, discountPercent: 0 },
  { id: 'pack-6', employees: 6, name: 'Growth Pack', price: 180, discountPercent: 10 },
  { id: 'pack-12', employees: 12, name: 'Business Pack', price: 320, discountPercent: 20 },
  { id: 'unlimited', employees: null, name: 'Unlimited Pack', price: 1499, discountPercent: 0 }
];
const PAYMENT_OPTIONS = [
  { id: 'UPI', label: 'Online UPI / QR', icon: QrCode },
  { id: 'PhonePe', label: 'PhonePe Online', icon: Smartphone },
  { id: 'Cash', label: 'Cash / Counter', icon: Banknote }
];

export default function EmployerPanelSection(props) {
  if (!props.loggedInUser || props.loggedInUser.role !== 'employer') {
    return null;
  }
  return <EmployerPanelContent {...props} />;
}

function EmployerPanelContent({
  jobs = [],
  companies = [],
  applications = [],
  jobApplications,
  categories = DEFAULT_CATEGORIES,
  loggedInUser,
  lang = 'en',
  languages = DEFAULT_LANGUAGES,
  activeLanguage = null,
  onLanguageChange,
  openPostFormInitially = false,
  initialJobsLeft = 2,
  initialPlanId = 'pack-3',
  onPostJob,
  onUpdateApplicationStatus,
  onEmployerStateChange,
  onAddCompanyClick,
  onLogout,
  onBackToWebsite
}) {
  const [sidebarSection, setSidebarSection] = useState('overview');
  const [activeTab, setActiveTab] = useState('applications');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activePlanId, setActivePlanId] = useState(initialPlanId);
  const [jobsLeft, setJobsLeft] = useState(initialJobsLeft);
  const [postDrawerOpen, setPostDrawerOpen] = useState(Boolean(openPostFormInitially));
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlanId);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('UPI');
  const [isSalaryAuto, setIsSalaryAuto] = useState(true);
  const [publishNotice, setPublishNotice] = useState('');

  const createInitialPostJobForm = () => ({
    title: 'CNC Operator',
    company: loggedInUser?.company || 'Shiv Traders',
    location: 'Pune, Maharashtra',
    category: 'factory',
    type: 'Full-Time',
    salary: AUTO_SALARY
  });

  const [postJobForm, setPostJobForm] = useState(createInitialPostJobForm);
  const activePlan =
    EMPLOYER_PLANS.find((plan) => plan.id === activePlanId) || EMPLOYER_PLANS[1];
  const isUnlimitedPlan = activePlan.id === 'unlimited';
  const hasRemainingQuota = isUnlimitedPlan || jobsLeft > 0;
  const remainingLabel = isUnlimitedPlan
    ? 'Unlimited'
    : `${jobsLeft} ${jobsLeft === 1 ? 'Job' : 'Jobs'}`;
  const activePlanStatusText = `Active Plan: ${activePlan.name} (₹${activePlan.price.toLocaleString('en-IN')}) • Remaining: ${remainingLabel}`;
  const selectedPlan =
    EMPLOYER_PLANS.find((plan) => plan.id === selectedPlanId) || EMPLOYER_PLANS[0];

  const currentLanguage =
    activeLanguage ||
    languages.find((item) => item.code === lang) ||
    languages[0] ||
    DEFAULT_LANGUAGES[0];
  const displayName = getUserDisplayName(loggedInUser, 'Company');
  const displayIdentifier =
    (loggedInUser?.emailOrMobile || loggedInUser?.email || '').trim() || displayName;
  const activeCitiesLabel = QUICK_CITIES.slice(1).join(', ');

  const effectiveApplications = useMemo(
    () => (Array.isArray(jobApplications) ? jobApplications : applications),
    [jobApplications, applications]
  );

  const jobCategories = useMemo(
    () => categories.filter((cat) => cat.id !== 'all'),
    [categories]
  );
  const activeCategoryName =
    selectedCategory === 'all'
      ? 'All Categories'
      : jobCategories.find((category) => category.id === selectedCategory)?.name || 'Category';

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

  const sortedCategories = useMemo(
    () => [...jobCategories].sort((a, b) => (categoryCounts[b.id] || 0) - (categoryCounts[a.id] || 0)),
    [jobCategories, categoryCounts]
  );

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cityLower = selectedCity !== 'All' ? selectedCity.toLowerCase() : '';

    return effectiveApplications.filter((app) => {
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
    });
  }, [effectiveApplications, selectedCity, searchQuery]);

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
    setMobileNavOpen(false);
    if (section === 'applications') {
      setActiveTab('applications');
    } else if (section === 'jobs') {
      setActiveTab('jobs');
    } else if (section === 'companies') {
      setActiveTab('companies');
    }
  };

  const handleOpenAddJobModal = () => {
    setPublishNotice('');
    if (!hasRemainingQuota) {
      setSelectedPlanId(activePlanId || 'pack-3');
      setSelectedPaymentMethod('UPI');
      setPlanModalOpen(true);
      return;
    }
    setPostDrawerOpen(true);
  };

  const handleOpenPlansModal = () => {
    setSelectedPlanId(activePlanId || 'pack-3');
    setPlanModalOpen(true);
  };

  const handleSelectEmployerPlan = (plan) => {
    setSelectedPlanId(plan.id);
  };

  const handlePayAndOpenJobForm = () => {
    setActivePlanId(selectedPlan.id);
    const nextJobsLeft =
      selectedPlan.id === 'unlimited'
        ? 0
        : (isUnlimitedPlan ? selectedPlan.employees || 1 : jobsLeft + (selectedPlan.employees || 1));
    setJobsLeft(nextJobsLeft);
    if (onEmployerStateChange) {
      onEmployerStateChange({
        key: displayIdentifier,
        employerName: displayName,
        company: postJobForm.company || loggedInUser?.company || displayName,
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        planPrice: selectedPlan.price,
        jobsLeft: selectedPlan.id === 'unlimited' ? 'Unlimited' : nextJobsLeft,
        paymentMethod: selectedPaymentMethod
      });
    }
    setPlanModalOpen(false);
    setPostDrawerOpen(true);
  };

  const handleResetAutoSalary = () => {
    setPostJobForm((prev) => ({ ...prev, salary: AUTO_SALARY }));
    setIsSalaryAuto(true);
  };

  const handleAddJobModalSubmit = (e) => {
    e.preventDefault();
    if (!hasRemainingQuota) {
      setPlanModalOpen(true);
      return;
    }
    const title = postJobForm.title.trim();
    const company = (postJobForm.company || 'Shiv Traders').trim();
    const location = postJobForm.location.trim();
    if (!title || !company || !location) return;

    if (onPostJob) {
      onPostJob({
        title,
        company,
        location,
        type: postJobForm.type,
        category: postJobForm.category,
        salary: postJobForm.salary.trim() || AUTO_SALARY,
        employeesNeeded: activePlan.employees,
        postingCharge: activePlan.price,
        paymentMethod: selectedPaymentMethod,
        plan: activePlan.name
      });
    }
    const nextJobsLeft = isUnlimitedPlan ? jobsLeft : Math.max(0, jobsLeft - 1);
    if (!isUnlimitedPlan) {
      setJobsLeft(nextJobsLeft);
    }
    if (onEmployerStateChange) {
      onEmployerStateChange({
        key: displayIdentifier,
        employerName: displayName,
        company,
        city: location,
        planId: activePlan.id,
        planName: activePlan.name,
        planPrice: activePlan.price,
        jobsLeft: isUnlimitedPlan ? 'Unlimited' : nextJobsLeft,
        paymentMethod: selectedPaymentMethod
      });
    }
    setPublishNotice(
      isUnlimitedPlan
        ? `"${title}" published! Unlimited plan active.`
        : `"${title}" published! 1 credit used.`
    );
    setPostJobForm({
      ...createInitialPostJobForm(),
      title: ''
    });
    setIsSalaryAuto(true);
    setActiveTab('jobs');
    if (sidebarSection !== 'overview') {
      setSidebarSection('jobs');
    }
  };

  const hasActiveFilters =
    selectedCategory !== 'all' || selectedCity !== 'All' || searchQuery.trim() !== '';

  const renderApplicationsTable = () => (
    <table className="cs-dash-table">
      <thead>
        <tr>
          <th>Job Seeker Name</th>
          <th>Mobile / Email</th>
          <th>Applied Job Role</th>
          <th>Company &amp; City</th>
          <th>Applied Time</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {filteredApplications.length === 0 ? (
          <tr>
            <td colSpan={6} className="cs-dash-empty">
              No job seeker applications recorded yet.
            </td>
          </tr>
        ) : (
          filteredApplications.map((app) => {
            const currentStatus = EMPLOYER_STATUS_OPTIONS.includes(app.status)
              ? app.status
              : 'Applied';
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
                  <select
                    value={currentStatus}
                    onChange={(e) =>
                      onUpdateApplicationStatus && onUpdateApplicationStatus(app.id, e.target.value)
                    }
                    className="cs-status-select"
                    aria-label={`Update status for ${app.workerName}`}
                  >
                    {EMPLOYER_STATUS_OPTIONS.map((statusOpt) => (
                      <option key={statusOpt} value={statusOpt}>
                        {statusOpt}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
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
        </tr>
      </thead>
      <tbody>
        {filteredJobs.length === 0 ? (
          <tr>
            <td colSpan={6} className="cs-dash-empty">
              No matching live jobs found. Try clearing your filters.
            </td>
          </tr>
        ) : (
          filteredJobs.map((job) => {
            const isVerified = job.verified !== false;
            return (
              <tr key={job.id}>
                <td className="cs-dash-cell-strong">
                  {job.title}
                  {job.employeesNeeded ? (
                    <span className="cs-emp-openings-pill">{job.employeesNeeded} Employees</span>
                  ) : null}
                </td>
                <td>{job.company}</td>
                <td>{job.location}</td>
                <td className="cs-dash-cell-salary">{job.salary}</td>
                <td>
                  <span className="cs-dash-badge">{job.type}</span>
                  <span className="cs-dash-posted">{job.posted}</span>
                </td>
                <td>
                  {isVerified ? (
                    <span className="cs-dash-verified cs-emp-admin-synced-badge">
                      <span className="cs-live-dot" aria-hidden="true" />
                      <span>Live • Admin Synced</span>
                    </span>
                  ) : (
                    <span className="cs-dash-unverified">Pending</span>
                  )}
                </td>
              </tr>
            );
          })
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
        </tr>
      </thead>
      <tbody>
        {filteredCompanies.length === 0 ? (
          <tr>
            <td colSpan={5} className="cs-dash-empty">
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
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  return (
    <section
      className="cs-dashboard cs-employer-panel cs-split-panel cs-admin-dashboard"
      aria-label="CareerSetu Company Panel"
      onClick={() => {
        if (langMenuOpen) setLangMenuOpen(false);
      }}
    >
      <div className="cs-dash-shell cs-admin-shell">
        <aside
          className={`cs-dash-sidebar cs-admin-sidebar${mobileNavOpen ? ' is-mobile-open' : ''}`}
          aria-label="Company Navigation"
          id="cs-employer-navigation"
        >
          <div className="cs-sidebar-top">
            <div className="cs-sidebar-brand cs-admin-sidebar-brand">
              <BrandLogo lightText={true} tagline="WORK • HIRE • GROW" />
            </div>

              <nav className="cs-dash-nav">
                <button
                  type="button"
                  onClick={() => handleSidebarNav('overview')}
                  className={`cs-dash-nav-item ${sidebarSection === 'overview' ? 'is-active' : ''}`}
                >
                  <Home className="icon-sm" />
                  <span>Overview</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSidebarNav('applications')}
                  className={`cs-dash-nav-item ${sidebarSection === 'applications' ? 'is-active' : ''}`}
                >
                  <Users className="icon-sm" />
                  <span>Job Seeker Applications ({effectiveApplications.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSidebarNav('jobs')}
                  className={`cs-dash-nav-item ${sidebarSection === 'jobs' ? 'is-active' : ''}`}
                >
                  <Briefcase className="icon-sm" />
                  <span>Live Jobs ({jobs.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSidebarNav('companies')}
                  className={`cs-dash-nav-item ${sidebarSection === 'companies' ? 'is-active' : ''}`}
                >
                  <ShieldCheck className="icon-sm" />
                  <span>Verified Companies ({companies.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSidebarNav('categories')}
                  className={`cs-dash-nav-item ${sidebarSection === 'categories' ? 'is-active' : ''}`}
                >
                  <Layers className="icon-sm" />
                  <span>Categories ({jobCategories.length})</span>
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

          <div className="cs-split-right-col cs-admin-workspace">
            <header className="cs-dash-topbar cs-admin-topbar">
              <div className="cs-dash-topbar-left">
                <button
                  type="button"
                  className="cs-admin-mobile-menu"
                  onClick={() => setMobileNavOpen((isOpen) => !isOpen)}
                  aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  aria-expanded={mobileNavOpen}
                  aria-controls="cs-employer-navigation"
                >
                  {mobileNavOpen ? <X className="icon-sm" /> : <Menu className="icon-sm" />}
                </button>
                <div className="cs-admin-mobile-brand">
                  <BrandLogo lightText={true} tagline="WORK • HIRE • GROW" />
                </div>
                <span className="cs-dash-panel-title cs-admin-section-title">Company Portal</span>
              </div>

              <div
                className="cs-dash-topbar-right cs-admin-topbar-right"
                onClick={(e) => e.stopPropagation()}
              >
                <span
                  className={`cs-emp-jobs-left-badge${!hasRemainingQuota ? ' is-depleted' : ''}`}
                  aria-label={activePlanStatusText}
                >
                  Active Plan:{' '}
                  <strong>
                    {activePlan.name} (₹{activePlan.price.toLocaleString('en-IN')})
                  </strong>
                  {' • '}
                  Remaining: <strong>{remainingLabel}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleOpenPlansModal}
                  className="cs-dash-btn cs-dash-btn-secondary cs-emp-view-plans-btn"
                >
                  <span>View All Plans</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenAddJobModal}
                  className="cs-dash-btn cs-dash-btn-primary cs-emp-add-job-btn"
                >
                  <Plus className="icon-sm" />
                  <span>Add Job</span>
                </button>
                <div className="cs-dash-user-pill cs-admin-user-pill">
                  <span className="cs-dash-user-name">{displayIdentifier}</span>
                  <span className="cs-dash-user-role">Company</span>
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

            <div className={`cs-emp-workspace-body${postDrawerOpen ? ' has-drawer' : ''}`}>
              <main className="cs-dash-main cs-admin-main">
            {sidebarSection === 'overview' && (
              <>
                <div className="cs-dash-summary-grid">
                  <div className="cs-dash-card">
                    <div className="cs-dash-card-label">Job Seeker Applications</div>
                    <div className="cs-dash-card-value">{effectiveApplications.length}</div>
                  </div>

                  <div className="cs-dash-card">
                    <div className="cs-dash-card-label">Total Live Jobs</div>
                    <div className="cs-dash-card-value">{jobs.length}</div>
                  </div>

                  <div className="cs-dash-card">
                    <div className="cs-dash-card-label">Verified Companies</div>
                    <div className="cs-dash-card-value">{companies.length}</div>
                  </div>

                  <div className="cs-dash-card">
                    <div className="cs-dash-card-label">Active Cities</div>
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
                              <span className="cs-dash-cat-name-wrap">
                                <span className="cs-dash-cat-name">{cat.name}</span>
                                {cat.id === 'factory' && (
                                  <span className="cs-cat-live-pill">Live</span>
                                )}
                              </span>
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
                      {onAddCompanyClick && (
                        <button
                          type="button"
                          onClick={onAddCompanyClick}
                          className="cs-dash-btn cs-dash-btn-primary shrink-0"
                        >
                          <Plus className="icon-sm" />
                          <span>+ Add Company</span>
                        </button>
                      )}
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
                      {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
                      {selectedCategory !== 'all' ? ` • Category: ${activeCategoryName}` : ''}.
                    </p>

                    <div className="cs-emp-overview-summary" aria-label="Filtered overview">
                      <div className="cs-emp-overview-metrics">
                        <div className="cs-emp-overview-metric">
                          <span>Matching jobs</span>
                          <strong>{filteredJobs.length}</strong>
                        </div>
                        <div className="cs-emp-overview-metric">
                          <span>Applicants</span>
                          <strong>{filteredApplications.length}</strong>
                        </div>
                        <div className="cs-emp-overview-metric">
                          <span>Companies</span>
                          <strong>{filteredCompanies.length}</strong>
                        </div>
                      </div>

                      <div className="cs-emp-overview-matches">
                        <div className="cs-emp-overview-matches-heading">
                          <span>Admin-Synced Live Jobs</span>
                          <strong>{activeCategoryName}</strong>
                        </div>
                        {filteredJobs.length > 0 ? (
                          filteredJobs.slice(0, 3).map((job) => (
                            <div className="cs-emp-overview-match" key={job.id}>
                              <div className="cs-emp-overview-match-top">
                                <strong>{job.title}</strong>
                                {job.verified !== false && (
                                  <span className="cs-emp-admin-synced-badge">
                                    <span className="cs-live-dot" aria-hidden="true" />
                                    <span>Live • Admin Synced</span>
                                  </span>
                                )}
                              </div>
                              <span>{job.company} · {job.location}</span>
                            </div>
                          ))
                        ) : (
                          <p className="cs-emp-overview-empty">
                            No matching jobs. Try another city or search.
                          </p>
                        )}
                      </div>
                    </div>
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
                    {activeTab === 'jobs' && renderJobsTable()}
                    {activeTab === 'companies' && renderCompaniesTable()}
                  </div>
                </div>
              </>
            )}

            {sidebarSection === 'applications' && (
              <>
                <div className="cs-dash-panel">
                  <div className="cs-dash-panel-head">
                    <div>
                      <h2 className="cs-dash-panel-title">
                        Job Seeker Applications ({filteredApplications.length})
                      </h2>
                      <p className="cs-dash-filter-meta">
                        Review applicants and update hiring status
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
                      {onAddCompanyClick && (
                        <button
                          type="button"
                          onClick={onAddCompanyClick}
                          className="cs-dash-btn cs-dash-btn-primary"
                        >
                          <Plus className="icon-sm" />
                          <span>+ Add Company</span>
                        </button>
                      )}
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

            {sidebarSection === 'categories' && (
              <div className="cs-dash-panel">
                <div className="cs-dash-panel-head">
                  <div>
                    <h2 className="cs-dash-panel-title">
                      Job Categories ({jobCategories.length})
                    </h2>
                    <p className="cs-dash-filter-meta">
                      Select any category to filter live jobs
                    </p>
                  </div>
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
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          setSidebarSection('jobs');
                          setActiveTab('jobs');
                        }}
                        className={`cs-dash-cat-row cs-saas-cat-row ${isSelected ? 'is-active' : ''}`}
                      >
                        <div className="cs-saas-cat-row-top">
                          <span className="cs-dash-cat-name-wrap">
                            <span className="cs-dash-cat-name">{cat.name}</span>
                            {cat.id === 'factory' && (
                              <span className="cs-cat-live-pill">Live</span>
                            )}
                          </span>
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
            )}
          </main>

              {postDrawerOpen && (
                <aside
                  className="cs-emp-post-drawer"
                  aria-label="Post Job Drawer"
                >
                  <div className="cs-emp-post-drawer-header">
                    <div>
                      <span className="cs-emp-modal-badge">COMPANY JOB POSTING</span>
                      <h2 className="cs-emp-post-drawer-title">Post Job</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPostDrawerOpen(false)}
                      className="cs-emp-modal-close"
                      aria-label="Close Post Job Drawer"
                    >
                      <X className="icon-sm" />
                    </button>
                  </div>

                  <form onSubmit={handleAddJobModalSubmit} className="cs-emp-post-drawer-form">
                    {publishNotice && (
                      <div className="cs-emp-publish-notice" role="status">
                        {publishNotice}
                      </div>
                    )}

                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Job Title *</span>
                      <input
                        type="text"
                        required
                        value={postJobForm.title}
                        onChange={(e) => setPostJobForm({ ...postJobForm, title: e.target.value })}
                        placeholder="CNC Operator"
                        className="cs-dash-compact-input"
                      />
                    </label>

                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Company Name *</span>
                      <input
                        type="text"
                        required
                        value={postJobForm.company}
                        onChange={(e) => setPostJobForm({ ...postJobForm, company: e.target.value })}
                        placeholder="Shiv Traders"
                        className="cs-dash-compact-input"
                      />
                    </label>

                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Location *</span>
                      <input
                        type="text"
                        required
                        value={postJobForm.location}
                        onChange={(e) => setPostJobForm({ ...postJobForm, location: e.target.value })}
                        placeholder="Pune, Maharashtra"
                        className="cs-dash-compact-input"
                      />
                    </label>

                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Category</span>
                      <select
                        value={postJobForm.category}
                        onChange={(e) => setPostJobForm({ ...postJobForm, category: e.target.value })}
                        className="cs-dash-compact-input"
                      >
                        {jobCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="cs-worker-field">
                      <span className="cs-worker-field-label">Job Type</span>
                      <select
                        value={postJobForm.type}
                        onChange={(e) => setPostJobForm({ ...postJobForm, type: e.target.value })}
                        className="cs-dash-compact-input"
                      >
                        {JOB_TYPES.map((typeOpt) => (
                          <option key={typeOpt} value={typeOpt}>
                            {typeOpt}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="cs-worker-field cs-emp-salary-field">
                      <div className="cs-emp-salary-label-row">
                        <label className="cs-worker-field-label" htmlFor="cs-emp-salary">
                          Salary (₹)
                        </label>
                        <span className={`cs-emp-auto-salary${isSalaryAuto ? ' is-active' : ''}`}>
                          Auto Salary
                        </span>
                        <button
                          type="button"
                          className="cs-emp-reset-salary"
                          onClick={handleResetAutoSalary}
                        >
                          Reset Auto
                        </button>
                      </div>
                      <input
                        id="cs-emp-salary"
                        type="text"
                        value={postJobForm.salary}
                        onChange={(e) => {
                          setPostJobForm({ ...postJobForm, salary: e.target.value });
                          setIsSalaryAuto(false);
                        }}
                        placeholder={AUTO_SALARY}
                        className="cs-dash-compact-input cs-emp-salary-input"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!hasRemainingQuota}
                      className="cs-dash-btn cs-dash-btn-primary cs-emp-publish-btn"
                    >
                      <span>
                        {isUnlimitedPlan
                          ? 'Publish Job (Unlimited Plan)'
                          : 'Publish Job (Uses 1 Credit)'}
                      </span>
                    </button>

                    {!hasRemainingQuota && (
                      <button
                        type="button"
                        onClick={() => setPlanModalOpen(true)}
                        className="cs-dash-btn cs-dash-btn-secondary cs-emp-publish-btn"
                      >
                        <span>Choose a Hiring Plan</span>
                      </button>
                    )}
                  </form>
                </aside>
              )}
            </div>
          </div>
        </div>

      {planModalOpen && (
        <div
          className="cs-emp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cs-emp-plan-title"
          onClick={() => setPlanModalOpen(false)}
        >
          <div
            className="cs-emp-modal-card cs-emp-plan-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cs-emp-modal-header">
              <div>
                <span className="cs-emp-modal-badge">COMPANY JOB POSTING</span>
                <h2 id="cs-emp-plan-title" className="cs-emp-modal-title">
                  Choose a Hiring Plan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="cs-emp-modal-close"
                aria-label="Close Choose a Hiring Plan"
              >
                <X className="icon-sm" />
              </button>
            </div>

            <div className="cs-emp-plan-modal-content">
              <p className="cs-emp-plan-intro">
                {hasRemainingQuota
                  ? `Your ${activePlan.name} is active (${remainingLabel} remaining). Inspect plans or upgrade anytime.`
                  : 'Your job quota has run out. Select a hiring plan and payment option to continue posting.'}
              </p>
              <div className="cs-emp-plan-grid" role="group" aria-label="Hiring plans">
                {EMPLOYER_PLANS.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    className={`cs-emp-plan-card${selectedPlanId === plan.id ? ' is-selected' : ''}${activePlanId === plan.id ? ' is-active-plan' : ''}`}
                    onClick={() => handleSelectEmployerPlan(plan)}
                    aria-pressed={selectedPlanId === plan.id}
                  >
                    <span className="cs-emp-plan-name">{plan.name}</span>
                    <strong>₹{plan.price.toLocaleString('en-IN')}</strong>
                    <span className="cs-emp-plan-employees">
                      {plan.id === 'unlimited'
                        ? 'Unlimited job posts'
                        : plan.employees === 1
                          ? '1 job post'
                          : `${plan.employees} job posts`}
                    </span>
                    {activePlanId === plan.id ? (
                      <span className="cs-emp-plan-discount cs-emp-plan-active-tag">
                        Active
                      </span>
                    ) : plan.discountPercent > 0 ? (
                      <span className="cs-emp-plan-discount">
                        {plan.discountPercent}% off
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>

              <div className="cs-emp-plan-payment">
                <span className="cs-emp-payment-label">Select Online Payment Option</span>
                <div
                  className="cs-emp-payment-options"
                  role="radiogroup"
                  aria-label="Select Online Payment Option"
                >
                  {PAYMENT_OPTIONS.map(({ id, label, icon: PaymentIcon }) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={selectedPaymentMethod === id}
                      onClick={() => setSelectedPaymentMethod(id)}
                      className={`cs-emp-payment-option${selectedPaymentMethod === id ? ' is-active' : ''}`}
                    >
                      <PaymentIcon className="icon-sm" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="cs-emp-plan-modal-footer">
                <p className="cs-emp-demo-payment-note">
                  Demo checkout only — no real payment will be processed.
                </p>
                <div className="cs-emp-plan-selection-summary">
                  <span>{selectedPlan.name}</span>
                  <strong>₹{selectedPlan.price.toLocaleString('en-IN')}</strong>
                </div>
                <div className="cs-emp-plan-modal-actions">
                  <button
                    type="button"
                    onClick={() => setPlanModalOpen(false)}
                    className="cs-dash-btn cs-dash-btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handlePayAndOpenJobForm}
                    className="cs-dash-btn cs-dash-btn-primary"
                  >
                    <span>Pay &amp; Open Job Form</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
