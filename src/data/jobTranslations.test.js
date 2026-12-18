import { LANGUAGES } from '../translations';
import {
  translateJob,
  translateJobTitle,
  translateJobCompany,
  translateJobLocation,
  translateJobType,
  translateJobSalary,
  translateJobPosted
} from './jobTranslations';

describe('jobTranslations', () => {
  const sampleJob = {
    id: 101,
    title: 'Logistics & Fleet Coordinator',
    company: 'Deccan Express Supply Chain',
    location: 'Pune, Maharashtra',
    salary: '₹25,000 - ₹32,000 / mo',
    type: 'Full-Time',
    category: 'transport',
    posted: '4 hours ago',
    verified: true
  };

  test('returns original job when lang is en', () => {
    expect(translateJob(sampleJob, 'en')).toEqual(sampleJob);
  });

  test('translates title, company, location, type, salary suffix, and posted time for every supported language', () => {
    const nonEnglishLangs = LANGUAGES.map((l) => l.code).filter((code) => code !== 'en');

    nonEnglishLangs.forEach((lang) => {
      const translated = translateJob(sampleJob, lang);

      expect(translated.id).toBe(sampleJob.id);
      expect(translated.category).toBe(sampleJob.category);
      expect(translated.verified).toBe(sampleJob.verified);

      expect(translated.title).toBeTruthy();
      expect(translated.title).not.toBe(sampleJob.title);

      expect(translated.company).toBeTruthy();
      expect(translated.company).not.toBe(sampleJob.company);

      expect(translated.location).toBeTruthy();
      expect(translated.location).not.toBe(sampleJob.location);

      expect(translated.type).toBeTruthy();
      expect(translated.type).not.toBe(sampleJob.type);

      expect(translated.salary).toContain('₹25,000 - ₹32,000');
      expect(translated.salary).not.toBe(sampleJob.salary);

      expect(translated.posted).toContain('4');
      expect(translated.posted).not.toBe(sampleJob.posted);
    });
  });

  test('handles singular/plural posted times and exact labels', () => {
    expect(translateJobPosted('Just now', 'mr')).toBe('आत्ताच');
    expect(translateJobPosted('Just now', 'hi')).toBe('अभी');
    expect(translateJobPosted('1 day ago', 'mr')).toBe('1 दिवसापूर्वी');
    expect(translateJobPosted('3 days ago', 'mr')).toBe('3 दिवसांपूर्वी');
    expect(translateJobPosted('1 hour ago', 'ur')).toBe('1 گھنٹہ پہلے');
    expect(translateJobPosted('2 hours ago', 'ur')).toBe('2 گھنٹے پہلے');
  });

  test('preserves salary amount while translating suffix variants', () => {
    expect(translateJobSalary('₹18,000 - ₹25,000 / mo', 'hi')).toBe('₹18,000 - ₹25,000 / माह');
    expect(translateJobSalary('₹3,00,000 / yr', 'mr')).toBe('₹3,00,000 / वर्ष');
    expect(translateJobSalary('₹800 / day', 'gu')).toBe('₹800 / દિવસ');
    expect(translateJobSalary('₹250 / hr', 'ta')).toBe('₹250 / மணி');
  });

  test('translates multi-part locations cleanly', () => {
    expect(translateJobLocation('Chakan MIDC, Pune', 'mr')).toBe('चाकण एमआयडीसी, पुणे');
    expect(translateJobLocation('Sangli MIDC, Maharashtra', 'hi')).toBe('सांगली एमआईडीसी, महाराष्ट्र');
  });

  test('translates job types and falls back gracefully for unknown values', () => {
    expect(translateJobType('Rotational Shift', 'kn')).toBe('ಪರ್ಯಾಯ ಪಾಳಿ');
    expect(translateJobTitle('Custom Unlisted Role', 'mr')).toBe('Custom Unlisted Role');
    expect(translateJobCompany('Custom Local Shop', 'hi')).toBe('Custom Local Shop');
  });
});
