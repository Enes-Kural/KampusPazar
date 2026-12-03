'use client';
import { useMemo, useState } from 'react';
import { isEduTr, parseStudentEmail } from '@/lib/edu';
import { PRIVACY_NOTICE_VERSION } from '@/lib/privacy';
import Link from 'next/link';

export default function Giris() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const parsed = useMemo(() => parseStudentEmail(email), [email]);

  async function post(body: object) {
    setBusy(true);
    setErr(false);
    const r = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const d = await r.json();
    setBusy(false);
    return { ok: r.ok, d };
  }

  async function kodIste(e: React.FormEvent) {
    e.preventDefault();
    if (!privacyAccepted) {
      setErr(true);
      return setMsg('Devam etmek için KVKK aydınlatma metnini okuyup onaylamalısın.');
    }
    if (!isEduTr(email)) {
      setErr(true);
      return setMsg('Yalnızca .edu.tr uzantılı üniversite e-postası kabul edilir.');
    }
    const { ok, d } = await post({ action: 'otp', email, privacyNoticeAccepted: privacyAccepted });
    if (!ok) {
      setErr(true);
      return setMsg(d.error);
    }
    setStep('code');
    setMsg(
      d.devCode
        ? `Geliştirme doğrulama kodu: ${d.devCode}`
        : `${d.univName} e-postana 6 haneli kod gönderildi.`,
    );
  }

  async function dogrula(e: React.FormEvent) {
    e.preventDefault();
    const { ok, d } = await post({ action: 'verify', email, code, privacyNoticeAccepted: privacyAccepted });
    if (!ok) {
      setErr(true);
      return setMsg(d.error);
    }
    window.dispatchEvent(new Event('kp-auth-change'));
    location.href = '/ara';
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
          Gümüşhane Üniversitesi Kampüs Ağı
        </div>
        <h1 className="mt-3 text-xl font-bold text-slate-900">Öğrenci Girişi</h1>
        <p className="mt-1 text-xs text-slate-500">
          Öğrenci numaranla tek kullanımlık doğrulama kodu al (ör.{' '}
          <code className="rounded bg-slate-100 px-1 text-slate-700">ornek@ogr.gumushane.edu.tr</code>).
        </p>

        {step === 'email' ? (
          <form onSubmit={kodIste} className="mt-5 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Üniversite E-postası</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@ogr.gumushane.edu.tr"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              />
            </div>

            {parsed.isGumushane && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900">
                <span className="font-semibold">Gümüşhane Üniversitesi</span> doğrulaması algılandı
                {parsed.studentNo ? ` · Öğrenci No: ${parsed.studentNo}` : ''}
                {parsed.entryYear ? ` (${parsed.entryYear} girişli)` : ''}
              </div>
            )}

            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#173b35]"
              />
              <span>
                <Link href="/kvkk" target="_blank" className="font-semibold text-emerald-800 underline">
                  KVKK Aydınlatma Metni
                </Link>
                {' '}’ni okudum ve bilgilendirildim. (Sürüm {PRIVACY_NOTICE_VERSION})
              </span>
            </label>

            <button
              disabled={busy || !privacyAccepted}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {busy ? 'Gönderiliyor⬦' : 'Doğrulama Kodu Gönder'}
            </button>
          </form>
        ) : (
          <form onSubmit={dogrula} className="mt-5 space-y-3">
            <p className="text-xs text-slate-600">
              <span className="font-semibold">{email}</span> adresine gönderilen 6 haneli kodu gir.
            </p>
            <input
              inputMode="numeric"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
              className="w-full rounded-xl border border-slate-200 px-3 py-3 text-center text-xl font-bold tracking-[0.35em] outline-none focus:border-slate-900"
            />
            <button
              disabled={busy}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {busy ? 'Doğrulanıyor⬦' : 'Giriş Yap'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('email');
                setCode('');
                setMsg('');
              }}
              className="w-full text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              E-postayı değiştir
            </button>
          </form>
        )}

        {msg && (
          <div
            className={`mt-4 rounded-xl border p-3 text-xs font-medium ${
              err
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {msg}
          </div>
        )}

        {process.env.NODE_ENV !== 'production' && step === 'email' && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Hızlı Test Hesapları (Geliştirme)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEmail('ornek@ogr.gumushane.edu.tr')}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
              >
                Öğrenci (0000000000)
              </button>
              <button
                type="button"
                onClick={() => setEmail('mod@ogr.gumushane.edu.tr')}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
              >
                Moderatör (mod@ogr...)
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

