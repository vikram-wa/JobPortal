import React from 'react';
import {
  Briefcase,
  Building2,
  Layers,
  LayoutDashboard,
  LogOut,
  Plus,
  ShieldCheck,
  Users
} from 'lucide-react';
import BrandLogo from '../BrandLogo';
import { getInitials } from './jobPosterConstants';
import { useLanguage } from '../../context/LanguageContext';

export default function JobPosterSidebar({
  mobileNavOpen,
  companyName,
  posterName,
  posterContact,
  activeNav,
  onSelectNav,
  filteredJobsCount,
  applicationsCount,
  selectedCategory,
  onSelectCategory,
  jobCategories,
  onLogout
}) {
  const { t, ui } = useLanguage();
  const ep = ui.employerPanel;
  const navItems = [
    { id: 'dashboard', label: ep.navDashboard, icon: LayoutDashboard },
    { id: 'post-job', label: ep.navPostJob, icon: Plus },
    {
      id: 'manage-jobs',
      label: `${ep.navManageJobs} (${filteredJobsCount})`,
      icon: Briefcase
    },
    {
      id: 'applications',
      label: `${ep.navApplications} (${applicationsCount})`,
      icon: Users
    }
  ];

  return (
    <aside
      className={`cs-dash-sidebar cs-admin-sidebar${mobileNavOpen ? ' is-mobile-open' : ''}`}
      aria-label="Job Poster Navigation"
      id="cs-employer-navigation"
    >
      <div className="cs-sidebar-top">
        <div className="cs-sidebar-brand cs-admin-sidebar-brand">
          <BrandLogo lightText={true} tagline="WORK • HIRE • GROW" />
        </div>

        <div className="cs-sidebar-profile" aria-label="Company Profile">
          <div className="cs-sidebar-profile-head">
            <div className="cs-worker-avatar" aria-hidden="true">
              {getInitials(companyName)}
            </div>
            <div className="cs-sidebar-profile-info">
              <div className="cs-sidebar-profile-name">{companyName}</div>
              <div className="cs-role-verified-pill">
                <ShieldCheck className="icon-xs" />
                <span>{ep.verifiedBadge}</span>
              </div>
            </div>
          </div>
          <div className="cs-sidebar-profile-prev">
            <div className="cs-sidebar-profile-line">
              <Building2 className="icon-xs" />
              <span>{posterName}</span>
            </div>
            <div className="cs-sidebar-profile-line">
              <span>{posterContact}</span>
            </div>
          </div>
        </div>

        <nav className="cs-dash-nav" aria-label="Job Poster Pages">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectNav(item.id)}
                className={`cs-dash-nav-item ${isActive ? 'is-active' : ''}`}
              >
                <Icon className="icon-sm" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="cs-emp-category-section" aria-label="Category Filters">
          <div className="cs-emp-category-heading">{ep.filterByCategory}</div>
          <button
            type="button"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => onSelectCategory('all')}
            className={`cs-dash-nav-item cs-emp-all-categories-btn ${
              selectedCategory === 'all' ? 'is-active' : ''
            }`}
          >
            <Layers className="icon-sm" />
            <span>{ep.allCategories}</span>
          </button>
          <div className="cs-emp-category-divider" aria-hidden="true" />
          <div className="cs-emp-category-list">
            {jobCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={selectedCategory === cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`cs-dash-nav-item cs-emp-category-item ${
                  selectedCategory === cat.id ? 'is-active' : ''
                }`}
              >
                <span>{t.categories?.[cat.id] || cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="cs-dash-sidebar-footer">
        <button type="button" onClick={onLogout} className="cs-dash-sidebar-logout">
          <LogOut className="icon-sm" />
          <span>{ep.logout}</span>
        </button>
      </div>
    </aside>
  );
}
