export const EDU_RE = /^[^@\s]+@([a-z0-9-]+\.)*[a-z0-9-]+\.edu\.tr$/i;

export const isEduTr = (email: string) => EDU_RE.test(email.trim().toLowerCase());

export function parseStudentEmail(rawEmail: string) {
  const email = rawEmail.trim().toLowerCase();
  const [localPart = '', domain = ''] = email.split('@');
  const isGumushane = domain === 'ogr.gumushane.edu.tr' || domain === 'gumushane.edu.tr';
  const digitsMatch = /^(\d{8,12})$/.exec(localPart);
  const studentNo = digitsMatch ? digitsMatch[1] : null;
  let entryYear: number | null = null;
  if (studentNo && studentNo.length >= 2) {
    const yy = Number(studentNo.slice(0, 2));
    if (yy >= 10 && yy <= 35) entryYear = 2000 + yy;
  }
  return { email, domain, isGumushane, studentNo, entryYear };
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
