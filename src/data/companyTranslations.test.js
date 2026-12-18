import React from 'react';
import { render, screen } from '@testing-library/react';
import { LANGUAGES } from '../translations';
import { VERIFIED_COMPANIES } from './verifiedCompanies';
import { translateCompany } from './companyTranslations';
import CompanySearchSection from '../components/CompanySearchSection';

describe('companyTranslations (All 12 Languages)', () => {
  const nonEnglishLangs = LANGUAGES.map((l) => l.code).filter((code) => code !== 'en');
  const fields = ['name', 'industry', 'category', 'companyType', 'city', 'address', 'description'];

  test('translates 100% of all 28 verified company cards into every non-English navbar language with zero English letters', () => {
    nonEnglishLangs.forEach((lang) => {
      VERIFIED_COMPANIES.forEach((company) => {
        const translated = translateCompany(company, lang);
        fields.forEach((field) => {
          expect(translated[field]).toBeTruthy();
          expect(translated[field]).not.toMatch(/[A-Za-z]/);
        });
      });
    });
  });

  test('dynamically switches company card fields across hi -> mr -> en -> gu -> ur -> en without stale text', () => {
    const sample = VERIFIED_COMPANIES.slice(0, 2);
    const props = {
      companies: sample,
      searchQuery: '',
      setSearchQuery: jest.fn(),
      cityQuery: '',
      setCityQuery: jest.fn(),
      onAddCompany: jest.fn(),
      onClearAll: jest.fn(),
      t: {}
    };

    const { rerender } = render(<CompanySearchSection {...props} lang="hi" />);
    expect(screen.getByRole('heading', { name: 'इन्फोसिस लिमिटेड' })).toBeInTheDocument();
    expect(document.querySelector('.company-industry-pill')).toHaveTextContent('सूचना प्रौद्योगिकी');

    rerender(<CompanySearchSection {...props} lang="mr" />);
    expect(screen.getByRole('heading', { name: 'इन्फोसिस लिमिटेड' })).toBeInTheDocument();
    expect(document.querySelector('.company-industry-pill')).toHaveTextContent('माहिती तंत्रज्ञान');
    expect(screen.queryByText('सूचना प्रौद्योगिकी')).not.toBeInTheDocument();

    rerender(<CompanySearchSection {...props} lang="en" />);
    expect(screen.getByRole('heading', { name: 'Infosys Limited' })).toBeInTheDocument();
    expect(document.querySelector('.company-industry-pill')).toHaveTextContent('Information Technology');
    expect(screen.queryByText('माहिती तंत्रज्ञान')).not.toBeInTheDocument();

    rerender(<CompanySearchSection {...props} lang="gu" />);
    expect(screen.getByRole('heading', { name: 'ઇન્ફોસિસ લિમિટેડ' })).toBeInTheDocument();
    expect(document.querySelector('.company-industry-pill')).toHaveTextContent('માહિતી ટેકનોલોજી');
    expect(screen.queryByText('Infosys Limited')).not.toBeInTheDocument();

    rerender(<CompanySearchSection {...props} lang="ur" />);
    expect(screen.getByRole('heading', { name: 'انفوسس لمیٹڈ' })).toBeInTheDocument();
    expect(document.querySelector('.company-industry-pill')).toHaveTextContent('انفارمیشن ٹیکنالوجی');
    expect(screen.queryByText('ઇન્ફોસિસ લિમિટેડ')).not.toBeInTheDocument();

    rerender(<CompanySearchSection {...props} lang="en" />);
    expect(screen.getByRole('heading', { name: 'Infosys Limited' })).toBeInTheDocument();
  });
});
