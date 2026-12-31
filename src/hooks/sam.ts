import { useState } from 'react';
let alone = false;
/** Wybór „na sobie” albo „ktoś mi pomaga”: raz podany, obowiązuje w wyniku i na każdym mięśniu. */
export function useAlone(): [boolean, (v: boolean) => void] { const [solo, set] = useState(alone); return [solo, (v) => { alone = v; set(v); }]; }
