import { act, render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { LANGUAGES, TRANSLATIONS } from './translations';

describe('CareerSetu 12-Language Translation System', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
  });

  test('shows the branded startup splash and removes it after the entry transition', () => {
    jest.useFakeTimers();
    const { unmount } = render(<App />);

    expect(screen.getByRole('status', { name: 'Loading CareerSetu' })).toBeInTheDocument();
    expect(screen.getByText('DOOR-PANEL UI & AUTO-SAVE READY')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Loading progress' })).toBeInTheDocument();
    expect(
      screen.getByText('CONNECTING TALENT TO OPPORTUNITIES • SECURING SYSTEM...')
    ).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(2050);
    });

    expect(screen.queryByRole('status', { name: 'Loading CareerSetu' })).not.toBeInTheDocument();
    unmount();
    jest.useRealTimers();
  });

  test('provides complete translations for all 12 Indian languages without missing keys', () => {
    const enKeys = Object.keys(TRANSLATIONS.en);
    expect(LANGUAGES).toHaveLength(12);

    LANGUAGES.forEach(({ code }) => {
      const dict = TRANSLATIONS[code];
      expect(dict).toBeDefined();
      expect(Object.keys(dict)).toEqual(expect.arrayContaining(enKeys));
      if (code !== 'en') {
        expect(dict.heroBanner).not.toBe(TRANSLATIONS.en.heroBanner);
        expect(dict.heroSub).not.toBe(TRANSLATIONS.en.heroSub);
        expect(dict.searchBtn).not.toBe(TRANSLATIONS.en.searchBtn);
        expect(dict.modalBadge).not.toBe(TRANSLATIONS.en.modalBadge);
        expect(dict.continueToDashboard).not.toBe(TRANSLATIONS.en.continueToDashboard);
      }
    });
  });

  test('switches across all 12 languages, updates active state, hero, login modal, and persists to localStorage', () => {
    render(<App />);

    LANGUAGES.forEach((langItem) => {
      const t = TRANSLATIONS[langItem.code];

      const langButton = screen.getByRole('button', { name: /Language|भाषा|ભાષા|ಭಾಷೆ|மொழி|భాష|ভাষা|ਭਾਸ਼ਾ|ഭാഷ|ଭାଷା|زبان/i });
      fireEvent.click(langButton);

      const optionButton = screen.getByRole('button', { name: langItem.label });
      fireEvent.click(optionButton);

      expect(window.localStorage.getItem('careersetu-language')).toBe(langItem.code);
      expect(document.documentElement.lang).toBe(langItem.code);
      expect(document.documentElement.dir).toBe(langItem.code === 'ur' ? 'rtl' : 'ltr');

      expect(screen.queryByText(t.heroBanner)).not.toBeInTheDocument();
      expect(screen.getByText(t.heroSub)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(t.searchPlaceholder)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: t.searchBtn })).toHaveClass('btn-hero-search');
      expect(screen.getByRole('button', { name: t.findCityBtn })).toHaveClass(
        'btn-hero-city-search'
      );
      expect(screen.getAllByText('WORK • HIRE • GROW').length).toBeGreaterThan(0);

      // Verify dropdown button label updated to selected language
      const updatedLangBtn = screen.getByRole('button', { name: t.langLabel });
      expect(updatedLangBtn).toHaveTextContent(langItem.label);

      // Verify Login / Portal Access modal translates
      const loginBtn = screen.getByRole('button', { name: t.loginAsLabel });
      fireEvent.click(loginBtn);
      expect(screen.getByText(t.selectPortalRole)).toBeInTheDocument();
      fireEvent.click(screen.getByText(t.loginRoles.worker));

      expect(screen.getByText(t.modalBadge)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(t.emailOrMobilePlaceholder)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(t.passwordPlaceholder)).toBeInTheDocument();
      expect(document.querySelector('.btn-modal-submit')).toHaveTextContent(t.signInBtn);

      // Close modal
      const closeBtns = document.querySelectorAll('.modal-close-btn');
      fireEvent.click(closeBtns[0]);
    });
  });

  test('restores saved language from localStorage on initial render (e.g. Punjabi)', () => {
    window.localStorage.setItem('careersetu-language', 'pa');
    render(<App />);

    const t = TRANSLATIONS.pa;
    expect(document.documentElement.lang).toBe('pa');
    expect(screen.queryByText(t.heroBanner)).not.toBeInTheDocument();
    expect(screen.getByText(t.heroSub)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.langLabel })).toHaveTextContent('ਪੰਜਾਬੀ (Punjabi)');
  });

  test('shows the English IT listing with branded header, 11 illustrated cards, and apply/back actions', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    render(<App />);

    const itCategory = screen
      .getAllByRole('button', { name: /IT & Digital Support/ })
      .find((button) => button.classList.contains('cs-sphere-node'));
    fireEvent.click(itCategory);

    expect(document.querySelector('.jobs-sub-info').textContent.replace(/\s+/g, ' ').trim()).toBe(
      'Showing 11 Verified Jobs in IT & Digital Support'
    );
    expect(screen.getByRole('button', { name: TRANSLATIONS.en.langLabel })).toHaveTextContent(
      'English'
    );
    expect(screen.getByRole('button', { name: /Login \/ Register/ })).toBeInTheDocument();
    expect(document.querySelector('.has-job-results .brand-tagline')).toHaveTextContent(
      'WORK • HIRE • GROW'
    );
    expect(document.querySelectorAll('.job-card')).toHaveLength(11);
    expect(document.querySelectorAll('.job-card-watermark')).toHaveLength(11);
    expect(screen.getAllByRole('button', { name: 'Apply Now' })).toHaveLength(11);
    expect(screen.getAllByRole('button', { name: '← Back to Website' })).toHaveLength(12);
  });

  test('redirects unauthenticated users to Job Seeker registration/login when clicking Apply Now, and enforces worker role', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    render(<App />);
    const t = TRANSLATIONS.en;

    // Open Live Verified Openings via Find Jobs
    fireEvent.click(screen.getByRole('button', { name: t.searchBtn }));
    expect(screen.getByText(t.liveJobsTitle)).toBeInTheDocument();

    // Clicking Apply Now while logged out redirects to Job Seeker Register/Login modal
    const applyButtons = screen.getAllByRole('button', { name: t.applyNow });
    fireEvent.click(applyButtons[0]);

    expect(screen.getByText(t.loginRequiredToApply)).toBeInTheDocument();
    expect(screen.getByText(t.modalBadge)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: t.loginRoles.worker })).toBeInTheDocument();
    expect(screen.queryByText(t.applied)).not.toBeInTheDocument();

    // Register as Job Seeker
    fireEvent.change(screen.getByPlaceholderText(t.formPlaceholders.fullName), {
      target: { value: 'Rahul Patil' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: '9822012345' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'secret123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    // Modal closes, job cards remain visible, and user can now apply directly
    expect(screen.queryByText(t.modalBadge)).not.toBeInTheDocument();
    expect(screen.getByText(t.liveJobsTitle)).toBeInTheDocument();

    const applyButtonsAfterLogin = screen.getAllByRole('button', { name: t.applyNow });
    fireEvent.click(applyButtonsAfterLogin[0]);
    expect(screen.getByText(t.applied)).toBeInTheDocument();

    // Log out and log in as Employer -> blocked from applying
    fireEvent.click(screen.getByRole('button', { name: /Rahul Patil/i }));
    fireEvent.click(screen.getByText(t.logoutBtn));

    fireEvent.click(screen.getByRole('button', { name: t.loginAsLabel }));
    fireEvent.click(screen.getByText(t.loginRoles.employer));
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'hr@company.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'employer123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    // Employer clicking Apply Now is blocked and prompted for Job Seeker role
    const applyButtonsAsEmployer = screen.getAllByRole('button', { name: t.applyNow });
    fireEvent.click(applyButtonsAsEmployer[0]);
    expect(screen.getByText(t.workerRoleRequired)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: t.loginRoles.worker })).toBeInTheDocument();
  });

  test('persists login session in localStorage across browser/tab reopen until explicit Log Out', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    const { unmount } = render(<App />);
    const t = TRANSLATIONS.en;

    // Log in as Job Seeker
    fireEvent.click(screen.getByRole('button', { name: t.loginAsLabel }));
    fireEvent.click(screen.getByText(t.loginRoles.worker));
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'amit@careersetu.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'pass1234' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    const savedRaw = window.localStorage.getItem('careersetu-auth-session');
    expect(savedRaw).toBeTruthy();
    const savedSession = JSON.parse(savedRaw);
    expect(savedSession.name).toBe('amit@careersetu.in');
    expect(savedSession.role).toBe('worker');
    expect(savedSession.token).toBeTruthy();

    // Simulate closing and reopening the browser/tab
    unmount();
    render(<App />);

    // User remains logged in and can apply directly without re-authenticating
    expect(screen.getByRole('button', { name: /amit@careersetu\.in/i })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: t.searchBtn })[0]);
    const applyButtons = screen.getAllByRole('button', { name: t.applyNow });
    fireEvent.click(applyButtons[0]);
    expect(screen.getByText(t.applied)).toBeInTheDocument();

    // Explicit Log Out clears localStorage and requires login again
    fireEvent.click(screen.getByRole('button', { name: /amit@careersetu\.in/i }));
    fireEvent.click(screen.getByText(t.logoutBtn));
    expect(window.localStorage.getItem('careersetu-auth-session')).toBeNull();
    expect(screen.getByRole('button', { name: t.loginAsLabel })).toBeInTheDocument();
  });

  test('shows only Job Seeker option in the SELECT PORTAL ROLE dropdown and keeps Post a Job in navbar', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    render(<App />);
    const t = TRANSLATIONS.en;

    expect(document.querySelector('.btn-nav-post-job')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Login \/ Register/ }));
    expect(screen.getByText(t.selectPortalRole)).toBeInTheDocument();
    expect(screen.getByText('Job Seeker')).toBeInTheDocument();
    expect(screen.getByText(t.loginRoleDescs.worker)).toBeInTheDocument();
    expect(screen.queryByText('Job Poster')).not.toBeInTheDocument();
    expect(screen.queryByText(t.loginRoleDescs.employer)).not.toBeInTheDocument();
    expect(screen.queryByText('Company')).not.toBeInTheDocument();
    expect(screen.queryByText(t.loginRoles.admin)).not.toBeInTheDocument();
    expect(screen.queryByText(t.loginRoleDescs.admin)).not.toBeInTheDocument();
  });

  test('opens combined Admin Login & Registration modal at /admin first unless adminUser session exists', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    window.history.replaceState(null, '', '/admin/');
    const { unmount } = render(<App />);
    const t = TRANSLATIONS.en;

    // Dashboard should NOT be open yet; combined Login & Register modal should be open
    expect(screen.queryByRole('button', { name: 'Back to Website' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: t.loginRoles.admin })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: t.loginTab })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: t.registerTab })).toBeInTheDocument();

    // Direct login on /admin without prior registration is blocked
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'admin@careersetu.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'adminpass123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));
    expect(screen.getByRole('alert')).toHaveTextContent(/register first/i);
    expect(screen.queryByRole('button', { name: 'Back to Website' })).not.toBeInTheDocument();

    // Register as Admin -> stays on Login form (dashboard does NOT open on registration)
    fireEvent.click(screen.getByRole('tab', { name: t.registerTab }));
    fireEvent.change(screen.getByPlaceholderText(t.formPlaceholders.fullName), {
      target: { value: 'Super Admin' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'admin@careersetu.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'adminpass123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    expect(screen.queryByRole('button', { name: 'Back to Website' })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: t.loginTab })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByPlaceholderText(t.emailOrMobilePlaceholder)).toHaveValue('');
    expect(screen.getByPlaceholderText(t.passwordPlaceholder)).toHaveValue('');
    expect(window.localStorage.getItem('careersetu-admin-user')).toBeNull();

    // Sign in with registered Admin credentials -> opens Admin Dashboard
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'admin@careersetu.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'adminpass123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    expect(screen.getByRole('button', { name: 'Back to Website' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    expect(window.localStorage.getItem('careersetu-admin-user')).toBeTruthy();

    // Reopening /admin with an active adminUser session opens Admin Dashboard directly
    unmount();
    window.history.replaceState(null, '', '/admin');
    render(<App />);
    expect(screen.getByRole('button', { name: 'Back to Website' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(window.location.pathname).toBe('/');
    expect(screen.queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument();
  });

  test('blocks direct/guest Job Seeker panel access and unregistered login until registered', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    window.history.replaceState(null, '', '/?panel=worker');
    render(<App />);
    const t = TRANSLATIONS.en;

    // Direct/guest opening of Job Seeker panel is blocked; modal opens in Register mode
    expect(screen.queryByLabelText('CareerSetu Job Seeker Dashboard')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: t.loginRoles.worker })).toBeInTheDocument();

    // Switching to Login without registering first is blocked
    fireEvent.click(screen.getByRole('tab', { name: t.loginTab }));
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'unregistered@worker.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'pass1234' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    expect(screen.getByRole('alert')).toHaveTextContent(/register first/i);
    expect(screen.queryByLabelText('CareerSetu Job Seeker Dashboard')).not.toBeInTheDocument();

    // Complete Registration -> saves record, keeps panel closed, and switches to Login form
    fireEvent.click(screen.getByRole('tab', { name: t.registerTab }));
    fireEvent.change(screen.getByPlaceholderText(t.formPlaceholders.fullName), {
      target: { value: 'Asha Kale' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'asha@worker.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'worker123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    const registeredWorkers = JSON.parse(window.localStorage.getItem('careersetu-registered-workers'));
    expect(registeredWorkers).toHaveLength(1);
    expect(registeredWorkers[0].email).toBe('asha@worker.in');
    expect(registeredWorkers[0].role).toBe('worker');
    expect(screen.queryByLabelText('CareerSetu Job Seeker Dashboard')).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: t.loginTab })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByPlaceholderText(t.emailOrMobilePlaceholder)).toHaveValue('');
    expect(screen.getByPlaceholderText(t.passwordPlaceholder)).toHaveValue('');

    // Sign in with registered credentials -> opens Job Seeker Dashboard
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'asha@worker.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'worker123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    expect(screen.getByLabelText('CareerSetu Job Seeker Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Recent Applications & Interview Status')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Update Resume' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Browse New Jobs' })).toBeInTheDocument();

    // Logout and Login with the registered account -> opens Job Seeker Dashboard
    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(screen.queryByLabelText('CareerSetu Job Seeker Dashboard')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Login \/ Register/ }));
    fireEvent.click(screen.getByText('Job Seeker'));
    expect(screen.getByPlaceholderText(t.emailOrMobilePlaceholder)).toHaveValue('');
    expect(screen.getByPlaceholderText(t.passwordPlaceholder)).toHaveValue('');
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'asha@worker.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'worker123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));
    expect(screen.getByLabelText('CareerSetu Job Seeker Dashboard')).toBeInTheDocument();
  });

  test('blocks direct/guest Job Poster panel access and unregistered login until registered', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    window.history.replaceState(null, '', '/?panel=employer');
    render(<App />);
    const t = TRANSLATIONS.en;

    // Direct/guest opening of Job Poster panel is blocked; modal opens in Register mode
    expect(screen.queryByLabelText('CareerSetu Job Poster Dashboard')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: t.loginRoles.employer })).toBeInTheDocument();

    // Switching to Login without registering first is blocked
    fireEvent.click(screen.getByRole('tab', { name: t.loginTab }));
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'unregistered@company.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'pass1234' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    expect(screen.getByRole('alert')).toHaveTextContent(/register first/i);
    expect(screen.queryByLabelText('CareerSetu Job Poster Dashboard')).not.toBeInTheDocument();

    // Complete Registration -> saves record, keeps panel closed, and switches to Login form
    fireEvent.click(screen.getByRole('tab', { name: t.registerTab }));
    fireEvent.change(screen.getByPlaceholderText(t.formPlaceholders.fullName), {
      target: { value: 'Ramesh Deshmukh' }
    });
    expect(screen.queryByPlaceholderText(t.formPlaceholders.companyName)).not.toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'ramesh@sahyadri.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'employer123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    const registeredEmployers = JSON.parse(
      window.localStorage.getItem('careersetu-registered-employers')
    );
    expect(registeredEmployers).toHaveLength(1);
    expect(registeredEmployers[0].email).toBe('ramesh@sahyadri.in');
    expect(registeredEmployers[0].role).toBe('employer');
    expect(screen.queryByLabelText('CareerSetu Job Poster Dashboard')).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: t.loginTab })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByPlaceholderText(t.emailOrMobilePlaceholder)).toHaveValue('');
    expect(screen.getByPlaceholderText(t.passwordPlaceholder)).toHaveValue('');

    // Sign in with registered credentials -> opens Job Poster Dashboard
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'ramesh@sahyadri.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'employer123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));

    expect(screen.getByLabelText('CareerSetu Job Poster Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Active Postings & Candidate Pipeline')).toBeInTheDocument();
    expect(screen.getByText('Recent Applicants')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Post New Job' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All Categories' })).toBeInTheDocument();

    // Clicking "Post a New Job" opens Charges Plan modal with all 10 plans & 3 payment methods
    const postJobNav = screen.getByRole('button', { name: 'Post a New Job' });
    fireEvent.click(postJobNav);
    const chargesDialog = screen.getByRole('dialog', { name: 'Job Post Charges Plan' });
    expect(chargesDialog).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /₹1\b.*1 Job Post/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /₹2000.*Unlimited Job Posts/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Cash/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /^UPI\b/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /PhonePe/i })).toBeInTheDocument();

    // Select ₹500 plan and PhonePe payment, then confirm -> opens Post Job form
    fireEvent.click(screen.getByRole('radio', { name: /₹500.*10 Job Posts/i }));
    fireEvent.click(screen.getByRole('radio', { name: /PhonePe/i }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm Payment & Open Post Job Form' })
    );
    expect(screen.queryByRole('dialog', { name: 'Job Post Charges Plan' })).not.toBeInTheDocument();
    expect(postJobNav).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Job Title')).toBeInTheDocument();

    // Publish a job -> shows Successful banner and decrements job credits in localStorage
    fireEvent.change(screen.getByLabelText('Job Title'), {
      target: { value: 'CNC Lathe Operator' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Publish Job' }));
    expect(screen.getByText(/Successful!/i)).toBeInTheDocument();
    const updatedPlan = JSON.parse(window.localStorage.getItem('careersetu-employer-plan-v1'));
    expect(updatedPlan.jobsLeft).toBe(9);
    expect(updatedPlan.paymentMethod).toBe('PhonePe');

    const manageJobsNav = screen.getByRole('button', { name: /Manage Active Jobs/i });
    fireEvent.click(manageJobsNav);
    expect(manageJobsNav).toHaveAttribute('aria-current', 'page');
    expect(screen.getByPlaceholderText('Search job title, city...')).toBeInTheDocument();

    const applicationsNav = screen.getByRole('button', { name: /Candidate Applications/i });
    fireEvent.click(applicationsNav);
    expect(applicationsNav).toHaveAttribute('aria-current', 'page');
    expect(screen.getByPlaceholderText('Search candidate or role...')).toBeInTheDocument();

    const dashboardNav = screen.getByRole('button', { name: 'Dashboard' });
    fireEvent.click(dashboardNav);
    expect(dashboardNav).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Active Postings & Candidate Pipeline')).toBeInTheDocument();

    // Logout and Login with the registered account -> opens Job Poster Dashboard
    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(screen.queryByLabelText('CareerSetu Job Poster Dashboard')).not.toBeInTheDocument();

    fireEvent.click(document.querySelector('.btn-nav-post-job'));
    expect(screen.getByPlaceholderText(t.emailOrMobilePlaceholder)).toHaveValue('');
    expect(screen.getByPlaceholderText(t.passwordPlaceholder)).toHaveValue('');
    fireEvent.change(screen.getByPlaceholderText(t.emailOrMobilePlaceholder), {
      target: { value: 'ramesh@sahyadri.in' }
    });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPlaceholder), {
      target: { value: 'employer123' }
    });
    fireEvent.click(document.querySelector('.btn-modal-submit'));
    expect(screen.getByLabelText('CareerSetu Job Poster Dashboard')).toBeInTheDocument();
  });

  test('switches entire website to Marathi and Hindi via LanguageContext and persists across refresh', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    const { unmount } = render(<App />);

    // Verify English initial state
    expect(screen.getByText('Verified Jobs & Direct Hiring Across India')).toBeInTheDocument();
    expect(screen.getByText('How CareerSetu Works')).toBeInTheDocument();

    // Switch to Marathi from Navbar language dropdown
    fireEvent.click(screen.getByRole('button', { name: TRANSLATIONS.en.langLabel }));
    fireEvent.click(screen.getByRole('button', { name: 'मराठी (Marathi)' }));

    expect(window.localStorage.getItem('careersetu-language')).toBe('mr');
    expect(screen.getByText('भारतभर पडताळलेल्या नोकऱ्या आणि थेट भरती')).toBeInTheDocument();
    expect(screen.getByText('CareerSetu कसे कार्य करते')).toBeInTheDocument();
    expect(screen.getByText('लॉगिन / नोंदणी')).toBeInTheDocument();
    expect(screen.getByText('नेहमी विचारले जाणारे प्रश्न')).toBeInTheDocument();

    // Simulate page refresh -> Marathi persists
    unmount();
    render(<App />);
    expect(screen.getByText('भारतभर पडताळलेल्या नोकऱ्या आणि थेट भरती')).toBeInTheDocument();

    // Switch to Hindi from Navbar language dropdown
    fireEvent.click(screen.getByRole('button', { name: TRANSLATIONS.mr.langLabel }));
    fireEvent.click(screen.getByRole('button', { name: 'हिंदी (Hindi)' }));

    expect(window.localStorage.getItem('careersetu-language')).toBe('hi');
    expect(screen.getByText('पूरे भारत में सत्यापित नौकरियां और सीधी भर्ती')).toBeInTheDocument();
    expect(screen.getByText('CareerSetu कैसे काम करता है')).toBeInTheDocument();
    expect(screen.getByText('लॉगिन / रजिस्टर')).toBeInTheDocument();
  });

  test('never leaves main content blank and syncs jobs immediately on storage events without refresh', () => {
    window.localStorage.setItem('careersetu-language', 'en');
    render(<App />);

    const mainContent = document.querySelector('#main-content.cs-main-content');
    expect(mainContent).toBeInTheDocument();
    expect(screen.getByText('Verified Jobs & Direct Hiring Across India')).toBeInTheDocument();

    // Simulate a storage event adding a new job from another tab/update
    const newJob = {
      id: 999999,
      title: 'Instant Sync Welder',
      company: 'Sync Metals Pvt Ltd',
      location: 'Pune, Maharashtra',
      salary: '₹24,000 / mo',
      type: 'Full-Time',
      category: 'factory',
      posted: 'Just now',
      verified: true
    };
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'careersetu-jobs-v1',
          newValue: JSON.stringify([newJob])
        })
      );
    });

    expect(screen.getAllByText('Instant Sync Welder').length).toBeGreaterThan(0);
  });
});
