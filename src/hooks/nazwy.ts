import { useState } from 'react';
const KEY = 'masazysta-nazwy'; let pro: boolean | null = null;
const read = (): boolean => { if (pro === null) try { pro = localStorage.getItem(KEY) === 'fachowe'; } catch { pro = false; } return pro!; };
/** Które nazwy kości stoją na pierwszym miejscu: potoczne czy fachowe. Wybór zostaje na urządzeniu. */
export function usePro(): [boolean, (v: boolean) => void] { const [v, set] = useState(read); return [v, (x) => { pro = x; try { localStorage.setItem(KEY, x ? 'fachowe' : 'potoczne'); } catch { /* bez zapamiętania też działa */ } set(x); }]; }
