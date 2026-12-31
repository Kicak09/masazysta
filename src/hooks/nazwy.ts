import { useState } from 'react';
const KEY = 'masazysta-nazwy'; let pro: boolean | null = null;
const read = (): boolean => { if (pro === null) try { pro = localStorage.getItem(KEY) === 'fachowe'; } catch { pro = false; } return pro!; };
/** Kto wchodzi w „Na zajęcia”, uczy się nazw fachowych: ustawia je na start, dopóki sam nie wybierze inaczej. */
export const studyNames = (): void => { try { if (!localStorage.getItem(KEY)) { localStorage.setItem(KEY, 'fachowe'); pro = true; } } catch { /* bez zapamiętania też działa */ } };
/** Które nazwy kości stoją na pierwszym miejscu: potoczne czy fachowe. Wybór zostaje na urządzeniu. */
export function usePro(): [boolean, (v: boolean) => void] { const [v, set] = useState(read); return [v, (x) => { pro = x; try { localStorage.setItem(KEY, x ? 'fachowe' : 'potoczne'); } catch { /* bez zapamiętania też działa */ } set(x); }]; }
