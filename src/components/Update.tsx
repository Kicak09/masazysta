import { useEffect, useState } from 'react';
declare const __PWA__: boolean;
/** Nowa wersja nie podmienia się sama w trakcie pracy: czeka na zgodę. */
export function Update() {
  const [ready, setReady] = useState<(() => void) | null>(null);
  useEffect(() => { if (!__PWA__ || import.meta.env.DEV) return; void import('virtual:pwa-register').then(({ registerSW }) => { const up = registerSW({ onNeedRefresh: () => setReady(() => () => void up(true)) }); }).catch(() => {}); }, []);
  return ready ? <div role="status" className="fixed inset-x-3 bottom-24 z-30 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink p-3 text-white"><span className="flex-1">Jest nowa wersja.</span><button type="button" className="btn bg-white text-ink" onClick={ready}>Odśwież</button></div> : null;
}
