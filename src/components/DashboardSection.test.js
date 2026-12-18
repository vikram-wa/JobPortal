import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import DashboardSection from './DashboardSection';

const SAMPLE_JOBS = Array.from({ length: 90 }, (_, index) => ({
  id: index + 1,
  title: index === 0 ? 'Target Job' : `Job ${index + 1}`,
  company: index === 0 ? 'Target Company' : `Company ${index + 1}`,
  location: index === 0 ? 'Pune, Maharashtra' : 'Mumbai, Maharashtra',
  category: 'transport',
  salary: '₹20,000 / mo',
  type: 'Full-Time',
  posted: 'Today',
  verified: true
}));

const SAMPLE_COMPANIES = Array.from({ length: 29 }, (_, index) => ({
  id: `company-${index + 1}`,
  name: index === 0 ? 'Target Company' : `Company ${index + 1}`,
  city: index === 0 ? 'Pune' : 'Mumbai',
  category: 'Transport & Logistics',
  industry: 'Logistics',
  companyType: 'Private Limited',
  verified: true
}));

const SAMPLE_APPLICATIONS = [
  {
    id: 'application-1',
    workerName: 'Vikas',
    workerContact: '9876543210',
    jobTitle: 'Target Job',
    company: 'Target Company',
    location: 'Pune, Maharashtra',
    appliedAt: 'Today',
    status: 'Applied'
  }
];

describe('DashboardSection overview', () => {
  test('shows all stat labels, matching city chips, and counts reflecting search and city filters', () => {
    render(
      <DashboardSection
        isDashboardUnlocked
        loggedInUser={{ name: 'Admin', role: 'admin' }}
        jobs={SAMPLE_JOBS}
        companies={SAMPLE_COMPANIES}
        jobApplications={SAMPLE_APPLICATIONS}
        onBackToWebsite={jest.fn()}
      />
    );

    const statCards = Array.from(
      document.querySelectorAll('.cs-admin-main .cs-dash-summary-grid > .cs-dash-card')
    );
    expect(statCards).toHaveLength(4);
    expect(statCards[0]).toHaveTextContent(/Job Seeker Applications\s*1/);
    expect(statCards[1]).toHaveTextContent(/Total Live Jobs\s*90/);
    expect(statCards[2]).toHaveTextContent(/Verified Companies\s*29/);
    expect(statCards[3]).toHaveTextContent(
      'Active CitiesPune, Mumbai, Sangli +3'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Pune' }));
    const summary = document.querySelector(
      '.cs-dash-filter-row > .cs-dash-panel:nth-child(2) .cs-dash-filter-meta'
    );
    expect(summary.textContent.replace(/\s+/g, ' ')).toContain(
      'Showing 1 applications, 1 live jobs & 1 verified companies in Pune'
    );

    fireEvent.change(screen.getByLabelText('Search dashboard'), {
      target: { value: 'Target' }
    });
    expect(summary.textContent.replace(/\s+/g, ' ')).toContain('matching "Target".');
  });

  test('renders Worker and Employer key-term summary tabs and tables', () => {
    render(
      <DashboardSection
        isDashboardUnlocked
        loggedInUser={{ name: 'Admin', role: 'admin' }}
        jobs={SAMPLE_JOBS.slice(0, 2)}
        companies={SAMPLE_COMPANIES.slice(0, 2)}
        jobApplications={SAMPLE_APPLICATIONS}
        savedJobsCount={3}
        workerSummaries={[
          {
            id: '9876543210',
            name: 'Vikas',
            contact: '9876543210',
            city: 'Pune',
            experience: '3 Years',
            hasResume: true,
            applicationsCount: 1,
            latestStatus: 'Shortlisted'
          }
        ]}
        employerSummaries={[
          {
            id: 'target company',
            company: 'Target Company',
            city: 'Pune',
            planName: 'Growth Pack',
            planPrice: 180,
            jobsLeft: 5,
            paymentMethod: 'UPI',
            jobsPostedCount: 1,
            applicantsCount: 1,
            hiredCount: 1
          }
        ]}
        onBackToWebsite={jest.fn()}
      />
    );

    expect(screen.getByText(/Job Seeker & Company Key Terms/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Job Seekers \(1\)/i }));
    expect(screen.getByText('3 Years')).toBeInTheDocument();
    expect(screen.getByText('Shortlisted')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Companies \(1\)/i }));
    expect(screen.getByText(/Growth Pack/)).toBeInTheDocument();
    expect(screen.getByText('UPI')).toBeInTheDocument();
  });

  test('opens Add Company modal directly on Admin Dashboard with blurred backdrop and submits company', async () => {
    const onAddCompany = jest.fn().mockResolvedValue({ id: 'new-1', name: 'Sahyadri Motors', city: 'Pune' });
    const onBackToWebsite = jest.fn();

    render(
      <DashboardSection
        isDashboardUnlocked
        loggedInUser={{ name: 'Admin', role: 'admin' }}
        jobs={SAMPLE_JOBS.slice(0, 2)}
        companies={SAMPLE_COMPANIES.slice(0, 2)}
        jobApplications={SAMPLE_APPLICATIONS}
        onAddCompany={onAddCompany}
        onBackToWebsite={onBackToWebsite}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /\+ Add Company/i }));

    const dialog = screen.getByRole('dialog', { name: /Add Verified Company/i });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveClass('company-modal-backdrop');
    expect(onBackToWebsite).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Company Name/i), { target: { value: 'Sahyadri Motors' } });
    fireEvent.change(screen.getByLabelText(/^City \*/i), { target: { value: 'Pune' } });
    fireEvent.change(screen.getByLabelText(/Full Address/i), { target: { value: 'MIDC Chakan, Pune' } });
    fireEvent.change(screen.getByLabelText(/Company Description/i), { target: { value: 'Automotive manufacturing plant.' } });

    fireEvent.click(screen.getByRole('button', { name: /Save Verified Company/i }));

    await waitFor(() => {
      expect(onAddCompany).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Sahyadri Motors',
          city: 'Pune',
          address: 'MIDC Chakan, Pune',
          description: 'Automotive manufacturing plant.'
        })
      );
    });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  test('marks Seeker and Poster notifications as seen and shows empty state', () => {
    window.localStorage.clear();
    const jobsWithNewPost = [
      {
        id: 'job-new-1',
        title: 'IT Helpdesk Associate',
        company: 'Infosys Limited',
        location: 'Pune, Maharashtra',
        category: 'it',
        salary: '₹28,000 - ₹36,000 / mo',
        type: 'Full-Time',
        posted: 'Just now',
        verified: false
      },
      ...SAMPLE_JOBS.slice(0, 2)
    ];

    render(
      <DashboardSection
        isDashboardUnlocked
        loggedInUser={{ name: 'Admin', role: 'admin' }}
        jobs={jobsWithNewPost}
        companies={SAMPLE_COMPANIES.slice(0, 2)}
        jobApplications={SAMPLE_APPLICATIONS}
        onBackToWebsite={jest.fn()}
      />
    );

    const seekerBell = screen.getByRole('button', { name: /Seeker notifications/i });
    expect(seekerBell).toHaveTextContent('1');
    fireEvent.click(seekerBell);

    expect(seekerBell).toHaveTextContent('0');
    expect(screen.getByText('Vikas — Target Job')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Vikas — Target Job'));
    expect(
      screen.getByRole('heading', { name: /Job Seeker Applications \(1\)/i })
    ).toBeInTheDocument();

    fireEvent.click(seekerBell);
    expect(screen.getByText('No new job applications')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /View Application History/i })).toBeInTheDocument();

    const posterBell = screen.getByRole('button', { name: /Poster notifications/i });
    expect(posterBell).toHaveTextContent('1');
    fireEvent.click(posterBell);

    expect(posterBell).toHaveTextContent('0');
    expect(screen.getByText('Infosys Limited — IT Helpdesk Associate')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mark as seen/i }));

    expect(screen.getByText('No new job posts')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /View Job Post History/i })).toBeInTheDocument();
  });
});
