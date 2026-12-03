import type { ReactNode } from 'react';
import type { CampusIconName } from '@/lib/campus-categories';

const paths: Record<CampusIconName, ReactNode> = {
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18m-13 4h2m4 0h2m-8 3h2" />
    </>
  ),
  basket: (
    <>
      <path d="m5 10 2 10h10l2-10M3 10h18M8 10l4-7 4 7m-6 3v4m4-4v4" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M14 3.13a4 4 0 0 1 0 7.75" />
      <circle cx="10" cy="7" r="4" />
    </>
  ),
  graduation: (
    <>
      <path d="m2 9 10-5 10 5-10 5L2 9Z" />
      <path d="M6 11v5c3 3 9 3 12 0v-5m4-2v6" />
    </>
  ),
  utensils: (
    <>
      <path d="M7 3v7m-3-7v4a3 3 0 0 0 6 0V3m-3 7v11m8-18v18m0-18c3 2 4 5 4 8h-4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5M8 10h5m-2.5-2.5v5" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
      <path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20M8 7h7m-7 4h7" />
    </>
  ),
  megaphone: (
    <>
      <path d="m3 11 18-6v14L3 13v-2Zm0 2 2 7h5l-2-6m13-5a3 3 0 0 1 0 6" />
    </>
  ),
};

export default function CampusIcon({
  name,
  className,
}: {
  name: CampusIconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}
