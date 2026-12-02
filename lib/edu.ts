export const EDU_RE = /^[^@\s]+@([a-z0-9-]+\.)*[a-z0-9-]+\.edu\.tr$/i;
export const GUMUSHANE_DOMAINS = ['ogr.gumushane.edu.tr', 'gumushane.edu.tr'] as const;

export const isEduTr = (email: string) => EDU_RE.test(email.trim().toLowerCase());
export const domainOf = (email: string) => email.trim().toLowerCase().split('@')[1] ?? '';
export const localPartOf = (email: string) => email.trim().toLowerCase().split('@')[0] ?? '';

export type ParsedEmailInfo = {
  email: string;
  domain: string;
  localPart: string;
  isGumushane: boolean;
  isStudent: boolean;
  studentNo: string | null;
  entryYear: number | null;
};

export function parseStudentEmail(rawEmail: string): ParsedEmailInfo {
  const email = rawEmail.trim().toLowerCase();
  const domain = domainOf(email);
  const localPart = localPartOf(email);
  const isGumushane = domain === 'ogr.gumushane.edu.tr' || domain === 'gumushane.edu.tr';
  const isStudentDomain = domain === 'ogr.gumushane.edu.tr' || domain.startsWith('ogr.');
  const digitsMatch = /^(\d{8,12})$/.exec(localPart);
  const studentNo = digitsMatch ? digitsMatch[1] : null;

  let entryYear: number | null = null;
  if (studentNo && studentNo.length >= 2) {
    const yy = Number(studentNo.slice(0, 2));
    if (yy >= 10 && yy <= 35) entryYear = 2000 + yy;
  }

  return {
    email,
    domain,
    localPart,
    isGumushane,
    isStudent: isStudentDomain || studentNo !== null,
    studentNo,
    entryYear,
  };
}

export const NOTE_TYPES = [
  { value: 'el_yazisi', label: 'El Yazısı Ders Notu' },
  { value: 'ozet', label: 'Vize / Final Özeti' },
  { value: 'cikmis_analiz', label: 'Çıkmış Soru Çözümü' },
  { value: 'lab_proje', label: 'Lab / Uygulama / Proje' },
] as const;

export const NOTE_TYPE_LABEL: Record<string, string> = Object.fromEntries(
  NOTE_TYPES.map((t) => [t.value, t.label]),
);

export const UNIT_TYPE_LABEL: Record<string, string> = {
  fakulte: 'Fakülte',
  myo: 'Meslek Yüksekokulu',
  yuksekokul: 'Yüksekokul',
  enstitu: 'Enstitü',
};

export const REPORT_REASONS = [
  { value: 'telif', label: 'Telif Hakkı İhlali (Kitap / Slayt / Soru Bankası)' },
  { value: 'kalitesiz', label: 'Okunaksız / Eksik İçerik' },
  { value: 'alakasiz', label: 'Yanlış Ders veya Alakasız Not' },
  { value: 'spam', label: 'Spam / Yanıltıcı Başlık' },
] as const;

export const COPYRIGHT_NOTICE =
  'Yalnızca kendi el yazısı veya özgün öğrenci ders notunu yükle. Kitap PDF, hoca slaytı ve telifli soru bankaları yasaktır; tespitinde not silinir, kazanılan/harcanan kredi iade edilmez.';
