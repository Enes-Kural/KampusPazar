export type NoteStatus = 'pending' | 'approved' | 'rejected';
export type NoteType = 'el_yazisi' | 'ozet' | 'cikmis_analiz' | 'lab_proje';
export type UnitType = 'fakulte' | 'myo' | 'yuksekokul' | 'enstitu';

export type CampusUnit = {
  id: number;
  univ_id: number;
  name: string;
  unit_type: UnitType;
  campus_location: string | null;
  dept_count?: number;
};

export type NoteCard = {
  id: number;
  title: string;
  description?: string | null;
  note_type?: NoteType | string | null;
  term: string | null;
  page_count: number | null;
  price_credits: number;
  download_count: number;
  rating_sum: number;
  rating_count: number;
  created_at: string;
  status?: NoteStatus;
  reject_reason?: string | null;
  courses: { id?: number; code: string; name: string } | null;
  instructors: { id?: number; name: string } | null;
  departments?: { id: number; name: string } | null;
  units?: { id: number; name: string; unit_type: string } | null;
  is_bookmarked?: boolean;
};

export type ReviewItem = {
  user_id: number;
  score: number;
  comment: string | null;
  created_at: string;
  author_label: string;
};

export type NoteDetail = NoteCard & {
  preview_path: string | null;
  owner_id: number;
  status: NoteStatus;
  is_handwritten: number;
  owner_label: string;
  has_purchased: boolean;
  is_owner: boolean;
  reviews: ReviewItem[];
  my_rating: number | null;
};

export type UserProfile = {
  id: number;
  email: string;
  student_no: string | null;
  full_name: string | null;
  univ_id: number;
  univ_name: string;
  unit_id: number | null;
  unit_name: string | null;
  dept_id: number | null;
  dept_name: string | null;
  credits: number;
  is_verified: boolean;
  is_mod: boolean;
  unread_notifications: number;
};

export type CreditLedgerItem = {
  id: number;
  delta: number;
  reason: string;
  note_id: number | null;
  note_title?: string | null;
  created_at: string;
};

export type NotificationItem = {
  id: number;
  title: string;
  body: string;
  link: string | null;
  is_read: number;
  created_at: string;
};

export type SearchParams = {
  q?: string;
  unit?: string;
  dept?: string;
  course?: string;
  instructor?: string;
  term?: string;
  type?: string;
  sort?: 'new' | 'top' | 'rated' | 'cheap' | 'free';
  cursor?: string;
  limit?: number;
};

export const PAGE_SIZE = 20;
export const avg = (n: Pick<NoteCard, 'rating_sum' | 'rating_count'>) =>
  n.rating_count ? +(n.rating_sum / n.rating_count).toFixed(1) : 0;
