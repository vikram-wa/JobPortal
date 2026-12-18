import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  Plus,
  RefreshCw,
  Star,
  Tag,
  Wallet,
  Zap
} from 'lucide-react';
import { JOB_TYPES, SALARY_TIERS, getSuggestedSalary } from './jobPosterConstants';
import { useLanguage } from '../../context/LanguageContext';

export default function JobPosterPostJobPage({
  postJobForm,
  setPostJobForm,
  jobCategories,
  publishNotice,
  onPublishJob
}) {
  const { t, ui } = useLanguage();
  const ep = ui.employerPanel;
  const [isManualSalary, setIsManualSalary] = useState(false);

  const selectedTier = postJobForm.salaryTier || 'Fresher';
  const selectedCategoryObj = jobCategories.find((cat) => cat.id === postJobForm.category);
  const selectedCategoryName =
    t.categories?.[postJobForm.category] || selectedCategoryObj?.name || 'Office & Admin Staff';
  const autoCalculatedSalary = getSuggestedSalary(postJobForm.category, selectedTier);
  const displayedSalary = postJobForm.salary || autoCalculatedSalary;

  const handleCategoryChange = (nextCategory) => {
    const nextSalary = getSuggestedSalary(nextCategory, selectedTier);
    setIsManualSalary(false);
    setPostJobForm({
      ...postJobForm,
      category: nextCategory,
      salary: nextSalary
    });
  };

  const handleTierChange = (nextTier) => {
    const nextSalary = getSuggestedSalary(postJobForm.category, nextTier);
    setIsManualSalary(false);
    setPostJobForm({
      ...postJobForm,
      salaryTier: nextTier,
      salary: nextSalary
    });
  };

  const handleSalaryChange = (nextSalary) => {
    setIsManualSalary(nextSalary !== autoCalculatedSalary);
    setPostJobForm({
      ...postJobForm,
      salary: nextSalary
    });
  };

  return (
    <div className="cs-postjob-stage">
      <div className="cs-postjob-tooltip-wrap">
        <div className="cs-postjob-tooltip" role="note">
          <div className="cs-postjob-tooltip-line">
            Selected &apos;{selectedTier}&apos; → Auto-filled
          </div>
          <div className="cs-postjob-tooltip-salary">{autoCalculatedSalary}</div>
          <div className="cs-postjob-tooltip-sub">(Based on {selectedCategoryName})</div>
        </div>
        <div className="cs-postjob-tooltip-stem" aria-hidden="true" />
      </div>

      <div className="cs-postjob-door-card">
        <div className="cs-postjob-top-band" aria-hidden="true" />

        <div className="cs-postjob-door-inner">
          <div className="cs-postjob-header">
            <div className="cs-postjob-header-left">
              <div className="cs-postjob-bridge-badge" aria-hidden="true">
                <svg viewBox="0 0 40 40" className="cs-postjob-bridge-svg" fill="none">
                  <path
                    d="M5 27C5 17.5 11.7 11 20 11C28.3 11 35 17.5 35 27"
                    stroke="#38BDF8"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10 27C10 20.5 14.5 16 20 16C25.5 16 30 20.5 30 27"
                    stroke="#60A5FA"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M20 29V19M20 19L16 23M20 19L24 23"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <h3 className="cs-postjob-title">{ep.postJobTitle}</h3>
                <p className="cs-postjob-sub">{ep.postJobSub}</p>
              </div>
            </div>

            <div className="cs-postjob-header-badges">
              <span className="cs-postjob-premium-badge">
                <Star className="icon-xs" />
                <span>PREMIUM</span>
              </span>
              <span className="cs-postjob-calc-badge">
                <Zap className="icon-xs" />
                <span>Automatic Salary Calculator Active</span>
              </span>
            </div>
          </div>

          <form onSubmit={onPublishJob} className="cs-postjob-form">
            <div className="cs-postjob-recess">
              <div className="cs-postjob-grid">
                <div className="cs-postjob-field">
                  <label className="cs-postjob-label" htmlFor="jp-job-title">
                    {ep.jobTitleLabel}
                  </label>
                  <div className="cs-postjob-input-wrap">
                    <Briefcase className="cs-postjob-input-icon" aria-hidden="true" />
                    <input
                      id="jp-job-title"
                      type="text"
                      required
                      value={postJobForm.title}
                      onChange={(e) => setPostJobForm({ ...postJobForm, title: e.target.value })}
                      placeholder={ep.jobTitlePlaceholder}
                      className="cs-postjob-input"
                    />
                  </div>
                </div>

                <div className="cs-postjob-field">
                  <label className="cs-postjob-label" htmlFor="jp-company-name">
                    {ep.companyNameLabel}
                  </label>
                  <div className="cs-postjob-input-wrap">
                    <Building2 className="cs-postjob-input-icon" aria-hidden="true" />
                    <input
                      id="jp-company-name"
                      type="text"
                      required
                      value={postJobForm.company}
                      onChange={(e) => setPostJobForm({ ...postJobForm, company: e.target.value })}
                      className="cs-postjob-input"
                    />
                  </div>
                </div>

                <div className="cs-postjob-field">
                  <label className="cs-postjob-label" htmlFor="jp-location">
                    {ep.locationLabel}
                  </label>
                  <div className="cs-postjob-input-wrap">
                    <MapPin className="cs-postjob-input-icon" aria-hidden="true" />
                    <input
                      id="jp-location"
                      type="text"
                      required
                      value={postJobForm.location}
                      onChange={(e) => setPostJobForm({ ...postJobForm, location: e.target.value })}
                      placeholder={ep.locationPlaceholder}
                      className="cs-postjob-input"
                    />
                  </div>
                </div>

                <div className="cs-postjob-field">
                  <label className="cs-postjob-label" htmlFor="jp-category">
                    {ep.categoryLabel}
                  </label>
                  <div className="cs-postjob-input-wrap">
                    <Tag className="cs-postjob-input-icon" aria-hidden="true" />
                    <select
                      id="jp-category"
                      value={postJobForm.category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="cs-postjob-input cs-postjob-select"
                    >
                      {jobCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {t.categories?.[cat.id] || cat.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="cs-postjob-select-chevron" aria-hidden="true" />
                  </div>
                </div>

                <div className="cs-postjob-field">
                  <label className="cs-postjob-label" htmlFor="jp-salary-tier">
                    Category Salary Tier
                  </label>
                  <div className="cs-postjob-input-wrap">
                    <Award className="cs-postjob-input-icon" aria-hidden="true" />
                    <select
                      id="jp-salary-tier"
                      value={selectedTier}
                      onChange={(e) => handleTierChange(e.target.value)}
                      className="cs-postjob-input cs-postjob-select"
                    >
                      {SALARY_TIERS.map((tier) => (
                        <option key={tier} value={tier}>
                          {tier}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="cs-postjob-select-chevron" aria-hidden="true" />
                  </div>
                  <span className="cs-postjob-field-note">
                    <RefreshCw className="icon-xs" aria-hidden="true" />
                    <span>
                      Auto-updated for {selectedTier} ({selectedCategoryName})
                    </span>
                  </span>
                </div>

                <div className="cs-postjob-field">
                  <div className="cs-postjob-label-row">
                    <label className="cs-postjob-label" htmlFor="jp-salary">
                      Monthly Salary (Auto-filled)
                    </label>
                    <span className={`cs-postjob-salary-pill${isManualSalary ? ' is-manual' : ''}`}>
                      <Check className="icon-xs" aria-hidden="true" />
                      <span>{isManualSalary ? 'Manual override' : 'Auto-calculated'}</span>
                    </span>
                  </div>
                  <div className="cs-postjob-input-wrap">
                    <Wallet className="cs-postjob-input-icon" aria-hidden="true" />
                    <input
                      id="jp-salary"
                      type="text"
                      required
                      value={displayedSalary}
                      onChange={(e) => handleSalaryChange(e.target.value)}
                      placeholder={ep.salaryPlaceholder}
                      className="cs-postjob-input"
                    />
                  </div>
                </div>

                <div className="cs-postjob-field">
                  <label className="cs-postjob-label" htmlFor="jp-type">
                    {ep.jobTypeLabel}
                  </label>
                  <div className="cs-postjob-input-wrap">
                    <Clock className="cs-postjob-input-icon" aria-hidden="true" />
                    <select
                      id="jp-type"
                      value={postJobForm.type}
                      onChange={(e) => setPostJobForm({ ...postJobForm, type: e.target.value })}
                      className="cs-postjob-input cs-postjob-select"
                    >
                      {JOB_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="cs-postjob-select-chevron" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>

            {publishNotice && (
              <div className="cs-emp-publish-notice" role="status">
                <strong>{ep.successfulPrefix}</strong> {publishNotice}
              </div>
            )}

            <div className="cs-postjob-footer">
              <button type="submit" className="cs-postjob-publish-btn">
                <Plus className="icon-sm" />
                <span>{ep.publishJobBtn}</span>
              </button>
              <span className="cs-postjob-footer-note">
                <Check className="icon-xs" aria-hidden="true" />
                <span>
                  Monthly Salary updates automatically based on Category &amp; Fresher/Experience
                  selection • Manual override enabled
                </span>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
