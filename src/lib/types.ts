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
  course?: string | null;
  topics?: string[];
  lab?: string;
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
  grade?: number;
  in_practice?: boolean;
  course?: string | null;
  seed_key?: string | null;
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
  teacher_name: string;
  teacher_photo_url: string;
  teacher_credentials: string;
  esewa_id: string;
  khalti_id: string;
  bank_details: string;
  payment_qr_url: string;
  payment_note: string;
  motto?: string;
  booking_times?: string;
  teacher_qualifications?: string;
  teacher_experience?: string;
  teacher_institutions?: string;
  teaching_approach?: string;
  intro_video_url?: string;
  testimonials?: string;
}

export const UNITS = [
  'Modern Physics',
  'Wave & Optics',
  'Heat & Thermodynamics',
  'Electricity & Magnetism',
  'Mechanics',
] as const;

export const QUESTION_TYPES: QuestionType[] = ['MCQ', 'Short', 'Long', 'Numerical'];

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  grade: string;
  school: string;
  premium_until: string | null;
  created_at: string;
}

export interface Video {
  id: number;
  note_slug: string | null;
  grade: number;
  title: string;
  description: string;
  duration_label: string;
  is_free: boolean;
  sort_order: number;
  youtube_url: string | null;
  locked?: boolean;
  status?: Status;
  course?: string | null;
}

export interface MockTest {
  id: number;
  slug: string;
  title: string;
  description: string;
  grade: number;
  duration_minutes: number;
  negative_mark: number;
  is_free: boolean;
  sort_order: number;
  question_count: number;
  status?: Status;
  course?: string | null;
  sections?: MockSection[];
}

export interface MockSection { name: string; sub?: string; pick?: number }

export interface LiveClass {
  id: number;
  day: number;
  start_time: string;
  minutes: number;
  course: string;
  topic: string;
  status?: Status;
}

export type SolvedStep = [heading: string, explanation: string, latex: string];

export interface Solved {
  id: number;
  course: string;
  year: string;
  label: string;
  marks: number;
  question: string;
  steps: SolvedStep[];
  answer: string;
  image_url: string;
  youtube_url: string;
  note_slug: string | null;
  status: Status;
  sort_order: number;
}

export type PlanKind = 'one_to_one' | 'online_class' | 'premium';

export interface Plan {
  id: number;
  kind: PlanKind;
  title: string;
  description: string;
  price_npr: number;
  price_label: string;
  features: string[];
  premium_days: number;
  highlight: boolean;
  status: Status;
  sort_order: number;
}

export type BookingStatus = 'pending_payment' | 'payment_submitted' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: number;
  user_id: string;
  plan_id: number | null;
  plan_title: string;
  amount: number;
  preferred_date: string | null;
  preferred_time: string;
  topic: string;
  message: string;
  payment_method: string;
  payment_ref: string;
  payment_screenshot: string;
  status: BookingStatus;
  meeting_link: string;
  scheduled_at: string | null;
  admin_note: string;
  created_at: string;
}

export const PLAN_KIND_LABEL: Record<PlanKind, string> = {
  one_to_one: 'One-to-one session',
  online_class: 'Online class',
  premium: 'Premium access',
};

export const BOOKING_STATUS: Record<BookingStatus, { label: string; tone: 'amber' | 'blue' | 'green' | 'slate' | 'red' }> = {
  pending_payment: { label: 'Waiting for payment', tone: 'amber' },
  payment_submitted: { label: 'Payment being checked', tone: 'blue' },
  confirmed: { label: 'Confirmed', tone: 'green' },
  completed: { label: 'Completed', tone: 'slate' },
  cancelled: { label: 'Cancelled', tone: 'red' },
};
