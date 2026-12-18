import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  MapPin,
  Building2,
  Globe,
  Phone,
  Mail,
  ShieldCheck,
  X,
  Plus,
  Filter,
  ChevronDown,
  Briefcase
} from 'lucide-react';
import {
  COMPANY_CATEGORIES,
  COMPANY_TYPES,
  COMPANY_INDUSTRIES,
  getCompanyDomainCategory
} from '../data/verifiedCompanies';
import {
  translateCompany,
  translateCompanyIndustry,
  translateCompanyCategory,
  translateCompanyType
} from '../data/companyTranslations';
import AddCompanyModal from './AddCompanyModal';

const PAGE_SIZE = 6;

const CompanyLogo = ({ company }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (company.logoUrl && !imgFailed) {
    return (
      <div className="company-logo-box">
        <img
          src={company.logoUrl}
          alt={`${company.name} logo`}
          className="company-logo-img"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className="company-logo-box company-logo-fallback"
      style={{ backgroundColor: company.logoColor || '#1d4ed8' }}
      aria-hidden="true"
    >
      <span>{company.initials || company.name.slice(0, 2).toUpperCase()}</span>
    </div>
  );
};

export default function CompanySearchSection({
  companies = [],
  loading = false,
  searchQuery,
  setSearchQuery,
  cityQuery,
  setCityQuery,
  onAddCompany,
  onClearAll,
  openAddModalSignal = 0,
  activeDomainCategory = null,
  activeDomainLabel = '',
  onClearDomainCategory,
  lang = 'en',
  t
}) {
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedCompanyType, setSelectedCompanyType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Add Company Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, cityQuery, selectedIndustry, selectedCompanyType, selectedCategory, activeDomainCategory]);

  // Open Add Company modal when triggered from DashboardSection
  useEffect(() => {
    if (openAddModalSignal > 0) {
      setAddModalOpen(true);
    }
  }, [openAddModalSignal]);

  const availableIndustries = useMemo(() => {
    const set = new Set([...COMPANY_INDUSTRIES, ...companies.map((c) => c.industry).filter(Boolean)]);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [companies]);

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cityText = cityQuery.trim().toLowerCase();

    return companies.filter((company) => {
      const localized = translateCompany(company, lang);

      // City text, keyword, industry, type, and category filters are combined.
      const matchesCityText =
        !cityText ||
        company.city.toLowerCase().includes(cityText) ||
        company.address.toLowerCase().includes(cityText) ||
        localized.city.toLowerCase().includes(cityText) ||
        localized.address.toLowerCase().includes(cityText);

      // Industry filter
      const matchesIndustry =
        selectedIndustry === 'all' ||
        company.industry.toLowerCase() === selectedIndustry.toLowerCase();

      // Company Type filter
      const matchesType =
        selectedCompanyType === 'all' ||
        company.companyType.toLowerCase() === selectedCompanyType.toLowerCase();

      // Category filter (supports category match or MNC/Private Ltd type match)
      const matchesCategory =
        selectedCategory === 'all' ||
        company.category.toLowerCase() === selectedCategory.toLowerCase() ||
        (selectedCategory === 'MNCs' && company.companyType === 'MNC') ||
        (selectedCategory === 'Private Limited Companies' &&
          company.companyType === 'Private Limited') ||
        (Array.isArray(company.keywords) &&
          company.keywords.some((kw) => kw.toLowerCase() === selectedCategory.toLowerCase()));

      // Keyword / Name / Industry search
      const matchesQuery =
        !q ||
        company.name.toLowerCase().includes(q) ||
        company.industry.toLowerCase().includes(q) ||
        company.category.toLowerCase().includes(q) ||
        company.companyType.toLowerCase().includes(q) ||
        company.city.toLowerCase().includes(q) ||
        company.address.toLowerCase().includes(q) ||
        company.description.toLowerCase().includes(q) ||
        localized.name.toLowerCase().includes(q) ||
        localized.industry.toLowerCase().includes(q) ||
        localized.category.toLowerCase().includes(q) ||
        localized.companyType.toLowerCase().includes(q) ||
        localized.city.toLowerCase().includes(q) ||
        localized.address.toLowerCase().includes(q) ||
        localized.description.toLowerCase().includes(q) ||
        (Array.isArray(company.keywords) &&
          company.keywords.some((kw) => kw.toLowerCase().includes(q)));

      const matchesDomainCategory =
        !activeDomainCategory ||
        activeDomainCategory === 'all' ||
        getCompanyDomainCategory(company) === activeDomainCategory;

      return (
        matchesCityText &&
        matchesIndustry &&
        matchesType &&
        matchesCategory &&
        matchesDomainCategory &&
        matchesQuery
      );
    });
  }, [
    companies,
    lang,
    searchQuery,
    cityQuery,
    selectedIndustry,
    selectedCompanyType,
    selectedCategory,
    activeDomainCategory
  ]);

  const visibleCompanies = useMemo(
    () => filteredCompanies.slice(0, visibleCount),
    [filteredCompanies, visibleCount]
  );

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      cityQuery.trim() ||
      selectedIndustry !== 'all' ||
      selectedCompanyType !== 'all' ||
      selectedCategory !== 'all' ||
      (activeDomainCategory && activeDomainCategory !== 'all')
  );

  const handleClearFilters = () => {
    setSelectedIndustry('all');
    setSelectedCompanyType('all');
    setSelectedCategory('all');
    setSearchQuery('');
    setCityQuery('');
    if (onClearDomainCategory) onClearDomainCategory();
    if (onClearAll) onClearAll();
  };

  const labels = t.companySearch || {};

  return (
    <section id="company-search-section" className="company-search-section" data-scroll-reveal>
      <div className="company-section-header">
        <div>
          <span className="cat-badge">
            <Building2 className="icon-xs" /> {labels.badge || 'VERIFIED COMPANY DIRECTORY'}
          </span>
          <h2 className="section-heading">
            {labels.title || 'Explore Verified Companies by City'}
          </h2>
          <p className="section-sub">
            {labels.subtitle ||
              'Search trusted IT, Software, Manufacturing, Corporate, Private Limited, and MNC companies across Maharashtra cities.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="btn-add-company"
        >
          <Plus className="icon-sm" />
          <span>{labels.addCompanyBtn || 'Add Verified Company'}</span>
        </button>
      </div>

      {/* SEARCH & MULTI-FILTER PANEL */}
      <div className="company-filter-card">
        <div className="company-search-row">
          <div className="company-search-input-wrap">
            <Search className="icon-md text-emerald-mid shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                labels.searchPlaceholder ||
                'Search company name, industry, or keyword (e.g. IT Companies, MNCs, Software, Manufacturing)...'
              }
              className="company-search-input"
              aria-label="Search companies"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="btn-clear-input"
                aria-label="Clear search text"
              >
                <X className="icon-sm" />
              </button>
            )}
          </div>

          <div className="company-search-input-wrap city-input-wrap">
            <MapPin className="icon-md text-amber shrink-0" />
            <input
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder={labels.cityPlaceholder || 'Enter city (Pune, Mumbai, Sangli, Kolhapur)...'}
              className="company-search-input"
              aria-label="Filter by city"
            />
            {cityQuery && (
              <button
                type="button"
                onClick={() => {
                  setCityQuery('');
                }}
                className="btn-clear-input"
                aria-label="Clear city filter"
              >
                <X className="icon-sm" />
              </button>
            )}
          </div>
        </div>

        {/* All selected filters are applied together to the results. */}
        <div className="company-filters-grid">
          <div className="company-filter-field">
            <label className="company-filter-label" htmlFor="company-industry-filter">
              <Briefcase className="icon-xs" /> {labels.industryLabel || 'Industry'}
            </label>
            <div className="company-select-wrap">
              <select
                id="company-industry-filter"
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="company-select"
              >
                <option value="all">{labels.allIndustries || 'All Industries'}</option>
                {availableIndustries.map((ind) => (
                  <option key={ind} value={ind}>
                    {translateCompanyIndustry(ind, lang)}
                  </option>
                ))}
              </select>
              <ChevronDown className="icon-xs company-select-arrow" />
            </div>
          </div>

          <div className="company-filter-field">
            <label className="company-filter-label" htmlFor="company-type-filter">
              <Building2 className="icon-xs" /> {labels.typeLabel || 'Company Type'}
            </label>
            <div className="company-select-wrap">
              <select
                id="company-type-filter"
                value={selectedCompanyType}
                onChange={(e) => setSelectedCompanyType(e.target.value)}
                className="company-select"
              >
                <option value="all">{labels.allTypes || 'All Company Types'}</option>
                {COMPANY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {translateCompanyType(type, lang)}
                  </option>
                ))}
              </select>
              <ChevronDown className="icon-xs company-select-arrow" />
            </div>
          </div>

          <div className="company-filter-field">
            <label className="company-filter-label" htmlFor="company-category-filter">
              <Filter className="icon-xs" /> {labels.categoryLabel || 'Category'}
            </label>
            <div className="company-select-wrap">
              <select
                id="company-category-filter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="company-select"
              >
                <option value="all">{labels.allCategories || 'All Categories'}</option>
                {COMPANY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {translateCompanyCategory(cat, lang)}
                  </option>
                ))}
              </select>
              <ChevronDown className="icon-xs company-select-arrow" />
            </div>
          </div>
        </div>

        <p className="company-filter-hint">
          {labels.filtersHint ||
            'Filters work together: results must match every selected city, industry, company type, and category.'}
        </p>
      </div>

      {/* RESULTS SUMMARY & CLEAR BUTTON */}
      <div className="company-results-bar">
        <p className="jobs-sub-info">
          {loading ? (
            <span>{labels.loadingText || 'Loading verified companies from Firestore...'}</span>
          ) : (
            <>
              {labels.showingLabel || 'Showing'}{' '}
              <span className="highlight-count">{visibleCompanies.length}</span>{' '}
              {labels.ofLabel || 'of'}{' '}
              <span className="highlight-count">{filteredCompanies.length}</span>{' '}
              {labels.verifiedCompaniesLabel || 'verified companies'}
              {activeDomainCategory && activeDomainCategory !== 'all' && (
                <span>
                  {' '}
                  • <strong>{activeDomainLabel || activeDomainCategory}</strong>
                </span>
              )}
              {cityQuery.trim() && (
                <span>
                  {' '}
                  {t.inLabel || 'in'} <strong>{cityQuery.trim()}</strong>
                </span>
              )}
            </>
          )}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="btn-reset-filters"
          >
            {labels.clearSearchBtn || 'Clear Search & Filters ✕'}
          </button>
        )}
      </div>

      {/* RESULTS GRID OR EMPTY STATE */}
      {!loading && filteredCompanies.length === 0 ? (
        <div className="empty-jobs-box">
          <Building2 className="icon-xl text-slate-400 empty-company-icon" />
          <p className="empty-title">{labels.noCompaniesTitle || 'No Companies Found'}</p>
          <p className="empty-desc">
            {labels.noCompaniesDesc ||
              'No verified companies matched your selected city, category, or search keywords. Try clearing your filters to explore all companies.'}
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="btn-show-all"
          >
            {labels.clearSearchBtn || 'Clear Search & Filters'}
          </button>
        </div>
      ) : (
        <>
          <div className="companies-grid">
            {visibleCompanies.map((company) => {
              const localizedCompany = translateCompany(company, lang);
              return (
              <article
                key={company.id}
                className="company-card"
              >
                <div>
                  <div className="company-card-header">
                    <CompanyLogo company={localizedCompany} />
                    <div className="company-card-title-wrap">
                      <div className="company-name-row">
                        <h3 className="company-name">{localizedCompany.name}</h3>
                        {localizedCompany.verified && (
                          <span
                            className="company-verified-badge"
                            title="Verified Company"
                            aria-label="Verified company"
                          >
                            <ShieldCheck className="icon-xs" />
                          </span>
                        )}
                      </div>
                      <div className="company-badges-row">
                        <span className="company-industry-pill">{localizedCompany.industry}</span>
                        <span className="job-type-badge">{localizedCompany.category}</span>
                        <span className="company-type-pill">{localizedCompany.companyType}</span>
                      </div>
                    </div>
                  </div>

                  <p className="company-desc">{localizedCompany.description}</p>

                  <div className="company-meta-list">
                    <div className="company-meta-item">
                      <MapPin className="icon-sm text-amber shrink-0" />
                      <span>
                        <strong>{localizedCompany.city}</strong> — {localizedCompany.address}
                      </span>
                    </div>

                    {company.website && (
                      <div className="company-meta-item">
                        <Globe className="icon-sm text-emerald-mid shrink-0" />
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="company-website-link"
                        >
                          {company.website.replace(/^https?:\/\//i, '')}
                        </a>
                      </div>
                    )}

                    {(company.contactPhone || company.contactEmail) && (
                      <div className="company-contact-row">
                        {company.contactPhone && (
                          <span className="company-contact-item">
                            <Phone className="icon-xs text-emerald-mid shrink-0" />
                            <span>{company.contactPhone}</span>
                          </span>
                        )}
                        {company.contactEmail && (
                          <span className="company-contact-item">
                            <Mail className="icon-xs text-emerald-mid shrink-0" />
                            <span>{company.contactEmail}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
              );
            })}
          </div>

          {/* LOAD MORE PAGINATION */}
          {visibleCount < filteredCompanies.length && (
            <div className="company-pagination-wrap">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="btn-load-more"
              >
                {labels.loadMoreBtn || 'Load More Companies'} (
                {filteredCompanies.length - visibleCount} {labels.remainingLabel || 'more'})
              </button>
            </div>
          )}
        </>
      )}

      {/* ADD VERIFIED COMPANY MODAL */}
      <AddCompanyModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddCompany={onAddCompany}
        labels={labels}
      />
    </section>
  );
}
