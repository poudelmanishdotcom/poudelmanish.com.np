export type Status = 'draft' | 'published';

export interface Formula { name: string; latex: string; explanation?: string }

export interface Note {
  id?: number;
  slug: string;
  title: string;
  nepali_title?: string | null;
  grade: number;
  unit: string;
  summary: string;
  body: string;
  formulas: Formula[];
  pdf_url?: string | null;
  status: Status;
  sort_order: number;
  updated_at?: string;
}

export type QuestionType = 'MCQ' | 'Short' | 'Long' | 'Numerical';

export interface Question {
  id: number;
  note_slug: string | null;
  type: QuestionType;
  marks: number;
  title: string;
  question: string;
  options: string[];
  correct_index: number | null;
  solution: string;
  status: Status;
  sort_order: number;
}

export interface Post {
  id?: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_url?: string | null;
  status: Status;
  published_at?: string | null;
  updated_at?: string;
}

export interface Resource {
  id: number;
  title: string;
  description: string;
  file_url: string;
  grade: number | null;
  unit: string;
  status: Status;
  created_at: string;
}

export interface Message {
  id: number;
  name: string;
  grade: string;
  unit: string;
  school: string;
  contact: string;
  question: string;
  is_read: boolean;
  created_at: string;
}

export interface SiteSettings {
  site_name: string;
  tagline: string;
  hero_title: string;
  hero_subtitle: string;
  about_title: string;
  about_body: string;
  phone: string;
  whatsapp: string;
  email: string;
  location: string;
  facebook: string;
  youtube: string;
  announcement: string;
}

export const UNITS = [
  'Modern Physics',
  'Wave & Optics',
  'Heat & Thermodynamics',
  'Electricity & Magnetism',
  'Mechanics',
] as const;

export const QUESTION_TYPES: QuestionType[] = ['MCQ', 'Short', 'Long', 'Numerical'];
