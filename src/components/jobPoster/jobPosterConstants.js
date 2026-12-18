export const DEFAULT_LANGUAGES = [{ code: 'en', label: 'English' }];

export const DEFAULT_CATEGORIES = [
  { id: 'transport', name: 'Transport & Logistics' },
  { id: 'electrician', name: 'Electrician & Technical' },
  { id: 'security', name: 'Security & Facility' },
  { id: 'office', name: 'Office & Admin Staff' },
  { id: 'factory', name: 'Manufacturing & Plant' },
  { id: 'it', name: 'IT & Digital Support' },
  { id: 'healthcare', name: 'Healthcare & Hospital' }
];

export const STATUS_OPTIONS = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];
export const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Shift-Based'];
export const SALARY_TIERS = ['Fresher', '1-2 Years', '3-5 Years', '5+ Years'];

export const CATEGORY_SALARY_MATRIX = {
  it: {
    Fresher: '₹12,000 - ₹18,000 / mo',
    '1-2 Years': '₹22,000 - ₹32,000 / mo',
    '3-5 Years': '₹38,000 - ₹55,000 / mo',
    '5+ Years': '₹60,000 - ₹90,000 / mo'
  },
  factory: {
    Fresher: '₹14,000 - ₹20,000 / mo',
    '1-2 Years': '₹20,000 - ₹28,000 / mo',
    '3-5 Years': '₹28,000 - ₹40,000 / mo',
    '5+ Years': '₹42,000 - ₹60,000 / mo'
  },
  transport: {
    Fresher: '₹15,000 - ₹22,000 / mo',
    '1-2 Years': '₹22,000 - ₹30,000 / mo',
    '3-5 Years': '₹30,000 - ₹42,000 / mo',
    '5+ Years': '₹40,000 - ₹55,000 / mo'
  },
  electrician: {
    Fresher: '₹13,000 - ₹19,000 / mo',
    '1-2 Years': '₹20,000 - ₹28,000 / mo',
    '3-5 Years': '₹28,000 - ₹40,000 / mo',
    '5+ Years': '₹40,000 - ₹58,000 / mo'
  },
  security: {
    Fresher: '₹12,000 - ₹17,000 / mo',
    '1-2 Years': '₹17,000 - ₹24,000 / mo',
    '3-5 Years': '₹24,000 - ₹32,000 / mo',
    '5+ Years': '₹32,000 - ₹45,000 / mo'
  },
  office: {
    Fresher: '₹12,000 - ₹18,000 / mo',
    '1-2 Years': '₹18,000 - ₹26,000 / mo',
    '3-5 Years': '₹26,000 - ₹38,000 / mo',
    '5+ Years': '₹38,000 - ₹55,000 / mo'
  },
  healthcare: {
    Fresher: '₹14,000 - ₹21,000 / mo',
    '1-2 Years': '₹21,000 - ₹30,000 / mo',
    '3-5 Years': '₹30,000 - ₹45,000 / mo',
    '5+ Years': '₹45,000 - ₹68,000 / mo'
  }
};

export function getSuggestedSalary(categoryId, salaryTier = 'Fresher') {
  const tierMap = CATEGORY_SALARY_MATRIX[categoryId] || CATEGORY_SALARY_MATRIX.office;
  return tierMap[salaryTier] || tierMap.Fresher;
}

export const CHARGES_PLANS = [
  { id: 'plan-1', price: 1, jobs: 1, label: '₹1 — 1 Job Post', isUnlimited: false },
  { id: 'plan-100', price: 100, jobs: 3, label: '₹100 — 3 Job Posts', isUnlimited: false },
  { id: 'plan-200', price: 200, jobs: 6, label: '₹200 — 6 Job Posts', isUnlimited: false },
  { id: 'plan-500', price: 500, jobs: 10, label: '₹500 — 10 Job Posts', isUnlimited: false },
  { id: 'plan-700', price: 700, jobs: 15, label: '₹700 — 15 Job Posts', isUnlimited: false },
  { id: 'plan-1000', price: 1000, jobs: 18, label: '₹1000 — 18 Job Posts', isUnlimited: false },
  { id: 'plan-1200', price: 1200, jobs: 20, label: '₹1200 — 20 Job Posts', isUnlimited: false },
  { id: 'plan-1500', price: 1500, jobs: 22, label: '₹1500 — 22 Job Posts', isUnlimited: false },
  { id: 'plan-1700', price: 1700, jobs: 24, label: '₹1700 — 24 Job Posts', isUnlimited: false },
  { id: 'plan-2000', price: 2000, jobs: null, label: '₹2000 — Unlimited Job Posts', isUnlimited: true }
];

export const PAYMENT_METHODS = [
  { id: 'Cash', label: 'Cash', desc: 'Pay at counter' },
  { id: 'UPI', label: 'UPI', desc: 'Instant UPI / QR' },
  { id: 'PhonePe', label: 'PhonePe', desc: 'PhonePe wallet / UPI' }
];

export const EMPLOYER_PLAN_STORAGE_KEY = 'careersetu-employer-plan-v1';

export const STATUS_BADGE_CLASS = {
  Applied: 'cs-status-badge cs-status-applied',
  Pending: 'cs-status-badge cs-status-pending',
  Shortlisted: 'cs-status-badge cs-status-shortlisted',
  Interview: 'cs-status-badge cs-status-interview',
  'Interview Scheduled': 'cs-status-badge cs-status-interview',
  Selected: 'cs-status-badge cs-status-selected',
  Rejected: 'cs-status-badge cs-status-rejected'
};

export const APPLICATIONS_STORAGE_KEY = 'careersetu-job-applications';

export function getInitials(name) {
  const parts = (name || 'CO').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CO';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
