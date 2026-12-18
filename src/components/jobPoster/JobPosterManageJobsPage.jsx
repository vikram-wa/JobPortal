import React from 'react';
import { motion } from 'framer-motion';
import { Search, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function JobPosterManageJobsPage({
  filteredJobs,
  searchQuery,
  setSearchQuery,
  jobCategories,
  applicantCountByJobId,
  onViewApplicantsForJob
}) {
  const { t, ui } = useLanguage();
  const ep = ui.employerPanel;
  return (
    <motion.div
      className="cs-dash-section-card cs-jp-panel-card cs-jp-manage-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="cs-dash-section-header">
        <div>
          <h3 className="cs-dash-section-title">
            {ep.manageJobsTitle} ({filteredJobs.length})
          </h3>
          <p className="cs-dash-section-sub">{ep.manageJobsSub}</p>
        </div>
        <div className="cs-role-filter-bar">
          <div className="cs-role-search-wrap cs-jp-search-wrap">
            <Search className="icon-sm" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ep.searchJobsPlaceholder}
              className="cs-role-search-input"
            />
          </div>
        </div>
      </div>

      <div className="cs-dash-table-wrap">
        <table className="cs-dash-table cs-jp-table">
          <thead>
            <tr>
              <th>{ep.colJobTitle}</th>
              <th>{ep.colCategory}</th>
              <th>{ep.colLocation}</th>
              <th>{ep.colSalary}</th>
              <th>{ep.colType}</th>
              <th>{ep.colApplicants}</th>
              <th>{ep.colAction}</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.length === 0 ? (
              <tr>
                <td colSpan={7} className="cs-dash-empty-row">
                  {ep.emptyJobs}
                </td>
              </tr>
            ) : (
              filteredJobs.map((job) => {
                const catLabel =
                  t.categories?.[job.category] ||
                  jobCategories.find((c) => c.id === job.category)?.name ||
                  job.category ||
                  '';
                const count = applicantCountByJobId[job.id] || 0;
                return (
                  <tr key={job.id}>
                    <td className="cs-dash-cell-strong">{job.title}</td>
                    <td>{catLabel}</td>
                    <td>{job.location}</td>
                    <td className="cs-jp-salary-cell">{job.salary}</td>
                    <td>
                      <span className="cs-jp-type-pill">{job.type || 'Full-Time'}</span>
                    </td>
                    <td>
                      <span className="cs-status-badge cs-status-applied">{count}</span>
                    </td>
                    <td>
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
  );
}
