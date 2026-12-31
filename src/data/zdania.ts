/** Pierwsze zdanie i reszta: na ekranie widać najpierw to jedno. */
export const first = (t: string): [string, string] => { const m = /^(.+?[.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„])([\s\S]*)$/.exec(t); return m ? [m[1]!, m[2]!] : [t, '']; };
