import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, Globe, Menu, Plus, X } from 'lucide-react';
import { getUserDisplayName } from './userDisplay';
import { useLanguage } from '../context/LanguageContext';
import {
  APPLICATIONS_STORAGE_KEY,
  CHARGES_PLANS,
  DEFAULT_CATEGORIES,
  DEFAULT_LANGUAGES,
  EMPLOYER_PLAN_STORAGE_KEY,
  getSuggestedSalary
} from './jobPoster/jobPosterConstants';
import JobPosterSidebar from './jobPoster/JobPosterSidebar';
import JobPosterOverviewPage from './jobPoster/JobPosterOverviewPage';
import JobPosterPostJobPage from './jobPoster/JobPosterPostJobPage';
import JobPosterManageJobsPage from './jobPoster/JobPosterManageJobsPage';
import JobPosterApplicationsPage from './jobPoster/JobPosterApplicationsPage';
import JobPosterChargesModal from './jobPoster/JobPosterChargesModal';

function readStoredEmployerPlan() {
  try {
    const raw = window.localStorage.getItem(EMPLOYER_PLAN_STORAGE_KEY);
    if (!raw) {
      return {
        planId: 'plan-100',
        price: 100,
        jobsLeft: 3,
        isUnlimited: false,
        paymentMethod: 'UPI'
      };
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.planId === 'string') {
      return {
        planId: parsed.planId,
        price: Number(parsed.price) || 100,
        jobsLeft: parsed.isUnlimited ? null : Math.max(0, Number(parsed.jobsLeft) || 0),
        isUnlimited: Boolean(parsed.isUnlimited),
        paymentMethod: parsed.paymentMethod || 'UPI'
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    planId: 'plan-100',
    price: 100,
    jobsLeft: 3,
    isUnlimited: false,
    paymentMethod: 'UPI'
  };
}

function writeStoredEmployerPlan(planState) {
  try {
    window.localStorage.setItem(EMPLOYER_PLAN_STORAGE_KEY, JSON.stringify(planState));
  } catch {
    // ignore storage errors
  }
}

export default function JobPosterDashboard(props) {
  if (!props.loggedInUser || props.loggedInUser.role !== 'employer') {
    return null;
  }
  return <JobPosterDashboardContent {...props} />;
}

function JobPosterDashboardContent({
  jobs = [],
  applications = [],
  jobApplications,
  categories = DEFAULT_CATEGORIES,
  loggedInUser,
  lang = 'en',
  languages = DEFAULT_LANGUAGES,
  activeLanguage = null,
  onLanguageChange,
  openPostFormInitially = false,
  onPostJob,
  onUpdateApplicationStatus,
  onLogout,
  onBackToWebsite
}) {
  const { ui, setLang: setGlobalLang } = useLanguage(lang);
  const ep = ui.employerPanel;
  const [activeNav, setActiveNav] = useState(openPostFormInitially ? 'post-job' : 'dashboard');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedJobFilterId, setSelectedJobFilterId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [publishNotice, setPublishNotice] = useState('');

  const [employerPlan, setEmployerPlan] = useState(readStoredEmployerPlan);
  const [chargesModalOpen, setChargesModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(() => readStoredEmployerPlan().planId);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    () => readStoredEmployerPlan().paymentMethod
  );

  const companyName =
    loggedInUser?.company || getUserDisplayName(loggedInUser, 'Partner Company');
  const posterName = getUserDisplayName(loggedInUser, 'Employer');
  const posterContact = loggedInUser?.emailOrMobile || loggedInUser?.phone || 'Verified Account';

  const jobCategories = (categories.length > 0 ? categories : DEFAULT_CATEGORIES).filter(
    (cat) => cat.id !== 'all'
  );

  const initialCategory = jobCategories[0]?.id || 'factory';
  const [postJobForm, setPostJobForm] = useState({
    title: '',
    company: companyName,
    location: 'Pune, Maharashtra',
    category: initialCategory,
    salaryTier: 'Fresher',
    type: 'Full-Time',
    salary: getSuggestedSalary(initialCategory, 'Fresher')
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

  const currentLanguage =
    activeLanguage ||
    languages.find((item) => item.code === lang) ||
    languages[0] ||
    DEFAULT_LANGUAGES[0];

  const effectiveApplications =
    jobApplications !== undefined
      ? jobApplications
      : applications.length > 0
        ? applications
        : localApplications;

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const categoryOk = selectedCategory === 'all' || job.category === selectedCategory;
      const queryOk =
        !q ||
        (job.title || '').toLowerCase().includes(q) ||
        (job.company || '').toLowerCase().includes(q) ||
        (job.location || '').toLowerCase().includes(q);
      return categoryOk && queryOk;
    });
  }, [jobs, selectedCategory, searchQuery]);

  const applicantCountByJobId = useMemo(() => {
    const counts = {};
    effectiveApplications.forEach((app) => {
      if (app.jobId !== undefined && app.jobId !== null) {
        counts[app.jobId] = (counts[app.jobId] || 0) + 1;
      }
    });
    return counts;
  }, [effectiveApplications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return effectiveApplications.filter((app) => {
      const jobMatch = selectedJobFilterId === null || app.jobId === selectedJobFilterId;
      const queryMatch =
        !q ||
        (app.workerName || app.applicantName || '').toLowerCase().includes(q) ||
        (app.jobTitle || '').toLowerCase().includes(q) ||
        (app.company || '').toLowerCase().includes(q);
      return jobMatch && queryMatch;
    });
  }, [effectiveApplications, selectedJobFilterId, searchQuery]);

  const shortlistedCount = useMemo(
    () => effectiveApplications.filter((app) => app.status === 'Shortlisted').length,
    [effectiveApplications]
  );

  const interviewsScheduledCount = useMemo(
    () =>
      effectiveApplications.filter(
        (app) => app.status === 'Interview' || app.status === 'Interview Scheduled'
      ).length,
    [effectiveApplications]
  );

  const handleStatusChange = (applicationId, nextStatus) => {
    if (onUpdateApplicationStatus) {
      onUpdateApplicationStatus(applicationId, nextStatus);
      return;
    }
    setLocalApplications((prev) => {
      const updated = prev.map((app) =>
        app.id === applicationId ? { ...app, status: nextStatus } : app
      );
      try {
        window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleOpenChargesModal = () => {
    setMobileNavOpen(false);
    setChargesModalOpen(true);
  };

  const handleConfirmPayment = (e) => {
    e.preventDefault();
    const chosenPlan =
      CHARGES_PLANS.find((plan) => plan.id === selectedPlanId) || CHARGES_PLANS[0];
    const nextPlanState = {
      planId: chosenPlan.id,
      price: chosenPlan.price,
      jobsLeft: chosenPlan.isUnlimited ? null : chosenPlan.jobs,
      isUnlimited: chosenPlan.isUnlimited,
      paymentMethod: selectedPaymentMethod,
      updatedAt: new Date().toISOString()
    };
    setEmployerPlan(nextPlanState);
    writeStoredEmployerPlan(nextPlanState);
    setChargesModalOpen(false);
    setActiveNav('post-job');
  };

  const handlePublishJob = (e) => {
    e.preventDefault();
    if (!postJobForm.title.trim()) return;
    if (!employerPlan.isUnlimited && employerPlan.jobsLeft <= 0) {
      setChargesModalOpen(true);
      return;
    }
    const payload = {
      title: postJobForm.title.trim(),
      company: postJobForm.company.trim() || companyName,
      location: postJobForm.location.trim() || 'Maharashtra',
      category: postJobForm.category,
      salaryTier: postJobForm.salaryTier || 'Fresher',
      type: postJobForm.type,
      salary: postJobForm.salary.trim() || getSuggestedSalary(postJobForm.category, postJobForm.salaryTier)
    };
    if (onPostJob) {
      onPostJob(payload);
    }
    if (!employerPlan.isUnlimited) {
      const nextPlanState = {
        ...employerPlan,
        jobsLeft: Math.max(0, employerPlan.jobsLeft - 1),
        updatedAt: new Date().toISOString()
      };
      setEmployerPlan(nextPlanState);
      writeStoredEmployerPlan(nextPlanState);
    }
    setPublishNotice(`"${payload.title}" ${ep.publishedSuffix}`);
    setPostJobForm((prev) => ({
      ...prev,
      title: ''
    }));
    setTimeout(() => setPublishNotice(''), 4000);
  };

  const handleSidebarNav = (navKey) => {
    if (navKey === 'post-job') {
      handleOpenChargesModal();
      return;
    }
    setActiveNav(navKey);
    if (navKey !== 'applications') {
      setSelectedJobFilterId(null);
    }
    setMobileNavOpen(false);
  };

  const handleViewApplicantsForJob = (jobId) => {
    setSelectedJobFilterId(jobId);
    setActiveNav('applications');
  };

  const creditsBadgeText = employerPlan.isUnlimited
    ? ep.unlimitedPosts
    : `${employerPlan.jobsLeft} ${employerPlan.jobsLeft === 1 ? ep.postSingular : ep.postsPlural} ${ep.leftLabel}`;

  return (
    <section
      className="cs-dashboard cs-employer-panel cs-split-panel cs-admin-dashboard"
      aria-label="CareerSetu Job Poster Dashboard"
      onClick={() => {
        if (langMenuOpen) setLangMenuOpen(false);
      }}
    >
      <div className="cs-dash-shell cs-admin-shell">
        <JobPosterSidebar
          mobileNavOpen={mobileNavOpen}
          companyName={companyName}
          posterName={posterName}
          posterContact={posterContact}
          activeNav={activeNav}
          onSelectNav={handleSidebarNav}
          filteredJobsCount={filteredJobs.length}
          applicationsCount={effectiveApplications.length}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          jobCategories={jobCategories}
          onLogout={onLogout}
        />

        <div className="cs-split-right-col cs-admin-workspace">
          <header className="cs-dash-topbar cs-admin-topbar">
            <div className="cs-dash-topbar-left">
              <button
                type="button"
                className="cs-admin-mobile-menu"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileNavOpen}
                aria-controls="cs-employer-navigation"
              >
                {mobileNavOpen ? <X className="icon-sm" /> : <Menu className="icon-sm" />}
              </button>
              <span className="cs-dash-panel-title cs-admin-section-title">
                {ep.portalTitle}
              </span>
            </div>

            <div
              className="cs-dash-topbar-right cs-admin-topbar-right"
              onClick={(e) => e.stopPropagation()}
            >
              <span
                className={`cs-emp-jobs-left-badge${
                  !employerPlan.isUnlimited && employerPlan.jobsLeft === 0 ? ' is-depleted' : ''
                }`}
              >
                {ep.planLabel} <strong>₹{employerPlan.price}</strong> • <strong>{creditsBadgeText}</strong>
              </span>
              <button
                type="button"
                onClick={handleOpenChargesModal}
                className="cs-dash-btn cs-dash-btn-primary cs-emp-add-job-btn"
              >
                <Plus className="icon-sm" />
                <span>{ep.postNewJobBtn}</span>
              </button>
              <div className="cs-dash-user-pill cs-admin-user-pill">
                <span className="cs-dash-user-name">{companyName}</span>
                <span className="cs-dash-user-role">{ep.roleLabel}</span>
              </div>
              <button
                type="button"
                onClick={onBackToWebsite}
                className="cs-dash-btn cs-dash-btn-secondary cs-admin-back-btn"
              >
                <ArrowLeft className="icon-sm" />
                <span>{ep.backToWebsite}</span>
              </button>
              <div className="cs-admin-lang-wrap">
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((prev) => !prev)}
                  className="cs-admin-lang-btn"
                  aria-label={ep.selectLanguage}
                  aria-expanded={langMenuOpen}
                >
                  <Globe className="icon-sm cs-admin-lang-icon" />
                  <span>{currentLanguage.label}</span>
                  <span className="cs-admin-lang-dot" aria-hidden="true" />
                  <ChevronDown
                    className={`icon-xs cs-admin-chevron ${langMenuOpen ? 'is-open' : ''}`}
                  />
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
                        className={`cs-admin-lang-item ${
                          item.code === currentLanguage.code ? 'is-active' : ''
                        }`}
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
              <JobPosterOverviewPage
                filteredJobs={filteredJobs}
                effectiveApplications={effectiveApplications}
                shortlistedCount={shortlistedCount}
                interviewsScheduledCount={interviewsScheduledCount}
                jobCategories={jobCategories}
                applicantCountByJobId={applicantCountByJobId}
                onViewApplicantsForJob={handleViewApplicantsForJob}
              />
            )}

            {activeNav === 'post-job' && (
              <JobPosterPostJobPage
                postJobForm={postJobForm}
                setPostJobForm={setPostJobForm}
                jobCategories={jobCategories}
                publishNotice={publishNotice}
                onPublishJob={handlePublishJob}
              />
            )}

            {activeNav === 'manage-jobs' && (
              <JobPosterManageJobsPage
                filteredJobs={filteredJobs}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                jobCategories={jobCategories}
                applicantCountByJobId={applicantCountByJobId}
                onViewApplicantsForJob={handleViewApplicantsForJob}
              />
            )}

            {activeNav === 'applications' && (
              <JobPosterApplicationsPage
                filteredApplications={filteredApplications}
                selectedJobFilterId={selectedJobFilterId}
                onClearJobFilter={() => setSelectedJobFilterId(null)}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onStatusChange={handleStatusChange}
              />
            )}
          </main>
        </div>
      </div>

      <JobPosterChargesModal
        open={chargesModalOpen}
        selectedPlanId={selectedPlanId}
        onSelectPlanId={setSelectedPlanId}
        selectedPaymentMethod={selectedPaymentMethod}
        onSelectPaymentMethod={setSelectedPaymentMethod}
        onClose={() => setChargesModalOpen(false)}
        onConfirmPayment={handleConfirmPayment}
        onOpenPostForm={() => {
          setChargesModalOpen(false);
          setActiveNav('post-job');
        }}
      />
    </section>
  );
}
