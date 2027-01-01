import type { LocalizedText } from '../types';

export interface OfficialTeamSeed {
  id: string;
  name: LocalizedText;
  roleTitle: LocalizedText;
  bio: LocalizedText;
  photoUrl: string;
  order: number;
  isVisible: boolean;
}

export const OFFICIAL_LEADERSHIP_TEAM: OfficialTeamSeed[] = [
  {
    id: 'tm_kosrat_a_joqi',
    name: {
      ku: 'KOSRAT A. JOQI',
      ar: 'KOSRAT A. JOQI',
      en: 'KOSRAT A. JOQI',
    },
    roleTitle: {
      ku: 'سەرۆکێ ڕێکخراوێ',
      ar: 'رئيس المنظمة',
      en: 'President',
    },
    bio: { ku: '', ar: '', en: '' },
    photoUrl: '',
    order: 1,
    isVisible: true,
  },
  {
    id: 'tm_shaima_w_rasheed',
    name: {
      ku: 'SHAIMA W. RASHEED',
      ar: 'SHAIMA W. RASHEED',
      en: 'SHAIMA W. RASHEED',
    },
    roleTitle: {
      ku: 'جێگرا سەرۆکی',
      ar: 'نائبة الرئيس',
      en: 'Vice President',
    },
    bio: { ku: '', ar: '', en: '' },
    photoUrl: '',
    order: 2,
    isVisible: true,
  },
  {
    id: 'tm_zhiman_m_mahmood',
    name: {
      ku: 'ZHIMAN M. MAHMOOD',
      ar: 'ZHIMAN M. MAHMOOD',
      en: 'ZHIMAN M. MAHMOOD',
    },
    roleTitle: {
      ku: 'جێگرا سەرۆکی',
      ar: 'نائبة الرئيس',
      en: 'Vice President',
    },
    bio: { ku: '', ar: '', en: '' },
    photoUrl: '',
    order: 3,
    isVisible: true,
  },
];
