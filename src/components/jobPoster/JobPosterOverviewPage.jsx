import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, CalendarCheck2, UserCheck, Users } from 'lucide-react';
import { STATUS_BADGE_CLASS } from './jobPosterConstants';
import { useLanguage } from '../../context/LanguageContext';

const KPI_CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const KPI_CARD_VARIANTS = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
  }
};

export default function JobPosterOverviewPage({
  filteredJobs,
  effectiveApplications,
  shortlistedCount,
  interviewsScheduledCount,
  jobCategories,
  applicantCountByJobId,
  onViewApplicantsForJob
}) {
  const { t, ui } = useLanguage();
  const ep = ui.employerPanel;
  const wp = ui.workerPanel;

  const kpiItems = [
    {
      key: 'openings',
      icon: Briefcase,
      iconClass: 'cs-kpi-icon-blue',
      accentClass: 'is-blue',
      label: ep.kpiOpenings,
      value: filteredJobs.length
    },
    {
      key: 'apps',
      icon: Users,
      iconClass: 'cs-kpi-icon-indigo',
      accentClass: 'is-indigo',
      label: ep.kpiTotalApps,
      value: effectiveApplications.length
    },
    {
      key: 'shortlisted',
      icon: UserCheck,
      iconClass: 'cs-kpi-icon-emerald',
      accentClass: 'is-emerald',
      label: ep.kpiShortlisted,
      value: shortlistedCount
    },
    {
      key: 'interviews',
      icon: CalendarCheck2,
      iconClass: 'cs-kpi-icon-amber',
      accentClass: 'is-amber',
      label: ep.kpiInterviews,
      value: interviewsScheduledCount
    }
  ];

  return (
    <>
      <motion.div
        className="cs-kpi-grid cs-role-kpi-grid cs-jp-kpi-sticky"
        variants={KPI_CONTAINER_VARIANTS}
        initial="hidden"
        animate="visible"
      >
        {kpiItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <motion.div
              key={item.key}
              className={`cs-kpi-card cs-jp-kpi-card ${item.accentClass}`}
              variants={KPI_CARD_VARIANTS}
              whileHover={{ y: -4, scale: 1.015 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <div className={`cs-kpi-icon cs-jp-kpi-icon ${item.iconClass}`}>
                <IconComponent className="icon-md" />
              </div>
              <div className="cs-jp-kpi-meta">
                <div className="cs-kpi-label">{item.label}</div>
                <div className="cs-kpi-value">{item.value}</div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="cs-emp-dashboard-split">
        <motion.div
          className="cs-dash-section-card cs-jp-panel-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="cs-dash-section-header">
            <div>
              <h3 className="cs-dash-section-title">{ep.pipelineTitle}</h3>
              <p className="cs-dash-section-sub">{ep.pipelineSub}</p>
            </div>
          </div>
          <div className="cs-dash-table-wrap">
            <table className="cs-dash-table cs-jp-table cs-jp-overview-table">
              <thead>
                <tr>
                  <th>{ep.colJobTitle}</th>
                  <th>{ep.colLocation}</th>
                  <th>{ep.colSalary}</th>
                  <th className="cs-jp-col-center">{ep.colApplicants}</th>
                  <th className="cs-jp-col-right">{ep.colAction}</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="cs-dash-empty-row">
                      {ep.emptyJobs}
                    </td>
                  </tr>
                ) : (
                  filteredJobs.slice(0, 8).map((job) => {
                    const catLabel =
                      t.categories?.[job.category] ||
                      jobCategories.find((c) => c.id === job.category)?.name ||
                      job.category ||
                      '';
                    const count = applicantCountByJobId[job.id] || 0;
                    return (
                      <tr key={job.id}>
                        <td>
                          <div className="cs-dash-cell-strong">{job.title}</div>
                          <div className="cs-jp-job-submeta">
                            <span>{catLabel}</span>
                            <span className="cs-jp-type-pill cs-jp-type-pill-sm">{job.type || 'Full-Time'}</span>
                          </div>
                        </td>
                        <td>{job.location}</td>
                        <td className="cs-jp-salary-cell">{job.salary}</td>
                        <td className="cs-jp-col-center">
                          <span className="cs-status-badge cs-status-applied">{count}</span>
                        </td>
                        <td className="cs-jp-col-right">
                          <button
                            type="button"
                            onClick={() => onViewApplicantsForJob(job.id)}
                            className="cs-dash-btn cs-dash-btn-secondary cs-dash-btn-sm cs-jp-action-btn"
                          >
                            <Users className="icon-xs" />
                            <span>{ep.viewApplicantsBtn}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          className="cs-dash-section-card cs-emp-recent-feed-card cs-jp-panel-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="cs-dash-section-header">
            <div>
              <h3 className="cs-dash-section-title">{ep.recentApplicantsTitle}</h3>
              <p className="cs-dash-section-sub">{ep.recentApplicantsSub}</p>
            </div>
          </div>
          {effectiveApplications.length === 0 ? (
            <div className="cs-dash-empty-card">{ep.emptyApplicants}</div>
          ) : (
            <ul className="cs-emp-recent-feed">
              {effectiveApplications.slice(0, 6).map((app) => {
                const rawStatus = app.status || 'Applied';
                const statusLabel = wp.statuses[rawStatus] || rawStatus;
                const displayName = app.workerName || app.applicantName || ep.colCandidate;
                const initial = (displayName || 'C').trim().charAt(0).toUpperCase();
                return (
                  <motion.li
                    key={app.id}
                    className="cs-emp-feed-item cs-jp-feed-item"
                    whileHover={{ x: 4, y: -1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  >
                    <div className="cs-jp-feed-avatar" aria-hidden="true">
                      {initial}
                    </div>
                    <div className="cs-emp-feed-main">
                      <div className="cs-emp-feed-name">{displayName}</div>
                      <div className="cs-emp-feed-role">{app.jobTitle}</div>
                      <div className="cs-emp-feed-meta">
                        {app.workerContact || app.applicantContact || '—'} • {app.appliedAt || '—'}
                      </div>
                    </div>
                    <div className="cs-emp-feed-actions">
                      <span className={STATUS_BADGE_CLASS[app.status] || STATUS_BADGE_CLASS.Applied}>
                        {statusLabel}
                      </span>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </motion.div>
      </div>
    </>
  );
}
