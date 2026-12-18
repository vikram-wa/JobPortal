import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import JobCard from './JobCard';

const sampleJob = {
  id: 102,
  title: 'Junior React & Web Developer',
  company: 'Persistent Systems Limited',
  location: 'Senapati Bapat Rd, Pune',
  salary: '₹30,000 - ₹40,000 / mo',
  type: 'Hybrid',
  category: 'it',
  posted: '4 hours ago',
  verified: true
};

describe('JobCard', () => {
  test('renders modern SaaS layout with Job Highlights, badges, company info, and footer CTA', () => {
    const onApply = jest.fn();
    const onToggleSave = jest.fn();

    const { container } = render(
      <JobCard
        job={sampleJob}
        isApplied={false}
        isSaved={false}
        onApply={onApply}
        onToggleSave={onToggleSave}
      />
    );

    // Top badges & posted time
    expect(screen.getByText('HYBRID')).toBeInTheDocument();
    expect(screen.getByText('FRESHER ELIGIBLE')).toBeInTheDocument();
    expect(screen.getByText('0 - 2 YRS EXP')).toBeInTheDocument();
    expect(screen.getByText('4 hours ago')).toBeInTheDocument();

    // Title & Verified Company
    expect(screen.getByRole('heading', { name: 'Junior React & Web Developer' })).toBeInTheDocument();
    expect(screen.getByText('Persistent Systems Limited')).toBeInTheDocument();
    expect(screen.getByText('Verified')).toBeInTheDocument();
    expect(
      screen.getByText('IT Services • 10,000+ Emp • Pune, IN')
    ).toBeInTheDocument();

    // Job Highlights section
    expect(screen.getByText('Job Highlights')).toBeInTheDocument();
    expect(screen.getByText('Skills Required')).toBeInTheDocument();
    ['React.js', 'JavaScript', 'Tailwind CSS', 'PHP'].forEach((skill) =>
      expect(screen.getByText(skill)).toBeInTheDocument()
    );
    expect(screen.getByText('₹10,000/yr bonus')).toBeInTheDocument();
    expect(screen.getByText('English, Hindi, Marathi')).toBeInTheDocument();
    expect(screen.getByText('10:00 AM - 6:30 PM')).toBeInTheDocument();
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();

    // Location, Salary & 3 clean tags
    expect(screen.getByText('Senapati Bapat Rd, Pune')).toBeInTheDocument();
    expect(screen.getByText('₹30,000 - ₹40,000 / mo')).toBeInTheDocument();
    expect(screen.getByText('Est. Market Range')).toBeInTheDocument();
    expect(container.querySelectorAll('.job-clean-tag')).toHaveLength(3);

    // Footer & interactions
    expect(screen.getByText('Actively hiring • 142 applicants')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Apply Now' }));
    expect(onApply).toHaveBeenCalledWith(sampleJob);

    fireEvent.click(screen.getByRole('button', { name: 'Bookmark job' }));
    expect(onToggleSave).toHaveBeenCalledWith(sampleJob.id);
  });
});
