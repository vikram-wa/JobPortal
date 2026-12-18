import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Pencil, Search, Trash2, Users } from 'lucide-react';
import { STATUS_BADGE_CLASS, STATUS_OPTIONS } from './jobPosterConstants';
import { useLanguage } from '../../context/LanguageContext';

const POSTER_DELETED_APPS_KEY = 'careersetu-poster-deleted-apps';
const POSTER_EDITED_APPS_KEY = 'careersetu-poster-edited-apps';

const readStoredArray = (key) => {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

const readStoredObject = (key) => {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

export default function JobPosterApplicationsPage({
  filteredApplications,
  selectedJobFilterId,
  onClearJobFilter,
  searchQuery,
  setSearchQuery,
  onStatusChange
}) {
  const { ui } = useLanguage();
  const ep = ui.employerPanel;
  const wp = ui.workerPanel;
  const [deletedIds, setDeletedIds] = useState(() => readStoredArray(POSTER_DELETED_APPS_KEY));
  const [editedMap, setEditedMap] = useState(() => readStoredObject(POSTER_EDITED_APPS_KEY));
  const [selectedApp, setSelectedApp] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const visibleApplications = useMemo(
    () =>
      filteredApplications
        .filter((app) => !deletedIds.includes(String(app.id)))
        .map((app) => {
          const override = editedMap[String(app.id)];
          return override ? { ...app, ...override } : app;
        }),
    [filteredApplications, deletedIds, editedMap]
  );

  const handleDeleteApp = (app) => {
    const idKey = String(app.id);
    setDeletedIds((prev) => {
      if (prev.includes(idKey)) return prev;
      const next = [...prev, idKey];
      try {
        window.localStorage.setItem(POSTER_DELETED_APPS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    if (selectedApp?.id === app.id) {
      setSelectedApp(null);
    }
  };

  const handleSaveEdit = (appId, field, value) => {
    const idKey = String(appId);
    setEditedMap((prev) => {
      const next = {
        ...prev,
        [idKey]: { ...(prev[idKey] || {}), [field]: value }
      };
      try {
        window.localStorage.setItem(POSTER_EDITED_APPS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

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
            {ep.applicationsTitle} ({visibleApplications.length})
          </h3>
          <p className="cs-dash-section-sub">
            {selectedJobFilterId !== null ? ep.applicationsSubSelected : ep.applicationsSubAll}
          </p>
        </div>
        <div className="cs-role-filter-bar">
          {selectedJobFilterId !== null && (
            <button
              type="button"
              onClick={onClearJobFilter}
              className="cs-dash-btn cs-dash-btn-secondary cs-dash-btn-sm cs-jp-action-btn"
            >
              {ep.showAllApplicantsBtn}
            </button>
          )}
          <div className="cs-role-search-wrap cs-jp-search-wrap">
            <Search className="icon-sm" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ep.searchCandidatePlaceholder}
              className="cs-role-search-input"
            />
          </div>
        </div>
      </div>

      <div className="cs-dash-table-wrap">
        <table className="cs-dash-table cs-jp-table">
          <thead>
            <tr>
              <th>{ep.colCandidate}</th>
              <th>{ep.colAppliedRole}</th>
              <th>{ep.colContact}</th>
              <th>{ep.colExperience}</th>
              <th>{ep.colAppliedDate}</th>
              <th>{ep.colStatus}</th>
              <th>{ep.colUpdateStatus}</th>
              <th>{ep.colAction || 'Action'}</th>
            </tr>
          </thead>
          <tbody>
            {visibleApplications.length === 0 ? (
              <tr>
                <td colSpan={8} className="cs-dash-empty-row">
                  <div className="cs-jp-empty-state">
                    <span className="cs-jp-empty-icon" aria-hidden="true">
                      <Users className="icon-md" />
                    </span>
                    <span>{ep.emptyFilteredApps}</span>
                  </div>
                </td>
              </tr>
            ) : (
              visibleApplications.map((app) => {
                const rawStatus = app.status || 'Applied';
                const statusLabel = wp.statuses[rawStatus] || rawStatus;
                const candidateName = app.workerName || app.applicantName || ep.colCandidate;
                const isEditing = editingId === app.id;
                return (
                  <tr key={app.id}>
                    <td className="cs-dash-cell-strong">{candidateName}</td>
                    <td>{app.jobTitle}</td>
                    <td>{app.workerContact || app.applicantContact || '—'}</td>
                    <td>
                      {isEditing ? (
                        <input
                          type="text"
                          defaultValue={app.workerExperience || app.applicantExperience || ''}
                          onBlur={(e) => {
                            handleSaveEdit(app.id, 'workerExperience', e.target.value);
                            setEditingId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleSaveEdit(app.id, 'workerExperience', e.target.value);
                              setEditingId(null);
                            }
                          }}
                          className="cs-dash-compact-input"
                          aria-label={`Edit experience for ${candidateName}`}
                          autoFocus
                        />
                      ) : (
                        (app.workerExperience || app.applicantExperience)
                          ? `${app.workerExperience || app.applicantExperience}`
                          : '—'
                      )}
                    </td>
                    <td>{app.appliedAt || '—'}</td>
                    <td>
                      <span className={STATUS_BADGE_CLASS[app.status] || STATUS_BADGE_CLASS.Applied}>
                        {statusLabel}
                      </span>
                    </td>
                    <td>
                      <select
                        value={
                          app.status === 'Interview'
                            ? 'Interview Scheduled'
                            : app.status || 'Applied'
                        }
                        onChange={(e) => onStatusChange(app.id, e.target.value)}
                        aria-label={`Update status for ${app.workerName || app.applicantName || 'candidate'}`}
                        className="cs-role-status-select"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {wp.statuses[status] || status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="cs-dash-row-actions">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedApp((prev) => (prev?.id === app.id ? null : app))
                          }
                          className="cs-dash-action-icon-btn is-view"
                          title="View candidate"
                          aria-label={`View ${candidateName}`}
                        >
                          <Eye className="icon-xs" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingId((prev) => (prev === app.id ? null : app.id))
                          }
                          className="cs-dash-action-icon-btn is-edit"
                          title="Edit candidate"
                          aria-label={`Edit ${candidateName}`}
                        >
                          <Pencil className="icon-xs" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteApp(app)}
                          className="cs-dash-action-icon-btn is-delete"
                          title="Delete candidate"
                          aria-label={`Delete ${candidateName}`}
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
      </div>
      {selectedApp && (
        <div className="cs-dash-app-preview" role="status">
          <div>
            <strong>{selectedApp.workerName || selectedApp.applicantName || ep.colCandidate}</strong> —{' '}
            {selectedApp.jobTitle} • {selectedApp.workerContact || selectedApp.applicantContact || '—'} •{' '}
            Experience: {selectedApp.workerExperience || selectedApp.applicantExperience || '—'} •{' '}
            Status: <strong>{selectedApp.status || 'Applied'}</strong>
          </div>
          <button
            type="button"
            onClick={() => setSelectedApp(null)}
            className="cs-dash-action-remove"
          >
            Close
          </button>
        </div>
      )}
    </motion.div>
  );
}
