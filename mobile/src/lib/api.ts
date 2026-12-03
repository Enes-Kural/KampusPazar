import { getToken } from './storage';
import { Platform } from 'react-native';
import type {
  CampusUnit,
  CourseItem,
  CreditLedgerItem,
  DepartmentItem,
  InstructorItem,
  NoteCard,
  NoteDetail,
  UserProfile,
} from '../types';

const defaultApiBase = Platform.OS === 'web'
  ? 'http://localhost:3100'
  : Platform.OS === 'ios'
    ? 'http://127.0.0.1:3100'
    : 'http://10.0.2.2:3100';

export const API_BASE =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || defaultApiBase;

export class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string> | undefined),
  };

  if (!(init.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data.error || 'İstek başarısız.', data.code);
  }
  return data as T;
}

export const absUrl = (relOrAbs: string) =>
  relOrAbs.startsWith('http') ? relOrAbs : `${API_BASE}${relOrAbs}`;

export const api = {
  me: () => request<{ user: UserProfile | null }>('/api/auth'),

  requestOtp: (email: string, privacyNoticeAccepted: boolean) =>
    request<{
      ok: boolean;
      univName: string;
      studentNo: string | null;
      entryYear: number | null;
      devCode?: string;
    }>('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'otp', email, privacyNoticeAccepted }),
    }),

  verifyOtp: (email: string, code: string, privacyNoticeAccepted: boolean) =>
    request<{ ok: boolean; token: string; user: UserProfile }>('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'verify', email, code, privacyNoticeAccepted }),
    }),

  logout: () =>
    request<{ ok: boolean }>('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'logout' }),
    }),

  units: () => request<{ items: CampusUnit[] }>('/api/catalog?kind=unit&all=1'),

  departments: (unitId?: number | null) =>
    request<{ items: DepartmentItem[] }>(
      `/api/catalog?kind=dept&all=1${unitId ? `&unit=${unitId}` : ''}`,
    ),

  courses: (deptId?: number | null, unitId?: number | null) => {
    const p = new URLSearchParams({ kind: 'course', all: '1' });
    if (deptId) p.set('dept', String(deptId));
    if (unitId) p.set('unit', String(unitId));
    return request<{ items: CourseItem[] }>(`/api/catalog?${p}`);
  },

  instructors: () => request<{ items: InstructorItem[] }>('/api/catalog?kind=instructor&all=1'),

  searchNotes: (params: {
    q?: string;
    unit?: number | null;
    dept?: number | null;
    sort?: string;
    cursor?: string | null;
  }) => {
    const p = new URLSearchParams();
    if (params.q?.trim()) p.set('q', params.q.trim());
    if (params.unit) p.set('unit', String(params.unit));
    if (params.dept) p.set('dept', String(params.dept));
    if (params.sort) p.set('sort', params.sort);
    if (params.cursor) p.set('cursor', params.cursor);
    return request<{ items: NoteCard[]; next: string | null }>(`/api/notes/search?${p}`);
  },

  getNote: (id: number) =>
    request<{ note: NoteDetail; previewUrl: string | null }>(`/api/notes/${id}`),

  purchaseNote: (id: number) =>
    request<{ url: string; credits: number; charged: number }>(`/api/notes/${id}/indir`, {
      method: 'POST',
    }),

  rateNote: (id: number, score: number, comment?: string) =>
    request<{ ok: boolean }>(`/api/notes/${id}/puanla`, {
      method: 'POST',
      body: JSON.stringify({ score, comment }),
    }),

  toggleBookmark: (id: number) =>
    request<{ ok: boolean; bookmarked: boolean }>(`/api/notes/${id}/bookmark`, {
      method: 'POST',
    }),

  reportNote: (id: number, reason: string, detail?: string) =>
    request<{ ok: boolean }>(`/api/notes/${id}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason, detail }),
    }),

  profile: () =>
    request<{
      user: UserProfile;
      myNotes: NoteCard[];
      purchases: NoteCard[];
      bookmarks: NoteCard[];
      ledger: CreditLedgerItem[];
    }>('/api/profile'),

  updateProfile: (payload: { full_name?: string; unit_id?: number | null; dept_id?: number | null }) =>
    request<{ ok: boolean; user: UserProfile }>('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  uploadNote: (fd: FormData) =>
    request<{ id: number; status: string; pageCount: number }>('/api/notes/upload', {
      method: 'POST',
      body: fd,
    }),
};
