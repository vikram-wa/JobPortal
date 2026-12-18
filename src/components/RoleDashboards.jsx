import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  MapPin,
  Plus,
  Users
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const EMPLOYER_STATUS_OPTIONS = ['Pending', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

const STATUS_BADGE_CLASS = {
  Applied: 'cs-status-badge cs-status-applied',
  Pending: 'cs-status-badge cs-status-pending',
  Shortlisted: 'cs-status-badge cs-status-shortlisted',
  Interview: 'cs-status-badge cs-status-interview',
  Selected: 'cs-status-badge cs-status-selected',
  Rejected: 'cs-status-badge cs-status-rejected'
};

export function WorkerDashboard({
  loggedInUser,
  applications = [],
  totalLiveJobs = 0,
  onBackToWebsite
}) {
  const [statusFilter, setStatusFilter] = useState('All');

  const myApplications = useMemo(() => {
    if (!loggedInUser) return [];
    const userContact = (loggedInUser.emailOrMobile || '').trim().toLowerCase();
    const userName = (loggedInUser.name || '').trim().toLowerCase();
    return applications.filter((app) => {
      const appContact = (app.workerContact || '').trim().toLowerCase();
      const appName = (app.workerName || '').trim().toLowerCase();
      if (userContact && appContact) {
        return appContact === userContact;
      }
      return appName === userName;
    });
  }, [applications, loggedInUser]);

  const filteredApplications = useMemo(() => {
    if (statusFilter === 'All') return myApplications;
    return myApplications.filter((app) => (app.status || 'Applied') === statusFilter);
  }, [myApplications, statusFilter]);

  const activeProgressCount = useMemo(
    () =>
      myApplications.filter((app) =>
        ['Shortlisted', 'Interview', 'Selected'].includes(app.status || 'Applied')
      ).length,
    [myApplications]
  );

  return (
    <section className="cs-dashboard" aria-label="Worker Dashboard">
      <div className="cs-dash-shell">
        <header className="cs-dash-topbar">
          <div className="cs-dash-topbar-left">
            <BrandLogo lightText={false} tagline="WORK • HIRE • GROW" />
          </div>

          <div className="cs-dash-topbar-right">
            <div className="cs-dash-user-pill">
              <span className="cs-dash-user-name">{loggedInUser?.name || 'Worker'}</span>
              <span className="cs-dash-user-role">worker</span>
            </div>
            <button
              type="button"
              onClick={onBackToWebsite}
              className="cs-dash-btn cs-dash-btn-secondary"
            >
              <ArrowLeft className="icon-sm" />
              <span>Browse Jobs</span>
            </button>
          </div>
        </header>

        <div className="cs-dash-role-body">
          <div className="cs-dash-summary-grid cs-dash-summary-grid-3">
            <div className="cs-dash-card">
              <div className="cs-dash-card-label">My Applications</div>
              <div className="cs-dash-card-value">{myApplications.length}</div>
            </div>
            <div className="cs-dash-card">
              <div className="cs-dash-card-label">Shortlisted / Interview</div>
              <div className="cs-dash-card-value">{activeProgressCount}</div>
            </div>
            <div className="cs-dash-card">
              <div className="cs-dash-card-label">Live Jobs Available</div>
              <div className="cs-dash-card-value">{totalLiveJobs}</div>
            </div>
          </div>

          <div className="cs-dash-table-card">
            <div className="cs-dash-table-header">
              <div className="cs-dash-tabs" role="tablist" aria-label="Application status filter">
                {['All', 'Applied', 'Shortlisted', 'Interview'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`cs-dash-tab ${statusFilter === tab ? 'is-active' : ''}`}
                  >
                    {tab === 'All' ? `My Applications (${myApplications.length})` : tab}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onBackToWebsite}
                className="cs-dash-btn cs-dash-btn-primary"
              >
                <Briefcase className="icon-sm" />
                <span>Find &amp; Apply to Jobs</span>
              </button>
            </div>

            <div className="cs-dash-table-wrap">
              <table className="cs-dash-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="cs-dash-empty">
                        No applications yet. Browse the public job directory and click &quot;Apply&quot; to get started.
                      </td>
                    </tr>
                  ) : (
                    filteredApplications.map((app) => {
                      const status = app.status || 'Applied';
                      return (
                        <tr key={app.id}>
                          <td className="cs-dash-cell-strong">{app.jobTitle}</td>
                          <td>{app.company}</td>
                          <td>
                            <span className="cs-inline-loc">
                              <MapPin className="icon-xs text-amber shrink-0" />
                              {app.location}
                            </span>
                          </td>
                          <td className="cs-dash-posted">{app.appliedAt}</td>
                          <td>
                            <span className={STATUS_BADGE_CLASS[status] || STATUS_BADGE_CLASS.Applied}>
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function EmployerDashboard({
  loggedInUser,
  jobs = [],
  applications = [],
  categories = [],
  openPostFormInitially = false,
  onPostJob,
  onUpdateApplicationStatus,
  onBackToWebsite
}) {
  const [showPostForm, setShowPostForm] = useState(openPostFormInitially);
  const [jobForm, setJobForm] = useState({
    title: '',
    category: 'transport',
    company: loggedInUser?.company || '',
    location: 'Pune, Maharashtra',
    salary: '₹20,000 - ₹28,000 / mo',
    type: 'Full-Time'
  });

  const jobCategories = useMemo(
    () => categories.filter((c) => c.id !== 'all'),
    [categories]
  );

  const employerKey = (loggedInUser?.emailOrMobile || loggedInUser?.name || '').trim().toLowerCase();
  const employerCompany = (loggedInUser?.company || '').trim().toLowerCase();

  const myPostedJobs = useMemo(
    () =>
      jobs.filter((job) => {
        if (job.employerKey && job.employerKey.toLowerCase() === employerKey) {
          return true;
        }
        if (employerCompany && (job.company || '').trim().toLowerCase() === employerCompany) {
          return true;
        }
        return false;
      }),
    [jobs, employerKey, employerCompany]
  );

  const myJobIds = useMemo(() => new Set(myPostedJobs.map((j) => j.id)), [myPostedJobs]);

  const myApplicants = useMemo(
    () =>
      applications.filter(
        (app) =>
          myJobIds.has(app.jobId) ||
          (employerCompany && (app.company || '').trim().toLowerCase() === employerCompany)
      ),
    [applications, myJobIds, employerCompany]
  );

  const handleSubmitJob = (e) => {
    e.preventDefault();
    if (!jobForm.title.trim() || !jobForm.location.trim()) return;
    onPostJob({
      title: jobForm.title.trim(),
      category: jobForm.category,
      company: (jobForm.company || loggedInUser?.company || loggedInUser?.name || 'Verified Employer').trim(),
      location: jobForm.location.trim(),
      salary: jobForm.salary.trim() || '₹18,000 - ₹25,000 / mo',
      type: jobForm.type
    });
    setJobForm((prev) => ({
      ...prev,
      title: ''
    }));
    setShowPostForm(false);
  };

  return (
    <section className="cs-dashboard" aria-label="Employer Dashboard">
      <div className="cs-dash-shell">
        <header className="cs-dash-topbar">
          <div className="cs-dash-topbar-left">
            <BrandLogo lightText={false} tagline="WORK • HIRE • GROW" />
          </div>

          <div className="cs-dash-topbar-right">
            <div className="cs-dash-user-pill">
              <span className="cs-dash-user-name">
                {loggedInUser?.company || loggedInUser?.name || 'Employer'}
              </span>
              <span className="cs-dash-user-role">employer</span>
            </div>
            <button
              type="button"
              onClick={() => setShowPostForm((prev) => !prev)}
              className="cs-dash-btn cs-dash-btn-primary"
            >
              <Plus className="icon-sm" />
              <span>Post New Job</span>
            </button>
            <button
              type="button"
              onClick={onBackToWebsite}
              className="cs-dash-btn cs-dash-btn-secondary"
            >
              <ArrowLeft className="icon-sm" />
              <span>Back to Website</span>
            </button>
          </div>
        </header>

        <div className="cs-dash-role-body">
          <div className="cs-dash-summary-grid cs-dash-summary-grid-3">
            <div className="cs-dash-card">
              <div className="cs-dash-card-label">My Posted Jobs</div>
              <div className="cs-dash-card-value">{myPostedJobs.length}</div>
            </div>
            <div className="cs-dash-card">
              <div className="cs-dash-card-label">Applicants for My Jobs</div>
              <div className="cs-dash-card-value">{myApplicants.length}</div>
            </div>
            <div className="cs-dash-card">
              <div className="cs-dash-card-label">Shortlisted / Selected</div>
              <div className="cs-dash-card-value">
                {myApplicants.filter((a) => ['Shortlisted', 'Interview', 'Selected'].includes(a.status)).length}
              </div>
            </div>
          </div>

          {showPostForm && (
            <div className="cs-dash-panel">
              <div className="cs-dash-panel-head">
                <h2 className="cs-dash-panel-title">Post New Job Opening</h2>
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="cs-dash-link-btn"
                >
                  Cancel
                </button>
              </div>
              <form onSubmit={handleSubmitJob} className="cs-employer-post-form">
                <div className="cs-employer-form-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-job-title">Job Title</label>
                    <input
                      id="emp-job-title"
                      type="text"
                      required
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                      placeholder="e.g., CNC Machine Operator"
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-job-cat">Category</label>
                    <select
                      id="emp-job-cat"
                      value={jobForm.category}
                      onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                      className="form-input"
                    >
                      {jobCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-job-company">Company Name</label>
                    <input
                      id="emp-job-company"
                      type="text"
                      required
                      value={jobForm.company}
                      onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                      placeholder="Your company name"
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-job-loc">City / Location</label>
                    <input
                      id="emp-job-loc"
                      type="text"
                      required
                      value={jobForm.location}
                      onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                      placeholder="e.g., Chakan MIDC, Pune"
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-job-salary">Monthly Salary</label>
                    <input
                      id="emp-job-salary"
                      type="text"
                      required
                      value={jobForm.salary}
                      onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                      placeholder="₹20,000 - ₹28,000 / mo"
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="emp-job-type">Shift / Type</label>
                    <select
                      id="emp-job-type"
                      value={jobForm.type}
                      onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                      className="form-input"
                    >
                      <option value="Full-Time">Full-Time</option>
                      <option value="Day Shift">Day Shift</option>
                      <option value="Rotational Shift">Rotational Shift</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>
                <div className="cs-employer-form-actions">
                  <button type="submit" className="cs-dash-btn cs-dash-btn-primary">
                    <CheckCircle2 className="icon-sm" />
                    <span>Publish Job Opening</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* MY POSTED JOBS */}
          <div className="cs-dash-table-card">
            <div className="cs-dash-table-header">
              <div className="cs-dash-panel-head-inline">
                <Briefcase className="icon-sm text-emerald-mid" />
                <h2 className="cs-dash-panel-title">My Posted Jobs ({myPostedJobs.length})</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPostForm(true)}
                className="cs-dash-link-btn"
              >
                + Post Another Job
              </button>
            </div>
            <div className="cs-dash-table-wrap">
              <table className="cs-dash-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Salary</th>
                    <th>Shift / Posted</th>
                  </tr>
                </thead>
                <tbody>
                  {myPostedJobs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="cs-dash-empty">
                        You have not posted any jobs yet. Click &quot;Post New Job&quot; above to publish your first opening.
                      </td>
                    </tr>
                  ) : (
                    myPostedJobs.map((job) => (
                      <tr key={job.id}>
                        <td className="cs-dash-cell-strong">{job.title}</td>
                        <td>{job.company}</td>
                        <td>{job.location}</td>
                        <td className="cs-dash-cell-salary">{job.salary}</td>
                        <td>
                          <span className="cs-dash-badge">{job.type}</span>
                          <span className="cs-dash-posted">{job.posted}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* APPLICANTS FOR MY JOBS */}
          <div className="cs-dash-table-card">
            <div className="cs-dash-table-header">
              <div className="cs-dash-panel-head-inline">
                <Users className="icon-sm text-emerald-mid" />
                <h2 className="cs-dash-panel-title">Applicants for My Jobs ({myApplicants.length})</h2>
              </div>
            </div>
            <div className="cs-dash-table-wrap">
              <table className="cs-dash-table">
                <thead>
                  <tr>
                    <th>Worker Name</th>
                    <th>Contact</th>
                    <th>Applied Job</th>
                    <th>Applied Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myApplicants.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="cs-dash-empty">
                        No applicants for your posted jobs yet.
                      </td>
                    </tr>
                  ) : (
                    myApplicants.map((app) => {
                      const currentStatus = app.status || 'Pending';
                      return (
                        <tr key={app.id}>
                          <td className="cs-dash-cell-strong">{app.workerName}</td>
                          <td>{app.workerContact || '-'}</td>
                          <td className="cs-dash-cell-strong">{app.jobTitle}</td>
                          <td className="cs-dash-posted">{app.appliedAt}</td>
                          <td>
                            <select
                              aria-label={`Status for ${app.workerName}`}
                              value={EMPLOYER_STATUS_OPTIONS.includes(currentStatus) ? currentStatus : 'Pending'}
                              onChange={(e) => onUpdateApplicationStatus(app.id, e.target.value)}
                              className="cs-status-select"
                            >
                              {EMPLOYER_STATUS_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
