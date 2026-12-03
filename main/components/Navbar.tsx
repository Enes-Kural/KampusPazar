'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import type { UserProfile } from '@/lib/types';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/auth', { cache: 'no-store' });
      const d = await r.json();
      setUser(d.user ?? null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    load();
    const onRefresh = () => load();
    window.addEventListener('kp-auth-change', onRefresh);
    return () => window.removeEventListener('kp-auth-change', onRefresh);
  }, [load, pathname]);

  useEffect(() => {
    const studentOnlyPath =
      pathname === '/' ||
      ['/ara', '/yukle', '/profil'].some((path) => pathname === path || pathname.startsWith(`${path}/`));
    if (user?.is_mod && studentOnlyPath) router.replace('/moderasyon');
  }, [pathname, router, user]);

  async function logout() {
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
    setUser(null);
    window.dispatchEvent(new Event('kp-auth-change'));
    router.push('/giris');
  }

  const navCls = (href: string) =>
    `rounded-xl px-3 py-2 text-sm transition ${
      pathname === href || pathname.startsWith(`${href}/`)
        ? 'bg-[#173b35] text-white font-semibold shadow-sm'
        : 'text-slate-600 hover:bg-white hover:text-[#173b35]'
    }`;
  const isModerator = user?.is_mod === true;
  const showStudentNavigation = user !== undefined && !isModerator;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/80 bg-[#f7faf8]/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-[14px] bg-[#173b35] text-sm font-black text-white shadow-[0_8px_24px_rgba(23,59,53,.18)]">
                KP
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-tl-lg bg-[#dcff68]" />
              </span>
              <div className="leading-tight">
                <span className="block text-[15px] font-bold tracking-tight text-[#173b35]">Kampüs Pazar</span>
                <span className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 sm:block">
                  Öğrenciden öğrenciye
                </span>
              </div>
            </Link>

            <div className="ml-3 hidden items-center gap-1 rounded-2xl bg-slate-100/70 p-1 md:flex">
              <Link href="/kampus" className={navCls('/kampus')}>
                Kampüs
              </Link>
              {showStudentNavigation && (
                <>
                  <Link href="/ara" className={navCls('/ara')}>
                    Keşfet
                  </Link>
                  <Link href="/yukle" className={navCls('/yukle')}>
                    Not Yükle
                  </Link>
                  {user && (
                    <Link href="/profil" className={navCls('/profil')}>
                      Profilim
                    </Link>
                  )}
                </>
              )}
              {isModerator && (
                <Link href="/moderasyon" className={navCls('/moderasyon')}>
                  Moderasyon
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user === undefined ? (
              <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
            ) : user ? (
              <>
                {isModerator ? (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                    Moderatör
                  </span>
                ) : (
                  <>
                    <Link
                      href="/profil"
                      className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                      title="Kredi bakiyen"
                    >
                      <span>●</span>
                      <span>{user.credits} Kredi</span>
                    </Link>
                    <Link
                      href="/profil"
                      className="relative hidden items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:flex"
                    >
                      <span>{user.student_no ?? user.email.split('@')[0]}</span>
                      {user.unread_notifications > 0 && (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] text-white">
                          {user.unread_notifications}
                        </span>
                      )}
                    </Link>
                  </>
                )}
                <button
                  onClick={logout}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  Çıkış
                </button>
              </>
            ) : (
              <Link
                href="/giris"
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Öğrenci Girişi
              </Link>
            )}
          </div>
        </nav>
      </header>

      {/* Mobil alt gezinme çubuğu */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 py-2 backdrop-blur md:hidden">
        <Link href="/kampus" className={`flex flex-col items-center text-[11px] font-medium ${pathname.startsWith('/kampus') ? 'text-emerald-800' : 'text-slate-700'}`}>
          <span>Kampüs</span>
        </Link>
        {showStudentNavigation && (
          <>
            <Link href="/ara" className="flex flex-col items-center text-[11px] font-medium text-slate-700">
              <span>Keşfet</span>
            </Link>
            <Link href="/yukle" className="flex flex-col items-center text-[11px] font-medium text-slate-700">
              <span>Not Yükle</span>
            </Link>
            {user && (
              <Link href="/profil" className="flex flex-col items-center text-[11px] font-medium text-slate-700">
                <span>Profil ({user.credits} kr)</span>
              </Link>
            )}
          </>
        )}
        {!user && (
          <Link href="/giris" className="flex flex-col items-center text-[11px] font-medium text-slate-700">
            <span>Giriş</span>
          </Link>
        )}
        {isModerator && (
          <Link href="/moderasyon" className="flex flex-col items-center text-[11px] font-medium text-slate-700">
            <span>Mod</span>
          </Link>
        )}
      </div>
    </>
  );
}
