import type { ReactNode } from 'react';
import type { GearId } from '../types';

const T = '#0f766e', L = '#9fd3cb', W = '#d8a96a', G = '#5b6b67', R = '#c2362b', Y = '#e2b93b';
/** Mały rysunek sprzętu, żeby poznać go bez czytania nazwy. */
const DRAW: Record<GearId, ReactNode> = {
  walek: <><rect x="8" y="18" width="30" height="16" rx="3" fill={T} /><ellipse cx="38" cy="26" rx="5" ry="8" fill={L} /><ellipse cx="38" cy="26" rx="2" ry="3.5" fill="#fff" /></>,
  pilka: <><circle cx="24" cy="24" r="13" fill={Y} /><path d="M13 18c7 3 15 3 22 0M13 30c7-3 15-3 22 0" stroke="#fff" strokeWidth="2" fill="none" /></>,
  olejek: <><rect x="17" y="17" width="14" height="22" rx="4" fill={W} /><rect x="20" y="9" width="8" height="7" rx="1.5" fill={G} /><path d="M24 23c3 4 4 5 4 7a4 4 0 0 1-8 0c0-2 1-3 4-7Z" fill="#fff" /></>,
  klin: <><rect x="6" y="33" width="36" height="5" rx="2" fill={L} /><path d="M12 33a12 10 0 0 1 24 0Z" fill={T} /></>,
  cieplo: <><rect x="11" y="16" width="26" height="22" rx="6" fill={R} /><path d="M18 33c-3-4 3-6 0-10M25 33c-3-4 3-6 0-10M32 33c-3-4 3-6 0-10" stroke="#fff" strokeWidth="2" fill="none" /></>,
  zimno: <><rect x="11" y="13" width="26" height="25" rx="6" fill="#3d6fb0" /><path d="M24 18v15M17.5 21.7l13 7.5M30.5 21.700l-13 7.5" stroke="#fff" strokeWidth="2.2" /></>,
  pistolet: <><rect x="12" y="12" width="24" height="11" rx="5" fill={G} /><path d="M26 22h8l-2 17h-7Z" fill={T} /><rect x="6" y="15" width="7" height="5" rx="1" fill={W} /><circle cx="5" cy="17.5" r="3.5" fill={R} /></>,
  hak: <path d="M34 40V18a10 10 0 0 0-20 0v5" stroke={T} strokeWidth="5" fill="none" strokeLinecap="round" />,
  tasma: <><circle cx="21" cy="24" r="13" fill="#3d6fb0" /><circle cx="21" cy="24" r="5" fill="#fff" /><path d="M21 34h22v5H21Z" fill="#3d6fb0" /></>,
  kompresja: <path d="M17 7h13v20l9 7a4 4 0 0 1-3 7H25a8 8 0 0 1-8-8Z" fill={T} stroke={L} strokeWidth="2" />,
  orbita: <><rect x="9" y="14" width="24" height="13" rx="6.5" fill={G} /><path d="M31 18c8 0 9 8 6 15" stroke={T} strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M13 31h14M16 35h8" stroke={W} strokeWidth="2.5" strokeLinecap="round" /></>,
  tens: <><rect x="8" y="9" width="15" height="21" rx="3" fill={G} /><rect x="11" y="12" width="9" height="6" rx="1" fill={L} /><path d="M15 30v4c0 4 6 5 10 2l4-3" stroke={G} strokeWidth="2" fill="none" /><rect x="28" y="24" width="13" height="13" rx="3" fill={W} /></>,
  banki: <><path d="M10 36V24a7 7 0 0 1 14 0v12ZM27 36v-8a5.5 5.5 0 0 1 11 0v8Z" fill={L} stroke={T} strokeWidth="2.2" /><path d="M7 38h34" stroke={W} strokeWidth="3" /></>,
  mata: <><rect x="7" y="27" width="34" height="9" rx="2" fill={T} /><path d="m11 27 2-5 2 5m3 0 2-5 2 5m3 0 2-5 2 5m3 0 2-5 2 5" fill={W} /></>,
  noze: <path d="M9 15c9 6 20 6 30 0 2 9-3 20-9 20-4 0-3-6-6-6s-2 6-6 6c-6 0-11-11-9-20Z" fill="#7fb59a" stroke={T} strokeWidth="1.6" />,
  pas: <><path d="M6 21c12 8 24 8 36 0v8c-12 8-24 8-36 0Z" fill={G} /><rect x="19" y="23" width="10" height="13" rx="2" fill="none" stroke={W} strokeWidth="2.6" /></>,
};
export const GearIcon = ({ id }: { id: GearId }) => <svg viewBox="0 0 48 48" className="size-11 shrink-0 rounded-xl bg-raised p-1" aria-hidden="true">{DRAW[id]}</svg>;
