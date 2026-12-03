'use client';
import { useEffect, useRef, useState } from 'react';
import VLogo from './VLogo.jsx';

const WORD = "Vlown's".split('');
const DURATION = 2800; // lama progress terisi

export default function Splash({ ready, onDone, play }) {
  const prog = useRef(null);
  const [out, setOut] = useState(false);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    play && play('dropVerify');
    setOut(true);
    setTimeout(onDone, 650);
  };

  useEffect(() => {
    let raf; let t0 = null; let started = false;
    const fallback = setTimeout(finish, 6500); // kalau progress tidak sempat jalan
    const wait = setTimeout(() => { started = true; }, 1600); // tetap lanjut walau skrip lama dimuat
    const el = prog.current;
    const onProgDone = () => setTimeout(finish, 350);
    el && el.addEventListener('sakuga:done', onProgDone);
    const tick = (ts) => {
      const p = prog.current;
      if (p && p.set && (ready || started)) {
        if (t0 === null) t0 = ts;
        const k = Math.min(1, (ts - t0) / DURATION);
        p.set(1 - Math.pow(1 - k, 2.2));
        if (k >= 1) { setTimeout(() => { if (!finished.current && !(p.done)) finish(); }, 1800); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(fallback); clearTimeout(wait); el && el.removeEventListener('sakuga:done', onProgDone); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <div className={'splash' + (out ? ' out' : '')} role="status" aria-label="Memuat Vlown's">
      <div className="sp-in">
        <div className="sp-logo"><VLogo className="vlogo" gap={6} /></div>
        <div className="sp-word" aria-hidden="true">
          {WORD.map((c, i) => <span key={i} style={{ animationDelay: `${650 + i * 90}ms` }}>{c}</span>)}
        </div>
        <div className="sp-tag">Download</div>
        <div className="sp-prog"><sakuga-progress ref={prog} label="Memuat" done-label="Siap" /></div>
      </div>
    </div>
  );
}
