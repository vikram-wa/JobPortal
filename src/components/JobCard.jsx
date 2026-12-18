import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Bookmark,
  Briefcase,
  Check,
  Clock,
  Languages,
  MapPin,
  Send,
  Sparkles,
  Zap
} from 'lucide-react';

const CATEGORY_HIGHLIGHTS = {
  it: {
    industry: 'IT Services',
    employees: '10,000+ Emp',
    skills: ['React.js', 'JavaScript', 'SQL', 'Git'],
    incentives: '₹10,000/yr bonus',
    languages: 'English, Hindi, Marathi',
    timings: '9:30 AM - 6:00 PM',
    role: 'IT & Software',
    tags: ['Full-Time', 'Fresher Eligible', 'Immediate Joiner'],
    applicants: 118
  },
  mech: {
    industry: 'Mechanical Engg.',
    employees: '2,500+ Emp',
    skills: ['AutoCAD', 'SolidWorks', 'Maintenance'],
    incentives: '₹12,000/yr bonus',
    languages: 'Marathi, Hindi, English',
    timings: '9:00 AM - 5:30 PM',
    role: 'Mechanical Engineer',
    tags: ['Full-Time', 'Diploma / B.E.', 'Immediate Joiner'],
    applicants: 94
  },
  tech: {
    industry: 'Power & Electrical',
    employees: '5,000+ Emp',
    skills: ['HT/LT Switchgear', 'Panel Wiring', 'PLC'],
    incentives: '₹9,000/yr bonus',
    languages: 'Marathi, Hindi, English',
    timings: '8:30 AM - 5:00 PM',
    role: 'Electrical Technician',
    tags: ['Full-Time', 'ITI / Wireman', 'Immediate Joiner'],
    applicants: 86
  },
  instru: {
    industry: 'Automation',
    employees: '5,000+ Emp',
    skills: ['DCS & SCADA', 'PLC', 'Calibration'],
    incentives: '₹15,000/yr bonus',
    languages: 'English, Hindi, Marathi',
    timings: '9:30 AM - 6:00 PM',
    role: 'Instrumentation Engg.',
    tags: ['Full-Time', 'Fresher Eligible', 'Immediate Joiner'],
    applicants: 73
  },
  factory: {
    industry: 'Manufacturing',
    employees: '500+ Emp',
    skills: ['CNC & VMC', 'Vernier', 'Quality Check'],
    incentives: '₹8,000/yr bonus',
    languages: 'Marathi, Hindi',
    timings: '8:00 AM - 4:30 PM',
    role: 'CNC Operator',
    tags: ['Full-Time', 'ITI / 12th Pass', 'Immediate Joiner'],
    applicants: 129
  },
  transport: {
    industry: 'Logistics',
    employees: '5,000+ Emp',
    skills: ['Dispatch', 'Fleet GPS', 'MS Excel'],
    incentives: '₹10,000/yr bonus',
    languages: 'Marathi, Hindi, English',
    timings: '9:30 AM - 6:30 PM',
    role: 'Fleet Coordinator',
    tags: ['Full-Time', 'Graduate / 12th', 'Immediate Joiner'],
    applicants: 105
  },
  office: {
    industry: 'Corporate Admin',
    employees: '3,000+ Emp',
    skills: ['Tally Prime', 'MS Excel', 'GST Billing'],
    incentives: '₹8,500/yr bonus',
    languages: 'English, Marathi, Hindi',
    timings: '9:30 AM - 6:00 PM',
    role: 'Accounts Executive',
    tags: ['Full-Time', 'Fresher Eligible', 'Immediate Joiner'],
    applicants: 134
  },
  healthcare: {
    industry: 'Healthcare',
    employees: '2,000+ Emp',
    skills: ['ICU Care', 'Vitals', 'EMR Charting'],
    incentives: '₹12,000/yr bonus',
    languages: 'Marathi, Hindi, English',
    timings: '8-Hr Rotational',
    role: 'Staff Nurse',
    tags: ['Full-Time', 'GNM / B.Sc', 'Immediate Joiner'],
    applicants: 88
  }
};

const TITLE_OVERRIDES = [
  {
    match: 'junior react',
    skills: ['React.js', 'JavaScript', 'Tailwind CSS', 'PHP'],
    incentives: '₹10,000/yr bonus',
    languages: 'English, Hindi, Marathi',
    timings: '10:00 AM - 6:30 PM',
    role: 'Frontend Developer',
    applicants: 142
  },
  {
    match: 'erp support',
    skills: ['IT Support', 'SQL', 'ERP', 'Networking'],
    incentives: '₹10,000/yr bonus',
    languages: 'English, Hindi, Marathi',
    timings: '9:30 AM - 6:00 PM',
    role: 'IT Support Associate',
    applicants: 116
  }
];

const getCompanyInitials = (company = '') => {
  const words = String(company)
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

const getShortCity = (location = '') => {
  const parts = String(location)
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return 'Pune, IN';
  const city = parts[parts.length - 1];
  if (city.toLowerCase() === 'maharashtra' && parts.length > 1) {
    return `${parts[parts.length - 2]}, IN`;
  }
  return city.includes('IN') ? city : `${city}, IN`;
};

const getJobHighlightsData = (job) => {
  const catDefaults = CATEGORY_HIGHLIGHTS[job.category] || CATEGORY_HIGHLIGHTS.it;
  const titleLower = String(job.title || '').toLowerCase();
  const titleOverride = TITLE_OVERRIDES.find((item) => titleLower.includes(item.match));

  const skills =
    Array.isArray(job.skills) && job.skills.length > 0
      ? job.skills
      : titleOverride?.skills || catDefaults.skills;

  const incentives = job.incentives || titleOverride?.incentives || catDefaults.incentives;
  const languages = job.languages || titleOverride?.languages || catDefaults.languages;
  const timings = job.timings || titleOverride?.timings || catDefaults.timings;
  const role = job.role || titleOverride?.role || catDefaults.role;
  const industry = job.industry || catDefaults.industry;
  const employees = job.employees || catDefaults.employees;
  const applicants = job.applicants || titleOverride?.applicants || catDefaults.applicants;
  const experience = job.experience || '0 - 2 YRS EXP';
  const eligibilityBadge = job.eligibility || 'FRESHER ELIGIBLE';
  const tags =
    Array.isArray(job.tags) && job.tags.length > 0
      ? job.tags.slice(0, 3)
      : catDefaults.tags;

  return {
    skills,
    incentives,
    languages,
    timings,
    role,
    industry,
    employees,
    applicants,
    experience,
    eligibilityBadge,
    tags
  };
};

export default function JobCard({
  job,
  isApplied = false,
  isSaved = false,
  onApply,
  onToggleSave,
  WatermarkIcon = Briefcase,
  applyLabel = 'Apply Now',
  appliedLabel = 'Applied',
  enableTilt = false
}) {
  const highlights = getJobHighlightsData(job);
  const initials = getCompanyInitials(job.company);
  const companyCity = getShortCity(job.location);
  const modeLabel = String(job.type || 'Full-Time').toUpperCase();

  const canTilt =
    enableTilt &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleCardMouseMove = (event) => {
    if (!canTilt) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    card.style.setProperty('--tilt-x', `${((0.5 - relY) * 6).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${((relX - 0.5) * 6).toFixed(2)}deg`);
    card.style.setProperty('--glare-x', `${(relX * 100).toFixed(1)}%`);
    card.style.setProperty('--glare-y', `${(relY * 100).toFixed(1)}%`);
  };

  const handleCardMouseLeave = (event) => {
    if (!enableTilt) return;
    const card = event.currentTarget;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
    card.style.setProperty('--glare-x', '50%');
    card.style.setProperty('--glare-y', '20%');
  };

  const jobCardVariants = {
    hidden: { opacity: 0, y: 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] }
    }
  };

  return (
    <motion.article
      className="job-card"
      variants={jobCardVariants}
      whileHover={{ y: -5, transition: { type: 'spring', stiffness: 320, damping: 22 } }}
      onMouseMove={enableTilt ? handleCardMouseMove : undefined}
      onMouseLeave={enableTilt ? handleCardMouseLeave : undefined}
    >
      <WatermarkIcon
        className="job-card-watermark"
        aria-hidden="true"
        focusable="false"
      />

      <div className="job-card-body">
        {/* Top Pills + Posted Time + Bookmark */}
        <div className="job-card-top">
          <div className="job-card-pills">
            <span className="job-type-badge">{modeLabel}</span>
            <span className="job-pill-eligibility">{highlights.eligibilityBadge}</span>
            {job.posted && <span className="job-posted">{job.posted}</span>}
          </div>
          {onToggleSave && (
            <motion.button
              type="button"
              onClick={() => onToggleSave(job.id)}
              className={`job-bookmark-top ${isSaved ? 'is-saved' : ''}`}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
              aria-pressed={isSaved}
              whileHover={{ scale: 1.12, y: -1 }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            >
              <Bookmark className="icon-sm" />
            </motion.button>
          )}
        </div>

        {/* Title */}
        <h3 className="job-title">{job.title}</h3>

        {/* Verified Company Row */}
        <div className="job-company-block">
          <div className="job-company-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="job-company-info">
            <div className="job-company-name-row">
              <span className="job-company-name">{job.company}</span>
              {job.verified !== false && (
                <span className="job-verified-badge">
                  <Check className="job-verified-icon" aria-hidden="true" />
                  Verified
                </span>
              )}
            </div>
            <p className="job-company-sub">
              {highlights.industry} • {highlights.employees} • {companyCity}
            </p>
          </div>
        </div>

        {/* Integrated Job Highlights Section */}
        <div className="job-highlights-box">
          <div className="job-highlights-head">
            <div className="job-highlights-title-row">
              <Zap className="job-highlights-zap" aria-hidden="true" />
              <span className="job-highlights-title">Job Highlights</span>
            </div>
            <span className="job-highlights-sub">{highlights.experience}</span>
          </div>

          <div className="job-highlights-list">
            <div className="job-highlight-row">
              <Sparkles className="job-highlight-icon" aria-hidden="true" />
              <div className="job-highlight-content">
                <span className="job-highlight-label">Skills Required</span>
                <div className="job-skills-chips">
                  {highlights.skills.map((skill) => (
                    <span key={skill} className="job-skill-chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="job-highlight-row">
              <Award className="job-highlight-icon" aria-hidden="true" />
              <div className="job-highlight-content">
                <span className="job-highlight-label">Incentives</span>
                <span className="job-highlight-value">{highlights.incentives}</span>
              </div>
            </div>

            <div className="job-highlight-row">
              <Languages className="job-highlight-icon" aria-hidden="true" />
              <div className="job-highlight-content">
                <span className="job-highlight-label">Languages</span>
                <span className="job-highlight-value">{highlights.languages}</span>
              </div>
            </div>

            <div className="job-highlight-row">
              <Clock className="job-highlight-icon" aria-hidden="true" />
              <div className="job-highlight-content">
                <span className="job-highlight-label">Job Timings</span>
                <span className="job-highlight-value">{highlights.timings}</span>
              </div>
            </div>

            <div className="job-highlight-row">
              <Briefcase className="job-highlight-icon" aria-hidden="true" />
              <div className="job-highlight-content">
                <span className="job-highlight-label">Role</span>
                <span className="job-highlight-value">{highlights.role}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Location & Salary Row */}
        <div className="job-location-salary">
          <div className="job-location-col">
            <MapPin className="job-location-pin" aria-hidden="true" />
            <span>{job.location}</span>
          </div>
          <div className="job-salary-col">
            <span className="job-salary-amount">{job.salary}</span>
            <span className="job-salary-sub">Est. Market Range</span>
          </div>
        </div>

        {/* 3 Clean Tags Row */}
        <div className="job-clean-tags">
          {highlights.tags.map((tag) => (
            <span key={tag} className="job-clean-tag">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Section */}
      <div className="job-card-footer">
        <div className="job-card-actions">
          {onToggleSave && (
            <motion.button
              type="button"
              onClick={() => onToggleSave(job.id)}
              className={`job-bookmark-footer ${isSaved ? 'is-saved' : ''}`}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Bookmark job'}
              aria-pressed={isSaved}
              whileHover={{ scale: 1.12, y: -1 }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            >
              <Bookmark className="icon-sm" />
            </motion.button>
          )}
          <motion.button
            type="button"
            onClick={() => onApply(job)}
            disabled={isApplied}
            className={`btn-apply cs-shimmer-btn ${isApplied ? 'applied' : ''}`}
            whileHover={!isApplied ? { scale: 1.03, y: -1 } : undefined}
            whileTap={!isApplied ? { scale: 0.96 } : undefined}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
          >
            {!isApplied && <Send className="icon-sm job-apply-icon" aria-hidden="true" />}
            <span>{isApplied ? appliedLabel : applyLabel}</span>
          </motion.button>
        </div>
        <p className="job-hiring-subtext">
          <Zap className="job-hiring-zap" aria-hidden="true" />
          <span>Actively hiring • {highlights.applicants} applicants</span>
        </p>
      </div>
    </motion.article>
  );
}
