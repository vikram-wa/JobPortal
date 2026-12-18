import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import WorkerPanelSection from './WorkerPanelSection';
import EmployerPanelSection from './EmployerPanelSection';
import JobSeekerDashboard from './JobSeekerDashboard';
import JobPosterDashboard from './JobPosterDashboard';

const SAMPLE_JOBS = [
  {
    id: 101,
    title: 'Delivery Partner',
    company: 'SwiftMove Logistics',
    location: 'Pune, Maharashtra',
    salary: '₹22,000 / mo',
    type: 'Full-Time',
    category: 'transport',
    posted: 'Today',
    verified: true
  },
  {
    id: 102,
    title: 'Plant Electrician',
    company: 'Sahyadri Agro',
    location: 'Sangli, Maharashtra',
    salary: '₹26,000 / mo',
    type: 'Full-Time',
    category: 'electrician',
    posted: '2d ago',
    verified: true
  }
];

const SAMPLE_COMPANIES = [
  {
    id: 'comp_1',
    name: 'SwiftMove Logistics',
    city: 'Pune',
    category: 'Transport & Logistics',
    industry: 'Logistics',
    companyType: 'Private',
    verified: true
  }
];

const SAMPLE_APPLICATIONS = [
  {
    id: 'app_1',
    workerName: 'Rahul Patil',
    workerContact: '9876543210',
    jobId: 101,
    jobTitle: 'Delivery Partner',
    company: 'SwiftMove Logistics',
    location: 'Pune, Maharashtra',
    status: 'Applied',
    appliedAt: '12/03/2026'
  }
];

describe('WorkerPanelSection', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('returns null unless loggedInUser.role === worker', () => {
    const { container: c1 } = render(<WorkerPanelSection loggedInUser={null} />);
    expect(c1.firstChild).toBeNull();

    const { container: c2 } = render(
      <WorkerPanelSection loggedInUser={{ name: 'Admin', role: 'admin' }} />
    );
    expect(c2.firstChild).toBeNull();
  });

  test('defaults to My Applications, saves profile in localStorage, and syncs Save/Apply/Delete', () => {
    const onApplyJob = jest.fn();
    const onDeleteApplication = jest.fn();
    render(
      <WorkerPanelSection
        loggedInUser={{ name: 'Rahul Patil', role: 'worker', emailOrMobile: '9876543210' }}
        jobs={SAMPLE_JOBS}
        jobApplications={SAMPLE_APPLICATIONS}
        onApplyJob={onApplyJob}
        onDeleteApplication={onDeleteApplication}
        onBackToWebsite={jest.fn()}
      />
    );

    expect(screen.getByText('Job Seeker')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Back to Website/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Overview$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Find Job \(2\)/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Filter table...')).toBeInTheDocument();
    expect(screen.queryByText('Job Categories')).not.toBeInTheDocument();

    // Direct open to My Applications
    const myAppsTab = screen.getByRole('tab', { name: /My Applications/i });
    expect(myAppsTab).toHaveAttribute('aria-selected', 'true');

    // Delete application button to the right of Save
    const deleteBtn = screen.getByRole('button', { name: /Delete application for Delivery Partner/i });
    fireEvent.click(deleteBtn);
    expect(onDeleteApplication).toHaveBeenCalledWith('app_1');

    // Update and save profile to localStorage
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Rahul S. Patil' } });
    fireEvent.change(screen.getByLabelText('Experience (Years)'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Previous Work'), {
      target: { value: 'Chakan MIDC, Pune' }
    });
    fireEvent.change(screen.getByLabelText('Contact'), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByLabelText('Address'), { target: { value: 'Kothrud, Pune' } });
    fireEvent.change(screen.getByLabelText('Resume'), { target: { value: 'rahul-resume.pdf' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Profile/i }));

    const savedProfile = JSON.parse(
      window.localStorage.getItem('careersetu-worker-profile:9876543210')
    );
    expect(savedProfile).toEqual({
      name: 'Rahul S. Patil',
      experience: '4',
      previousWork: 'Chakan MIDC, Pune',
      contact: '9876543210',
      address: 'Kothrud, Pune',
      resume: 'rahul-resume.pdf'
    });

    // Switch to Find Job tab, save and apply
    fireEvent.click(screen.getByRole('tab', { name: /Find Job/i }));
    const saveButtons = screen.getAllByRole('button', { name: /^Save$/i });
    fireEvent.click(saveButtons[0]);
    const saved = JSON.parse(window.localStorage.getItem('careersetu-saved-jobs'));
    expect(saved).toContain(101);

    const applyButtons = screen.getAllByRole('button', { name: /^Apply$/i });
    fireEvent.click(applyButtons[0]);
    expect(onApplyJob).toHaveBeenCalledWith(
      expect.objectContaining({ id: 102 }),
      expect.objectContaining({
        name: 'Rahul S. Patil',
        experience: '4',
        previousWork: 'Chakan MIDC, Pune',
        contact: '9876543210',
        address: 'Kothrud, Pune',
        resume: 'rahul-resume.pdf'
      })
    );
  });

  test('immediately updates badge, sidebar profile, and form when loggedInUser changes', () => {
    const { rerender } = render(
      <WorkerPanelSection
        loggedInUser={{ name: 'Rahul Patil', role: 'worker', emailOrMobile: '9876543210' }}
        jobs={SAMPLE_JOBS}
        jobApplications={SAMPLE_APPLICATIONS}
        onBackToWebsite={jest.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText('Previous Work'), {
      target: { value: 'Old Factory' }
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Profile/i }));

    rerender(
      <WorkerPanelSection
        loggedInUser={{ name: 'Priya Jadhav', role: 'worker', emailOrMobile: '9988776655' }}
        jobs={SAMPLE_JOBS}
        jobApplications={[]}
        onBackToWebsite={jest.fn()}
      />
    );

    expect(screen.getByLabelText('Name')).toHaveValue('Priya Jadhav');
    expect(screen.getByLabelText('Contact')).toHaveValue('9988776655');
    expect(screen.getByLabelText('Previous Work')).toHaveValue('');
    expect(screen.getAllByText('Priya Jadhav').length).toBeGreaterThanOrEqual(2);
  });

  test('derives a readable profile name and uses the available phone instead of repeating email', () => {
    window.localStorage.setItem(
      'careersetu-worker-profile:vikas@gmail.com',
      JSON.stringify({ name: 'vikas@gmail.com', contact: 'vikas@gmail.com' })
    );

    render(
      <WorkerPanelSection
        loggedInUser={{
          name: 'vikas@gmail.com',
          role: 'worker',
          emailOrMobile: 'vikas@gmail.com',
          phone: '9876543210'
        }}
        jobs={SAMPLE_JOBS}
      />
    );

    expect(screen.getByLabelText('Name')).toHaveValue('Vikas');
    expect(screen.getByLabelText('Contact')).toHaveValue('9876543210');
    expect(screen.getByText('vikas@gmail.com')).toBeInTheDocument();
  });
});

describe('EmployerPanelSection', () => {
  test('returns null unless loggedInUser.role === employer', () => {
    const { container: c1 } = render(<EmployerPanelSection loggedInUser={null} />);
    expect(c1.firstChild).toBeNull();

    const { container: c2 } = render(
      <EmployerPanelSection loggedInUser={{ name: 'Worker', role: 'worker' }} />
    );
    expect(c2.firstChild).toBeNull();
  });

  test('renders employer sidebar, topbar credits, Live category badge, and open Post Job drawer', () => {
    const onPostJob = jest.fn();
    const onUpdateStatus = jest.fn();

    render(
      <EmployerPanelSection
        loggedInUser={{
          name: 'Vikas',
          emailOrMobile: 'vikas@gmail.com',
          role: 'employer',
          company: 'Shiv Traders'
        }}
        jobs={[
          ...SAMPLE_JOBS,
          {
            ...SAMPLE_JOBS[0],
            id: 103,
            company: 'Shiv Traders',
            category: 'factory',
            employerKey: 'vikas@gmail.com'
          }
        ]}
        companies={SAMPLE_COMPANIES}
        jobApplications={SAMPLE_APPLICATIONS}
        onPostJob={onPostJob}
        onUpdateApplicationStatus={onUpdateStatus}
        onAddCompanyClick={jest.fn()}
        onBackToWebsite={jest.fn()}
      />
    );

    expect(screen.getByText('vikas@gmail.com')).toBeInTheDocument();
    expect(screen.getByText('Company')).toBeInTheDocument();
    expect(
      screen.getByLabelText('Active Plan: Starter Pack (₹100) • Remaining: 2 Jobs')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Job Seeker Applications/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /View All Plans/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Verified Companies/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Categories \(7\)/i })).toBeInTheDocument();
    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(screen.getAllByText('Live • Admin Synced').length).toBeGreaterThanOrEqual(1);

    // Update applicant status in Overview
    const statusSelect = screen.getByLabelText('Update status for Rahul Patil');
    fireEvent.change(statusSelect, { target: { value: 'Shortlisted' } });
    expect(onUpdateStatus).toHaveBeenCalledWith('app_1', 'Shortlisted');

    // Open the right-side Post Job drawer via + Add Job button without forcing a plan purchase
    fireEvent.click(screen.getByRole('button', { name: /Add Job/i }));

    // Right-side Post Job drawer is open with CNC Operator and Auto Salary
    const drawer = screen.getByRole('complementary', { name: 'Post Job Drawer' });
    expect(drawer).toBeInTheDocument();
    expect(screen.getByLabelText(/Job Title/i)).toHaveValue('CNC Operator');
    expect(screen.getByLabelText('Company Name *')).toHaveValue('Shiv Traders');
    expect(screen.getByLabelText('Location *')).toHaveValue('Pune, Maharashtra');
    expect(screen.getByLabelText('Salary (₹)')).toHaveValue('₹16,000 - ₹26,000 / mo');
    expect(screen.getByText('Auto Salary')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toHaveValue('factory');
    expect(screen.getByLabelText('Job Type')).toHaveValue('Full-Time');

    // Reset Auto Salary works
    fireEvent.change(screen.getByLabelText('Salary (₹)'), {
      target: { value: '₹18,000 - ₹25,000 / mo' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset Auto' }));
    expect(screen.getByLabelText('Salary (₹)')).toHaveValue('₹16,000 - ₹26,000 / mo');

    // Publish Job uses 1 credit
    fireEvent.click(screen.getByRole('button', { name: 'Publish Job (Uses 1 Credit)' }));
    expect(onPostJob).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'CNC Operator',
        company: 'Shiv Traders',
        location: 'Pune, Maharashtra',
        category: 'factory',
        salary: '₹16,000 - ₹26,000 / mo',
        type: 'Full-Time'
      })
    );
    expect(
      screen.getByLabelText('Active Plan: Starter Pack (₹100) • Remaining: 1 Job')
    ).toBeInTheDocument();
  });

  test('can open, close, and reopen the Post Job drawer from the + Add Job button', () => {
    render(
      <EmployerPanelSection
        loggedInUser={{ name: 'Vikas', emailOrMobile: 'vikas@gmail.com', role: 'employer', company: 'Shiv Traders' }}
        jobs={SAMPLE_JOBS}
        companies={SAMPLE_COMPANIES}
        onPostJob={jest.fn()}
      />
    );

    expect(screen.queryByRole('complementary', { name: 'Post Job Drawer' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Add Job/i }));
    expect(screen.getByRole('complementary', { name: 'Post Job Drawer' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close Post Job Drawer' }));
    expect(screen.queryByRole('complementary', { name: 'Post Job Drawer' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add Job/i }));
    expect(screen.getByRole('complementary', { name: 'Post Job Drawer' })).toBeInTheDocument();
  });

  test('toggles the responsive employer navigation from the portal header', () => {
    render(
      <EmployerPanelSection
        loggedInUser={{ name: 'HR Manager', role: 'employer', company: 'Shiv Traders' }}
        jobs={SAMPLE_JOBS}
        companies={SAMPLE_COMPANIES}
        onBackToWebsite={jest.fn()}
      />
    );

    const menuButton = screen.getByRole('button', { name: 'Open navigation menu' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(menuButton);
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    fireEvent.click(screen.getByRole('button', { name: /Live Jobs/i }));
    expect(screen.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.getByRole('heading', { name: 'Live Jobs (2)' })).toBeInTheDocument();
  });

  test('opens Choose a Hiring Plan from View All Plans anytime and when quota runs out', () => {
    render(
      <EmployerPanelSection
        loggedInUser={{ name: 'Vikas', emailOrMobile: 'vikas@gmail.com', role: 'employer', company: 'Shiv Traders' }}
        jobs={SAMPLE_JOBS}
        companies={SAMPLE_COMPANIES}
        initialJobsLeft={0}
        onPostJob={jest.fn()}
      />
    );

    expect(
      screen.getByLabelText('Active Plan: Starter Pack (₹100) • Remaining: 0 Jobs')
    ).toBeInTheDocument();

    // When quota is 0, + Add Job opens Choose a Hiring Plan modal
    fireEvent.click(screen.getByRole('button', { name: /Add Job/i }));
    expect(screen.getByRole('dialog', { name: 'Choose a Hiring Plan' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Single Job Trial/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Starter Pack/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Growth Pack/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Business Pack/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Unlimited Pack/i })).toBeInTheDocument();

    expect(screen.getByRole('radio', { name: /Online UPI \/ QR/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /PhonePe Online/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Cash \/ Counter/i })).toBeInTheDocument();

    // Select Growth Pack and PhonePe Online, then pay
    fireEvent.click(screen.getByRole('button', { name: /Growth Pack/i }));
    fireEvent.click(screen.getByRole('radio', { name: /PhonePe Online/i }));
    fireEvent.click(screen.getByRole('button', { name: /Pay & Open Job Form/i }));

    expect(
      screen.getByLabelText('Active Plan: Growth Pack (₹180) • Remaining: 6 Jobs')
    ).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Post Job Drawer' })).toBeInTheDocument();

    // View All Plans lets user inspect plans anytime even with active quota
    fireEvent.click(screen.getByRole('button', { name: /View All Plans/i }));
    expect(screen.getByRole('dialog', { name: 'Choose a Hiring Plan' })).toBeInTheDocument();
  });
});

describe('JobSeekerDashboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('displays applications submitted with workerName and workerContact', () => {
    render(
      <JobSeekerDashboard
        loggedInUser={{ name: 'Rahul Patil', role: 'worker', emailOrMobile: '9876543210' }}
        jobs={SAMPLE_JOBS}
        jobApplications={SAMPLE_APPLICATIONS}
        savedJobIds={[]}
        onLogout={jest.fn()}
        onBackToWebsite={jest.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /Applied Jobs \(1\)/i })).toBeInTheDocument();
    expect(screen.getByText('Delivery Partner')).toBeInTheDocument();
    expect(screen.getByText('SwiftMove Logistics')).toBeInTheDocument();
  });

  test('auto-saves Profile & Skills fields and resume upload with live indicator', () => {
    const onSaveProfile = jest.fn();
    render(
      <JobSeekerDashboard
        loggedInUser={{ name: 'Rahul Patil', role: 'worker', emailOrMobile: '9876543210' }}
        jobs={SAMPLE_JOBS}
        jobApplications={SAMPLE_APPLICATIONS}
        savedJobIds={[]}
        onSaveProfile={onSaveProfile}
        onLogout={jest.fn()}
        onBackToWebsite={jest.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Profile & Skills/i }));

    expect(screen.getByLabelText(/Profile Score:/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Rahul S Patil' }
    });
    fireEvent.change(screen.getByLabelText(/City \/ Address/i), {
      target: { value: 'Pune, Maharashtra' }
    });
    fireEvent.change(screen.getByLabelText(/Experience \(Years\)/i), {
      target: { value: '3' }
    });
    fireEvent.change(screen.getByLabelText(/Key Skills \/ Previous Work/i), {
      target: { value: 'React, JavaScript' }
    });

    const resumeFile = new File(['resume'], 'rahul-cv.pdf', { type: 'application/pdf' });
    fireEvent.change(screen.getByLabelText(/Resume Upload/i), {
      target: { files: [resumeFile] }
    });

    expect(screen.getByText(/Auto-saved/i)).toBeInTheDocument();
    expect(screen.getByText('Live Auto-saving enabled')).toBeInTheDocument();
    expect(screen.getByLabelText('Skill tags')).toBeInTheDocument();
    expect(screen.getByText(/Uploaded: rahul-cv\.pdf/i)).toBeInTheDocument();
    expect(onSaveProfile).toHaveBeenLastCalledWith(
      expect.objectContaining({
        name: 'Rahul S Patil',
        contact: '9876543210',
        address: 'Pune, Maharashtra',
        experience: '3',
        previousWork: 'React, JavaScript',
        resume: 'rahul-cv.pdf'
      })
    );

    const savedRaw = window.localStorage.getItem('careersetu-worker-profile:9876543210');
    expect(savedRaw).toBeTruthy();
    expect(JSON.parse(savedRaw)).toEqual(
      expect.objectContaining({
        name: 'Rahul S Patil',
        address: 'Pune, Maharashtra',
        experience: '3',
        previousWork: 'React, JavaScript',
        resume: 'rahul-cv.pdf'
      })
    );
  });
});

describe('JobPosterDashboard Post a New Job', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test('auto-calculates salary from Category and Category Salary Tier with manual override', () => {
    const onPostJob = jest.fn();
    render(
      <JobPosterDashboard
        loggedInUser={{ name: 'Anil', company: 'anil', role: 'employer', emailOrMobile: '9999999999' }}
        jobs={SAMPLE_JOBS}
        jobApplications={[]}
        openPostFormInitially
        onPostJob={onPostJob}
        onLogout={jest.fn()}
        onBackToWebsite={jest.fn()}
      />
    );

    expect(screen.getByText('PREMIUM')).toBeInTheDocument();
    expect(screen.getByText('Automatic Salary Calculator Active')).toBeInTheDocument();
    expect(screen.getByText('Auto-calculated')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Category$/i), {
      target: { value: 'it' }
    });
    fireEvent.change(screen.getByLabelText(/Category Salary Tier/i), {
      target: { value: 'Fresher' }
    });

    const salaryInput = screen.getByLabelText(/Monthly Salary \(Auto-filled\)/i);
    expect(salaryInput).toHaveValue('₹12,000 - ₹18,000 / mo');
    expect(screen.getByText(/Auto-updated for Fresher \(IT & Digital Support\)/i)).toBeInTheDocument();

    fireEvent.change(salaryInput, { target: { value: '₹20,000 / mo' } });
    expect(screen.getByText('Manual override')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Job Title/i), {
      target: { value: 'CNC Machine Operator' }
    });
    fireEvent.click(screen.getByRole('button', { name: /Publish Job/i }));

    expect(onPostJob).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'CNC Machine Operator',
        company: 'anil',
        category: 'it',
        salaryTier: 'Fresher',
        salary: '₹20,000 / mo'
      })
    );
  });
});
