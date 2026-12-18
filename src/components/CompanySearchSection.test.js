import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import CompanySearchSection from './CompanySearchSection';

const SAMPLE_COMPANIES = [
  {
    id: 'alpha',
    name: 'Alpha Manufacturing',
    city: 'Pune',
    address: 'Hinjewadi, Pune',
    industry: 'Automotive & Manufacturing',
    category: 'Manufacturing Companies',
    companyType: 'Private Limited',
    description: 'Manufacturing company in Pune.',
    verified: true
  },
  {
    id: 'beta',
    name: 'Beta Engineering',
    city: 'Pune',
    address: 'Pune',
    industry: 'Industrial & Engineering',
    category: 'Manufacturing Companies',
    companyType: 'Private Limited',
    description: 'Engineering company in Pune.',
    verified: true
  },
  {
    id: 'gamma',
    name: 'Gamma Manufacturing',
    city: 'Nashik',
    address: 'Nashik',
    industry: 'Automotive & Manufacturing',
    category: 'Manufacturing Companies',
    companyType: 'Private Limited',
    description: 'Manufacturing company in Nashik.',
    verified: true
  }
];

function DirectoryHarness() {
  const [searchQuery, setSearchQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');

  return (
    <CompanySearchSection
      companies={SAMPLE_COMPANIES}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      cityQuery={cityQuery}
      setCityQuery={setCityQuery}
      onAddCompany={jest.fn()}
      onClearAll={() => {
        setSearchQuery('');
        setCityQuery('');
      }}
      t={{}}
    />
  );
}

describe('CompanySearchSection filters', () => {
  test('uses one city input and combines city, industry, type, and category filters', () => {
    render(<DirectoryHarness />);

    expect(document.querySelectorAll('.company-select')).toHaveLength(3);
    expect(document.querySelector('.company-chip')).toBeNull();
    expect(screen.getByText(/Filters work together/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Filter by city'), {
      target: { value: 'Pune' }
    });
    fireEvent.change(screen.getByLabelText('Industry'), {
      target: { value: 'Automotive & Manufacturing' }
    });
    fireEvent.change(screen.getByLabelText('Company Type'), {
      target: { value: 'Private Limited' }
    });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: 'Manufacturing Companies' }
    });

    expect(screen.getByRole('heading', { name: 'Alpha Manufacturing' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Beta Engineering' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Gamma Manufacturing' })).not.toBeInTheDocument();
  });
});
