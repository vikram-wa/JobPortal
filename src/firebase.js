import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { VERIFIED_COMPANIES } from './data/verifiedCompanies';

const LOCAL_STORAGE_KEY = 'careersetu-verified-companies-v1';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || 'AIzaSyCcAb4jqZdYi8Rga97IdTompg-Vf8fw1RA',
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || 'jobproject-c3fe5.firebaseapp.com',
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || 'jobproject-c3fe5',
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || 'jobproject-c3fe5.firebasestorage.app',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '491077043158',
  appId: process.env.REACT_APP_FIREBASE_APP_ID || '1:491077043158:web:b8090c20d6d335f3cf5a77',
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || 'G-D8KK4L4KSN'
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  !firebaseConfig.apiKey.includes('your_') &&
  !firebaseConfig.projectId.includes('your_')
);

let app = null;
let db = null;
let auth = null;
let analytics = null;

if (isFirebaseConfigured && process.env.NODE_ENV !== 'test') {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  if (typeof window !== 'undefined') {
    isAnalyticsSupported()
      .then((supported) => {
        if (supported && app) {
          analytics = getAnalytics(app);
        }
      })
      .catch(() => {
        // Ignore analytics initialization errors in unsupported environments
      });
  }
}

export { app, db, auth, analytics };

/**
 * Deduplicate companies by normalized (name + city) so duplicate records are never shown.
 */
export function deduplicateCompanies(companies) {
  const seen = new Set();
  const result = [];
  for (const company of companies) {
    if (!company || !company.name || !company.city) continue;
    const key = `${company.name.trim().toLowerCase()}|${company.city.trim().toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(company);
  }
  return result;
}

function readLocalCompanies() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw === null) return VERIFIED_COMPANIES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return VERIFIED_COMPANIES;
    return deduplicateCompanies([...parsed, ...VERIFIED_COMPANIES]);
  } catch {
    return VERIFIED_COMPANIES;
  }
}

function writeLocalCompanies(companies) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(deduplicateCompanies(companies)));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Seed verified companies into Firestore if the collection is currently empty.
 */
async function seedFirestoreIfEmpty(companiesCol) {
  const snapshot = await getDocs(companiesCol);
  if (!snapshot.empty) {
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  const seeded = [];
  for (const company of VERIFIED_COMPANIES) {
    const ref = doc(db, 'companies', company.id);
    const payload = {
      ...company,
      createdAt: serverTimestamp()
    };
    await setDoc(ref, payload);
    seeded.push(company);
  }
  return seeded;
}

/**
 * Fetch companies dynamically from Firebase Firestore (with verified local persistence fallback
 * when Firebase environment credentials are not yet configured).
 */
export async function fetchCompanies() {
  if (!db) {
    const localList = readLocalCompanies();
    writeLocalCompanies(localList);
    return localList;
  }

  try {
    const companiesCol = collection(db, 'companies');
    const docs = await seedFirestoreIfEmpty(companiesCol);
    const unique = deduplicateCompanies(docs);
    writeLocalCompanies(unique);
    return unique;
  } catch (err) {
    console.warn('Firestore fetch fallback to verified cache:', err?.message || err);
    return readLocalCompanies();
  }
}

/**
 * Subscribe to real-time updates from Firestore `companies` collection.
 */
export function subscribeToCompanies(onUpdate) {
  if (!db) return () => {};

  const companiesCol = collection(db, 'companies');
  return onSnapshot(
    companiesCol,
    (snapshot) => {
      if (snapshot.empty) return;
      const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      const unique = deduplicateCompanies(docs);
      writeLocalCompanies(unique);
      onUpdate(unique);
    },
    (err) => {
      console.warn('Firestore snapshot listener warning:', err?.message || err);
    }
  );
}

/**
 * Add a new verified company to Firebase Firestore and local persistence, preventing duplicates.
 */
export async function addCompanyRecord(companyInput, existingCompanies = []) {
  const normalizedName = (companyInput.name || '').trim();
  const normalizedCity = (companyInput.city || '').trim();

  if (!normalizedName || !normalizedCity) {
    throw new Error('Company Name and City are required.');
  }

  const duplicate = existingCompanies.some(
    (c) =>
      c.name.trim().toLowerCase() === normalizedName.toLowerCase() &&
      c.city.trim().toLowerCase() === normalizedCity.toLowerCase()
  );

  if (duplicate) {
    throw new Error(`"${normalizedName}" in ${normalizedCity} already exists.`);
  }

  const slug = `${normalizedName}-${normalizedCity}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = `${slug}-${Date.now().toString(36)}`;

  const initials = normalizedName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'CO';

  const newCompany = {
    id,
    name: normalizedName,
    initials,
    logoColor: companyInput.logoColor || '#1d4ed8',
    logoUrl: (companyInput.logoUrl || '').trim(),
    industry: (companyInput.industry || 'Information Technology').trim(),
    category: (companyInput.category || 'IT Companies').trim(),
    companyType: (companyInput.companyType || 'Private Limited').trim(),
    city: normalizedCity,
    address: (companyInput.address || `${normalizedCity}, Maharashtra`).trim(),
    website: (companyInput.website || '').trim(),
    contactEmail: (companyInput.contactEmail || '').trim(),
    contactPhone: (companyInput.contactPhone || '').trim(),
    description: (companyInput.description || '').trim(),
    keywords: [
      companyInput.category,
      companyInput.industry,
      companyInput.companyType,
      normalizedCity,
      ...(companyInput.keywords || [])
    ].filter(Boolean),
    verified: true,
    createdAtIso: new Date().toISOString()
  };

  if (db) {
    const ref = doc(db, 'companies', id);
    await setDoc(ref, {
      ...newCompany,
      createdAt: serverTimestamp()
    });
  }

  const updatedLocal = deduplicateCompanies([newCompany, ...readLocalCompanies()]);
  writeLocalCompanies(updatedLocal);

  return newCompany;
}

/**
 * Update a company's verification status in local persistence (and Firestore if configured).
 */
export async function updateCompanyVerification(companyId, verified, currentCompanies = []) {
  const updated = currentCompanies.map((c) =>
    c.id === companyId ? { ...c, verified: Boolean(verified) } : c
  );
  writeLocalCompanies(updated);
  if (db) {
    try {
      const target = updated.find((c) => c.id === companyId);
      if (target) {
        await setDoc(doc(db, 'companies', companyId), { ...target }, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore company verification update fallback:', err?.message || err);
    }
  }
  return updated;
}

/**
 * Remove a company from local persistence and Firestore.
 */
export async function removeCompanyRecord(companyId, currentCompanies = []) {
  const updated = currentCompanies.filter((c) => c.id !== companyId);
  writeLocalCompanies(updated);
  if (db && companyId) {
    try {
      await deleteDoc(doc(db, 'companies', String(companyId)));
    } catch (err) {
      console.warn('Firestore company delete fallback:', err?.message || err);
    }
  }
  return updated;
}

const APPLICATIONS_STORAGE_KEY = 'careersetu-job-applications';

function readLocalApplications() {
  try {
    const raw = window.localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalApplications(applications) {
  try {
    window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(applications));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fetch job applications from Firestore `applications` collection (with localStorage fallback).
 */
export async function fetchJobApplications() {
  const localApps = readLocalApplications();
  if (!db) return localApps;

  try {
    const appsCol = collection(db, 'applications');
    const snapshot = await getDocs(appsCol);
    if (snapshot.empty) return localApps;

    const remoteApps = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    const mergedMap = new Map();
    for (const appItem of [...remoteApps, ...localApps]) {
      if (appItem && appItem.id !== undefined) {
        mergedMap.set(String(appItem.id), appItem);
      }
    }
    const merged = Array.from(mergedMap.values());
    writeLocalApplications(merged);
    return merged;
  } catch (err) {
    console.warn('Firestore applications fetch fallback:', err?.message || err);
    return localApps;
  }
}

/**
 * Subscribe to real-time updates from Firestore `applications` collection.
 */
export function subscribeToJobApplications(onUpdate) {
  if (!db) return () => {};

  const appsCol = collection(db, 'applications');
  return onSnapshot(
    appsCol,
    (snapshot) => {
      if (snapshot.empty) return;
      const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      writeLocalApplications(docs);
      onUpdate(docs);
    },
    (err) => {
      console.warn('Firestore applications snapshot warning:', err?.message || err);
    }
  );
}

/**
 * Save a new job application record to Firestore `applications` collection.
 */
export async function saveJobApplication(applicationRecord) {
  if (!db || !applicationRecord || !applicationRecord.id) return;
  try {
    const ref = doc(db, 'applications', String(applicationRecord.id));
    await setDoc(
      ref,
      {
        ...applicationRecord,
        createdAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Firestore save application fallback:', err?.message || err);
  }
}

/**
 * Update a job application status in Firestore `applications` collection.
 */
export async function updateJobApplicationStatusInDb(appId, status) {
  if (!db || !appId) return;
  try {
    const ref = doc(db, 'applications', String(appId));
    await setDoc(
      ref,
      {
        status,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Firestore update application status fallback:', err?.message || err);
  }
}

/**
 * Delete a job application from Firestore `applications` collection.
 */
export async function deleteJobApplicationFromDb(appId) {
  if (!db || !appId) return;
  try {
    await deleteDoc(doc(db, 'applications', String(appId)));
  } catch (err) {
    console.warn('Firestore delete application fallback:', err?.message || err);
  }
}

function sanitizeDocId(raw) {
  return String(raw || 'unknown')
    .trim()
    .toLowerCase()
    .replace(/\//g, '_');
}

// ============================================================================
// JOBS COLLECTION (`jobs`) — Employer & Admin Panels
// ============================================================================

export async function fetchJobs(fallbackJobs = []) {
  if (!db) return fallbackJobs;
  try {
    const jobsCol = collection(db, 'jobs');
    const snapshot = await getDocs(jobsCol);
    if (snapshot.empty) return fallbackJobs;
    const remoteJobs = snapshot.docs.map((d) => ({ ...d.data(), id: d.data().id ?? d.id }));
    const byId = new Map();
    for (const j of [...fallbackJobs, ...remoteJobs]) {
      if (j && j.id !== undefined) byId.set(String(j.id), j);
    }
    return Array.from(byId.values());
  } catch (err) {
    console.warn('Firestore jobs fetch fallback:', err?.message || err);
    return fallbackJobs;
  }
}

export function subscribeToJobs(onUpdate) {
  if (!db) return () => {};
  const jobsCol = collection(db, 'jobs');
  return onSnapshot(
    jobsCol,
    (snapshot) => {
      if (snapshot.empty) return;
      const docs = snapshot.docs.map((d) => ({ ...d.data(), id: d.data().id ?? d.id }));
      onUpdate(docs);
    },
    (err) => {
      console.warn('Firestore jobs snapshot warning:', err?.message || err);
    }
  );
}

export async function saveJobToDb(job) {
  if (!db || !job || job.id === undefined) return;
  try {
    await setDoc(
      doc(db, 'jobs', String(job.id)),
      { ...job, createdAt: serverTimestamp() },
      { merge: true }
    );
  } catch (err) {
    console.warn('Firestore save job fallback:', err?.message || err);
  }
}

export async function updateJobInDb(jobId, patch) {
  if (!db || jobId === undefined || jobId === null) return;
  try {
    await setDoc(
      doc(db, 'jobs', String(jobId)),
      { ...patch, updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch (err) {
    console.warn('Firestore update job fallback:', err?.message || err);
  }
}

export async function deleteJobFromDb(jobId) {
  if (!db || jobId === undefined || jobId === null) return;
  try {
    await deleteDoc(doc(db, 'jobs', String(jobId)));
  } catch (err) {
    console.warn('Firestore delete job fallback:', err?.message || err);
  }
}

// ============================================================================
// WORKER PROFILES COLLECTION (`workerProfiles`) — Worker & Admin Panels
// ============================================================================

export async function fetchWorkerProfiles() {
  if (!db) return {};
  try {
    const snapshot = await getDocs(collection(db, 'workerProfiles'));
    if (snapshot.empty) return {};
    const map = {};
    snapshot.docs.forEach((d) => {
      const data = d.data();
      const key = data.userKey || d.id;
      map[key] = data;
    });
    return map;
  } catch (err) {
    console.warn('Firestore workerProfiles fetch fallback:', err?.message || err);
    return {};
  }
}

export function subscribeToWorkerProfiles(onUpdate) {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'workerProfiles'),
    (snapshot) => {
      if (snapshot.empty) return;
      const map = {};
      snapshot.docs.forEach((d) => {
        const data = d.data();
        const key = data.userKey || d.id;
        map[key] = data;
      });
      onUpdate(map);
    },
    (err) => {
      console.warn('Firestore workerProfiles snapshot warning:', err?.message || err);
    }
  );
}

export async function saveWorkerProfileToDb(userKey, profileData) {
  if (!db || !userKey || !profileData) return;
  try {
    await setDoc(
      doc(db, 'workerProfiles', sanitizeDocId(userKey)),
      { ...profileData, userKey, updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch (err) {
    console.warn('Firestore save workerProfile fallback:', err?.message || err);
  }
}

// ============================================================================
// EMPLOYERS COLLECTION (`employers`) — Employer & Admin Panels
// ============================================================================

export async function fetchEmployerSummaries() {
  if (!db) return {};
  try {
    const snapshot = await getDocs(collection(db, 'employers'));
    if (snapshot.empty) return {};
    const map = {};
    snapshot.docs.forEach((d) => {
      const data = d.data();
      const key = data.key || d.id;
      map[key] = data;
    });
    return map;
  } catch (err) {
    console.warn('Firestore employers fetch fallback:', err?.message || err);
    return {};
  }
}

export function subscribeToEmployerSummaries(onUpdate) {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'employers'),
    (snapshot) => {
      if (snapshot.empty) return;
      const map = {};
      snapshot.docs.forEach((d) => {
        const data = d.data();
        const key = data.key || d.id;
        map[key] = data;
      });
      onUpdate(map);
    },
    (err) => {
      console.warn('Firestore employers snapshot warning:', err?.message || err);
    }
  );
}

export async function saveEmployerSummaryToDb(key, summaryData) {
  if (!db || !key || !summaryData) return;
  try {
    await setDoc(
      doc(db, 'employers', sanitizeDocId(key)),
      { ...summaryData, key, updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch (err) {
    console.warn('Firestore save employer fallback:', err?.message || err);
  }
}

// ============================================================================
// USERS COLLECTION (`users`) — All 3 Panels (Worker, Employer, Admin)
// ============================================================================

export async function saveUserAccountToDb(role, sessionData) {
  if (!db || !role || !sessionData) return;
  const contactKey = (sessionData.emailOrMobile || sessionData.phone || sessionData.name || 'guest')
    .trim()
    .toLowerCase();
  try {
    await setDoc(
      doc(db, 'users', sanitizeDocId(`${role}_${contactKey}`)),
      {
        role,
        name: sessionData.name || '',
        emailOrMobile: sessionData.emailOrMobile || '',
        phone: sessionData.phone || '',
        company: sessionData.company || '',
        loggedInAt: sessionData.loggedInAt || new Date().toISOString(),
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Firestore save user fallback:', err?.message || err);
  }
}

// ============================================================================
// FIREBASE AUTHENTICATION (`firebase/auth`) — Syncs users to Auth -> Users
// ============================================================================

function toFirebaseAuthEmail(emailOrMobile) {
  const raw = String(emailOrMobile || '').trim().toLowerCase();
  if (raw.includes('@')) return raw;
  const digits = raw.replace(/[^a-z0-9]/g, '') || 'user';
  return `${digits}@careersetu.in`;
}

function toFirebaseAuthPassword(password) {
  const raw = String(password || '');
  if (raw.length >= 6) return raw;
  return `${raw}000000`.slice(0, 6);
}

export async function registerFirebaseAuthUser(emailOrMobile, password, displayName = '') {
  if (!auth || !emailOrMobile) return null;
  const authEmail = toFirebaseAuthEmail(emailOrMobile);
  const authPassword = toFirebaseAuthPassword(password);
  try {
    const cred = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
    if (displayName && cred.user) {
      await updateProfile(cred.user, { displayName }).catch(() => {});
    }
    return cred.user;
  } catch (err) {
    if (err?.code === 'auth/email-already-in-use') {
      try {
        const cred = await signInWithEmailAndPassword(auth, authEmail, authPassword);
        return cred.user;
      } catch {
        return null;
      }
    }
    console.warn('Firebase Auth register fallback:', err?.code || err?.message || err);
    return null;
  }
}

export async function signInFirebaseAuthUser(emailOrMobile, password, displayName = '') {
  if (!auth || !emailOrMobile) return null;
  const authEmail = toFirebaseAuthEmail(emailOrMobile);
  const authPassword = toFirebaseAuthPassword(password);
  try {
    const cred = await signInWithEmailAndPassword(auth, authEmail, authPassword);
    return cred.user;
  } catch (err) {
    if (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential') {
      return registerFirebaseAuthUser(emailOrMobile, password, displayName);
    }
    console.warn('Firebase Auth sign-in fallback:', err?.code || err?.message || err);
    return null;
  }
}

export async function signOutFirebaseAuth() {
  if (!auth) return;
  try {
    await signOut(auth);
  } catch (err) {
    console.warn('Firebase Auth sign-out fallback:', err?.message || err);
  }
}
