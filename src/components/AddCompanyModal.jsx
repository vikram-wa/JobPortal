import React, { useEffect, useState } from 'react';
import { Building2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  COMPANY_CATEGORIES,
  COMPANY_INDUSTRIES,
  COMPANY_TYPES
} from '../data/verifiedCompanies';

const INITIAL_FORM_STATE = {
  name: '',
  city: '',
  industry: COMPANY_INDUSTRIES[0],
  category: COMPANY_CATEGORIES[0],
  companyType: COMPANY_TYPES[1],
  address: '',
  website: '',
  contactPhone: '',
  contactEmail: '',
  description: '',
  logoUrl: ''
};

export default function AddCompanyModal({
  isOpen,
  onClose,
  onAddCompany,
  labels = {}
}) {
  const { ui } = useLanguage();
  const ac = ui.addCompany;
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (
      !formState.name.trim() ||
      !formState.city.trim() ||
      !formState.address.trim() ||
      !formState.description.trim()
    ) {
      setFormError(ac.requiredError);
      return;
    }

    let formattedWebsite = formState.website.trim();
    if (formattedWebsite && !/^https?:\/\//i.test(formattedWebsite)) {
      formattedWebsite = `https://${formattedWebsite}`;
    }

    setSubmitting(true);
    try {
      await onAddCompany({
        ...formState,
        website: formattedWebsite
      });
      setFormState(INITIAL_FORM_STATE);
      onClose();
    } catch (err) {
      setFormError(err?.message || ac.saveError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop company-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-company-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-box company-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="modal-close-btn"
          aria-label="Close modal"
        >
          <X className="icon-md" />
        </button>

        <div className="company-modal-badge-row">
          <Building2 className="icon-sm text-emerald-mid" />
          <span className="modal-badge">
            {labels.addModalBadge || ac.badge}
          </span>
        </div>

        <h3 id="add-company-modal-title" className="modal-title">
          {labels.addCompanyBtn || ac.title}
        </h3>
        <p className="modal-subtitle">
          {labels.addModalSub || ac.sub}
        </p>

        <form onSubmit={handleSubmit} className="modal-form company-add-form">
          {formError && <div className="company-form-error">{formError}</div>}

          <div className="company-form-grid">
            <div>
              <label className="form-label" htmlFor="add-company-name">
                {ac.companyNameLabel}
              </label>
              <input
                id="add-company-name"
                type="text"
                required
                value={formState.name}
                onChange={(e) =>
                  setFormState({ ...formState, name: e.target.value })
                }
                placeholder={ac.companyNamePlaceholder}
                className="modal-input"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="add-company-city">
                {ac.cityLabel}
              </label>
              <input
                id="add-company-city"
                type="text"
                required
                value={formState.city}
                onChange={(e) =>
                  setFormState({ ...formState, city: e.target.value })
                }
                placeholder={ac.cityPlaceholder}
                className="modal-input"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="add-company-industry">
                {ac.industryLabel}
              </label>
              <select
                id="add-company-industry"
                value={formState.industry}
                onChange={(e) =>
                  setFormState({ ...formState, industry: e.target.value })
                }
                className="modal-input"
              >
                {COMPANY_INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="add-company-category">
                {ac.categoryLabel}
              </label>
              <select
                id="add-company-category"
                value={formState.category}
                onChange={(e) =>
                  setFormState({ ...formState, category: e.target.value })
                }
                className="modal-input"
              >
                {COMPANY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="add-company-type">
                {ac.typeLabel}
              </label>
              <select
                id="add-company-type"
                value={formState.companyType}
                onChange={(e) =>
                  setFormState({ ...formState, companyType: e.target.value })
                }
                className="modal-input"
              >
                {COMPANY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="add-company-website">
                {ac.websiteLabel}
              </label>
              <input
                id="add-company-website"
                type="text"
                value={formState.website}
                onChange={(e) =>
                  setFormState({ ...formState, website: e.target.value })
                }
                placeholder={ac.websitePlaceholder}
                className="modal-input"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="add-company-phone">
                {ac.phoneLabel}
              </label>
              <input
                id="add-company-phone"
                type="text"
                value={formState.contactPhone}
                onChange={(e) =>
                  setFormState({ ...formState, contactPhone: e.target.value })
                }
                placeholder={ac.phonePlaceholder}
                className="modal-input"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="add-company-email">
                {ac.emailLabel}
              </label>
              <input
                id="add-company-email"
                type="email"
                value={formState.contactEmail}
                onChange={(e) =>
                  setFormState({ ...formState, contactEmail: e.target.value })
                }
                placeholder={ac.emailPlaceholder}
                className="modal-input"
              />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="add-company-address">
              {ac.addressLabel}
            </label>
            <input
              id="add-company-address"
              type="text"
              required
              value={formState.address}
              onChange={(e) =>
                setFormState({ ...formState, address: e.target.value })
              }
              placeholder={ac.addressPlaceholder}
              className="modal-input"
            />
          </div>

          <div>
            <label className="form-label" htmlFor="add-company-description">
              {ac.descLabel}
            </label>
            <textarea
              id="add-company-description"
              rows={3}
              required
              value={formState.description}
              onChange={(e) =>
                setFormState({ ...formState, description: e.target.value })
              }
              placeholder={ac.descPlaceholder}
              className="modal-input company-textarea"
            />
          </div>

          <div className="company-modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="company-cancel-btn"
            >
              {ac.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="company-submit-btn"
            >
              {submitting ? ac.savingBtn : ac.submitBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
