'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import VLogo from './VLogo.jsx';
import {
  PLATFORMS, prettyPlatform, extractUrl, detectPlatformFor, LANGS, setLang, t, store, KH, KS, DEFAULTS,
  sortOptions, optLabel, fmtSize,
} from '../lib/client.js';

const MAX_HISTORY = 60;
const BIG = 150 * 1024 * 1024;
const PAGES = ['home', 'tools', 'history', 'settings'];

/* ---------- pemuat skrip ---------- */
function loadScript(src) {
  return new Promise((res) => {
    if (document.querySelector(`script[data-sk="${src}"]`)) return res();
    const s = document.createElement('script');
    s.src = src; s.async = true; s.dataset.sk = src; s.onload = s.onerror = () => res();
    document.head.appendChild(s);
  });
}

/* ---------- gerak: gsap + scrolltrigger + lenis ---------- */
const M = { lenis: null, libs: null, hover: false };
async function motion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (!M.libs) {
      const [g, st, lz] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);
      const gsap = g.gsap || g.default; const ScrollTrigger = st.ScrollTrigger || st.default; const Lenis = lz.default || lz.Lenis;
      gsap.registerPlugin(ScrollTrigger);
      M.libs = { gsap, ScrollTrigger };
      M.lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      M.lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => M.lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      // marquee miring mengikuti kecepatan scroll
      ScrollTrigger.create({ onUpdate: (self) => { const sk = document.querySelector('.marq .sk'); if (sk) gsap.to(sk, { skewX: gsap.utils.clamp(-9, 9, self.getVelocity() / -260), duration: 0.35, ease: 'power3.out', overwrite: 'auto' }); } });
      // hover: angkat dan miring sedikit, kembali membal
      if (matchMedia('(hover: hover)').matches) {
        const sel = '.pv,.plat,.hi,.soc,.opt,.card.start';
        document.addEventListener('pointerover', (e) => {
          const el = e.target.closest && e.target.closest(sel); if (!el || el.contains(e.relatedTarget)) return;
          gsap.to(el, { y: -6, rotate: el.matches('.pv') ? -0.9 : -0.5, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
        });
        document.addEventListener('pointerout', (e) => {
          const el = e.target.closest && e.target.closest(sel); if (!el || el.contains(e.relatedTarget)) return;
          gsap.to(el, { y: 0, rotate: 0, duration: 0.7, ease: 'elastic.out(1, 0.55)', overwrite: 'auto' });
        });
      }
    }
    const { gsap, ScrollTrigger } = M.libs;
    // bersihkan trigger lama (elemen halaman sebelumnya sudah hilang)
    ScrollTrigger.getAll().forEach((k) => { if (k.vars && k.vars.id !== 'vel' && k.trigger) k.kill(); });

    // judul muncul per kata saat di-scroll
    const splits = [...document.querySelectorAll('.split:not([data-done])')];
    splits.forEach((h) => {
      const wi = h.querySelectorAll('.wi');
      gsap.set(wi, { yPercent: 118, rotate: 6 });
      ScrollTrigger.create({ trigger: h, start: 'top 92%', once: true, onEnter: () => { h.dataset.done = '1'; gsap.to(wi, { yPercent: 0, rotate: 0, duration: 0.95, ease: 'power4.out', stagger: 0.09, overwrite: 'auto' }); } });
    });
    if (splits.length) setTimeout(() => splits.filter((h) => !h.dataset.done).forEach((h) => gsap.to(h.querySelectorAll('.wi'), { yPercent: 0, rotate: 0, duration: 0.4 })), 6000);
    // judul hero: baris masuk berurutan
    const lines = document.querySelectorAll('.hero .line:not([data-done])');
    lines.forEach((l) => { l.dataset.done = '1'; });
    if (lines.length) gsap.from(lines, { y: 70, opacity: 0, rotate: 4, duration: 1.05, ease: 'power4.out', stagger: 0.14, delay: 0.1 });
    // kartu masuk
    const rise = gsap.utils.toArray('.rise:not([data-done])');
    if (rise.length) {
      gsap.set(rise, { opacity: 0, y: 46, scale: 0.96 });
      ScrollTrigger.batch(rise, { start: 'top 93%', once: true, onEnter: (els) => { els.forEach((x) => { x.dataset.done = '1'; }); gsap.to(els, { opacity: 1, y: 0, scale: 1, duration: 0.85, stagger: 0.12, ease: 'power3.out', overwrite: 'auto' }); } });
      setTimeout(() => { const left = rise.filter((x) => !x.dataset.done); if (left.length) gsap.to(left, { opacity: 1, y: 0, scale: 1, duration: 0.4 }); }, 5000);
    }
    // parallax: tiap bentuk punya kecepatan sendiri
    gsap.utils.toArray('.par').forEach((el, i) => {
      gsap.to(el, { yPercent: -(60 + (i % 3) * 45) * (i % 2 ? -0.6 : 1), rotate: (i % 2 ? -1 : 1) * 25, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
    const dv = document.querySelector('.dev video');
    if (dv) gsap.fromTo(dv, { yPercent: -9, scale: 1.2 }, { yPercent: 9, scale: 1.2, ease: 'none', scrollTrigger: { trigger: '.dev', start: 'top bottom', end: 'bottom top', scrub: true } });
    // marquee geser sedikit saat scroll
    const mq = document.querySelector('.marq .track');
    if (mq) gsap.fromTo(mq, { x: 0 }, { x: -120, ease: 'none', scrollTrigger: { trigger: '.marq', start: 'top bottom', end: 'bottom top', scrub: true } });
    ScrollTrigger.refresh();
  } catch (e) { /* tanpa animasi: halaman tetap tampil biasa */ }
}
const toTop = () => { if (M.lenis) M.lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0); };
const scrollToEl = (el) => { if (!el) return; if (M.lenis) M.lenis.scrollTo(el, { offset: -90, duration: 1.1 }); else el.scrollIntoView({ behavior: 'smooth', block: 'center' }); };

function Split({ as: Tag = 'h2', text, className = '' }) {
  return (
    <Tag className={'split ' + className} aria-label={text}>
      {text.split(' ').map((w, i) => <span className="w" key={i} aria-hidden="true"><span className="wi">{w}</span>{' '}</span>)}
    </Tag>
  );
}

/* ---------- kontrol sakuga yang perlu sinkron dengan state ---------- */
function SkCheck({ checked, onChange, children }) {
  const r = useRef(null);
  useEffect(() => { const e = r.current; if (e && e.checked !== checked) e.checked = checked; }, [checked]);
  useEffect(() => { const e = r.current; if (!e) return; const h = () => onChange(e.checked); e.addEventListener('change', h); return () => e.removeEventListener('change', h); });
  return <sakuga-checkbox ref={r} checked={checked ? '' : undefined}>{children}</sakuga-checkbox>;
}
function SkSlider({ value, onChange, label }) {
  const r = useRef(null);
  useEffect(() => { const e = r.current; if (!e) return; const h = () => onChange(+e.value); e.addEventListener('change', h); return () => e.removeEventListener('change', h); });
  return <sakuga-slider ref={r} min="360" max="1080" step="360" value={String(value)} unit="p" label={label} />;
}

const Ic = {
  clock: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>,
  sliders: <svg viewBox="0 0 24 24"><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></svg>,
  tools: <svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 1 5.4-5.4l-2.6 2.6-2-2z" /></svg>,
};

export default function App() {
  const [page, setPage] = useState('home');
  const [S, setS] = useState(DEFAULTS);
  const [H, setH] = useState([]);
  const [, tick] = useState(0);
  const [url, setUrl] = useState('');
  const [picked, setPicked] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | busy | found | fail
  const [errMsg, setErrMsg] = useState('');
  const [res, setRes] = useState(null);
  const [busyIdx, setBusyIdx] = useState(null);
  const [dlOn, setDlOn] = useState(false);
  const [preview, setPreview] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [compact, setCompact] = useState(false);
  const [toolsOrigin, setToolsOrigin] = useState({ x: '50%', y: '100%' });

  const toastRef = useRef(null);
  const progRef = useRef(null);
  const inputRef = useRef(null);
  const pending = useRef(null);
  const Sr = useRef(S); Sr.current = S;
  const Hr = useRef(H); Hr.current = H;
  const hideP = useRef(null);

  const toast = useCallback((m) => { const e = toastRef.current; if (e && e.show) e.show(m); }, []);
  const snd = useCallback((name, ...a) => {
    try { const A = window.AuraClash; if (A && Sr.current.sound) A.sound[name]?.(...a); } catch {}
  }, []);

  /* ---- awal ---- */
  useEffect(() => {
    const s = Object.assign({}, DEFAULTS, store.get(KS, {}));
    setS(s); setH(store.get(KH, []));
    setLang(s.lang).then(() => { tick((n) => n + 1); document.documentElement.lang = s.lang; document.documentElement.dir = s.lang === 'ar' ? 'rtl' : 'ltr'; });
    ['button', 'progress', 'toast', 'checkbox', 'slider'].forEach((n) => loadScript(`/vendor/sakuga/${n}.js`));
    import(/* webpackIgnore: true */ '/vendor/aura/aura-clash.js').then(() => {
      const A = window.AuraClash; if (A && A.sounds) A.sounds('/sounds/');
    }).catch(() => {});
    const onHash = () => { const p = location.hash.replace('#/', '') || 'home'; setPage(PAGES.includes(p) ? p : 'home'); };
    onHash();
    window.addEventListener('hashchange', onHash);
    let last = window.scrollY;
    const onScroll = () => { const y = window.scrollY; if (Math.abs(y - last) < 6) return; setCompact(y > 120 && y > last); last = y; };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('scroll', onScroll); };
  }, []);

  useEffect(() => { if (window.AuraClash) window.AuraClash.muted = !S.sound; }, [S.sound]);
  useEffect(() => { const id = setTimeout(() => motion(), 60); return () => clearTimeout(id); }, [page, !!res, H.length === 0]);
  useEffect(() => { toTop(); }, [page]);

  const saveS = (patch) => { const n = { ...Sr.current, ...patch }; setS(n); store.set(KS, n); };
  const saveH = (n) => { setH(n); store.set(KH, n); };
  const go = (p) => { if (p !== page) snd('crackle', 1); location.hash = '#/' + p; };
  const openTools = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setToolsOrigin({ x: r.left + r.width / 2 + 'px', y: r.top + r.height / 2 + 'px' });
    go('tools');
  };
  const ask = (msg, yes) => new Promise((resolve) => setConfirm({ msg, yes, resolve }));
  const answer = (v) => { const c = confirm; setConfirm(null); c && c.resolve(v); };
  /* tombol back di app: tutup modal -> balik ke home -> baru keluar */
  const backRef = useRef(null);
  backRef.current = () => {
    if (confirm) { answer(false); return true; }
    if (preview) { setPreview(null); return true; }
    if (page !== 'home') { location.hash = '#/home'; return true; }
    return false;
  };
  useEffect(() => { window.__vl = { ...(window.__vl || {}), back: () => backRef.current() }; }, []);

  /* ---- analyze ---- */
  async function analyze(raw) {
    const link = extractUrl(raw ?? url);
    if (!link || !/^https?:\/\//i.test(link)) { setStatus('fail'); setErrMsg(t('st_pick') + (picked ? prettyPlatform(picked) : '…')); snd('parryClang'); return; }
    setUrl(link); setRes(null); setStatus('busy'); setErrMsg(''); snd('flashStep', true);
    try {
      const r = await fetch('/api/analyze?url=' + encodeURIComponent(link));
      const d = await r.json().catch(() => ({}));
      if (!d.status) throw new Error(d.message || 'Gagal membaca tautan.');
      const result = { ...d.result, platform: d.platform, sourceUrl: d.result.sourceUrl || link };
      setRes(result); setStatus('found'); snd('dropVerify');
      if (Sr.current.keep) {
        const it = { id: Date.now().toString(36), url: link, platform: d.platform, title: result.title || '', thumb: result.thumbnail || '', ts: Date.now() };
        saveH([it, ...Hr.current.filter((x) => x.url !== link)].slice(0, MAX_HISTORY));
      }
      setTimeout(() => scrollToEl(document.getElementById('result')), 120);
    } catch (e) {
      setStatus('fail'); setErrMsg(e.message === 'Failed to fetch' ? t('err_network') : e.message); snd('parryClang');
    }
  }
  useEffect(() => { if (page === 'home' && pending.current) { const u = pending.current; pending.current = null; setTimeout(() => analyze(u), 80); } });

  async function pasteClip() {
    snd('crackle', 1);
    try {
      if (window.VlownsApp) {
        const x = await new Promise((ok1, rej) => { window.__vl = { ...(window.__vl || {}), paste: (v) => ok1(v) }; window.VlownsApp.postMessage(JSON.stringify({ type: 'paste' })); setTimeout(() => rej(new Error('timeout')), 4000); });
        if (!x) return toast(t('clipboard_empty'));
        const u = extractUrl(x); setUrl(u); if (/^https?:\/\//i.test(u)) analyze(u); return;
      }
      const x = await navigator.clipboard.readText();
      if (!x) return toast(t('clipboard_empty'));
      const u = extractUrl(x); setUrl(u); if (/^https?:\/\//i.test(u)) analyze(u);
    } catch { toast(t('clip_denied')); inputRef.current?.focus(); }
  }

  /* ---- unduh ---- */
  const dlHref = (o, inline) => {
    const p = new URLSearchParams({ u: o.url, s: o.sig || '', type: o.type || o.quality || '', title: res?.title || '', src: res?.sourceUrl || '' });
    if (inline) p.set('inline', '1');
    return '/api/dl?' + p.toString();
  };
  function saveBlob(blob, name) {
    const u = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 20000);
  }
  async function download(o, idx, el) {
    clearTimeout(hideP.current);
    setBusyIdx(idx); setDlOn(true); progRef.current?.reset?.(); snd('dropImpact');
    let ok = false;
    try {
      if (window.VlownsApp) {
        const href = location.origin + dlHref(o);
        await new Promise((ok2, rej) => {
          window.__vl = { ...(window.__vl || {}),
            progress: (p) => progRef.current?.set?.(p),
            done: (good, msg) => (good ? ok2() : rej(new Error(msg || 'gagal'))) };
          window.VlownsApp.postMessage(JSON.stringify({ type: 'download', url: href, kind: o.kind || o.type || '', title: res?.title || '' }));
        });
        ok = true; toast(t('st_done'));
        progRef.current?.set?.(1); el?.done?.(); snd('levelUp', 2);
        return true;
      }
      const r = await fetch(dlHref(o));
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error || 'HTTP ' + r.status); }
      const len = +r.headers.get('content-length') || 0;
      const name = decodeURIComponent(r.headers.get('x-file-name') || 'vlowns');
      if (len > BIG) {
        r.body?.cancel?.();
        const a = document.createElement('a'); a.href = dlHref(o); a.download = name; document.body.appendChild(a); a.click(); a.remove();
        toast(t('too_big')); ok = true;
      } else {
        const rd = r.body.getReader(); const ch = []; let got = 0;
        for (;;) {
          const { done, value } = await rd.read(); if (done) break;
          ch.push(value); got += value.length;
          progRef.current?.set?.(len ? got / len : 1 - Math.exp(-got / 20e6));
        }
        saveBlob(new Blob(ch, { type: r.headers.get('content-type') || '' }), name);
        ok = true; toast(t('st_done'));
      }
      progRef.current?.set?.(1); el?.done?.(); snd('levelUp', 2);
    } catch (e) {
      toast(t('task_failed')); setStatus('fail'); setErrMsg(String(e.message || e)); snd('parryClang');
    } finally {
      setBusyIdx(null);
      hideP.current = setTimeout(() => { setDlOn(false); progRef.current?.reset?.(); }, ok ? 2600 : 0);
    }
    return ok;
  }
  async function downloadAll(list, el) {
    for (let i = 0; i < list.length; i++) { if (!(await download(list[i], i))) break; await new Promise((r) => setTimeout(r, 700)); }
    el?.done?.();
  }

  const clearAll = async () => {
    if (!Hr.current.length) return toast(t('history_empty'));
    if (await ask(t('clear_all') + '?', t('clear_all'))) saveH([]);
  };
  const pickPlatform = (id) => { setPicked(id); setStatus('idle'); go('home'); setTimeout(() => { scrollToEl(inputRef.current); inputRef.current?.focus(); }, 80); snd('crackle', 1); };

  /* ---- tampilan ---- */
  const detected = detectPlatformFor(url);
  const opts = res ? sortOptions(res.downloads, S) : [];
  const onlyImages = opts.length > 1 && opts.every((o) => o.kind === 'image');
  const statusText = status === 'busy' ? t('st_busy') : status === 'found' ? t('st_found') : status === 'fail' ? (errMsg || t('st_fail')) : picked ? t('st_pick') + prettyPlatform(picked) : t('st_idle');
  const dot = status === 'busy' ? 'busy' : status === 'found' ? 'ok' : status === 'fail' ? 'bad' : '';
  const names = PLATFORMS.map((p) => p.name);

  return (
    <>
      <header className="top">
        <div className="hin">
          <div className="hlogo"><VLogo /></div>
          <span className="brandname">Vlown&apos;s</span>
        </div>
      </header>

      <main className="wrap">
        {page === 'home' && (
          <div className="page">
            <section className="hero">
              <span className="shape s1 par" /><span className="shape s2 par" /><span className="shape s3 par" />
              <span className="eyebrow">{t('eyebrow')}</span>
              <h1 aria-label={`${t('h1a')} ${t('h1b')} ${t('h1c')}`}>
                <span className="line" style={{ display: 'block' }}>{t('h1a')}</span>
                <span className="line hl a">{t('h1b')}</span><br />
                <span className="line hl b">{t('h1c')}</span>
              </h1>
              <p className="lead">{t('lead')}</p>

              <div className="card y" style={{ marginTop: 0 }}>
                <div className="field">
                  <input ref={inputRef} id="url" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && analyze()} placeholder={t('paste_hint')} inputMode="url" autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label={t('paste_hint')} />
                  <button className="pastebtn" type="button" onClick={pasteClip}>{t('paste')}</button>
                </div>
                <div className="row">
                  <sakuga-button variant="secondary" id="clr" aria-label={t('clear')} onClick={() => { setUrl(''); setRes(null); setStatus('idle'); setPicked(null); inputRef.current?.focus(); snd('crackle', 1); }}>{t('clear')}</sakuga-button>
                  <sakuga-button id="go" class="grow pink" disabled={status === 'busy' ? '' : undefined} onClick={() => analyze()}>{t('analyze')}</sakuga-button>
                </div>
                <div className="status" aria-live="polite">
                  <span className={'dot ' + dot} />
                  <span>{statusText}</span>
                  {detected && <span className="chip lilac">{t('auto_detect')}: {detected.name}</span>}
                </div>
              </div>
            </section>

            {res && (
              <div className="card rise" id="result">
                <div className="res">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {res.thumbnail ? <img src={res.thumbnail} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} /> : <div className="hi ph" />}
                  <div>
                    <h3>{res.title || prettyPlatform(res.platform)}</h3>
                    <span className="chip peach">{prettyPlatform(res.platform)}</span>
                  </div>
                </div>
                <div className="opts">
                  {opts.map((o, i) => (
                    <div className={'opt' + (i === 0 ? ' first' : '')} key={o.url + i}>
                      <span className="lab">{optLabel(o)}</span>
                      <div className="acts">
                        <sakuga-button variant="secondary" class="grow" onClick={() => { setPreview(o); snd('crackle', 1); }}>{t('play')}</sakuga-button>
                        <sakuga-button class="grow mint" disabled={busyIdx !== null ? '' : undefined} onClick={(e) => download(o, i, e.currentTarget)}>{t('download')}</sakuga-button>
                      </div>
                    </div>
                  ))}
                </div>
                {onlyImages && <sakuga-button class="block pink" style={{ marginTop: 14 }} disabled={busyIdx !== null ? '' : undefined} onClick={(e) => downloadAll(opts, e.currentTarget)}>{t('download_all')}</sakuga-button>}
                <div className="dlp" hidden={!dlOn}><sakuga-progress ref={progRef} label={t('st_running')} /></div>
              </div>
            )}

            <section className="sec">
              <Split text={t('supported')} />
              <div className="plats">
                {PLATFORMS.map((p) => (
                  <button key={p.id} className={'plat rise' + (picked === p.id || detected?.id === p.id ? ' on' : '')} onClick={() => pickPlatform(p.id)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/icons/pl_${p.id}.png`} alt="" width="40" height="40" loading="lazy" />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <div className="marq" aria-hidden="true">
              <div className="sk"><div className="track">{[...names, ...names, ...names, ...names].map((n, i) => <span key={i}>{n}</span>)}</div></div>
            </div>

            <section className="sec">
              <span className="shape s4 par" /><span className="shape s5 par" />
              <Split text={t('privacy_h')} />
              <p className="lead" style={{ margin: '14px 0 0' }}>{t('privacy_p')}</p>
              <div className="chips">
                {['chip1', 'chip2', 'chip3', 'chip4'].map((k, i) => <span key={k} className={'chip ' + ['mint', 'pink', 'yellow', 'lilac'][i]}>{t(k)}</span>)}
              </div>
              <div className="pvs">
                {[1, 2, 3].map((n) => <div className="pv rise" key={n}><h3>{t(`pv${n}t`)}</h3><p>{t(`pv${n}p`)}</p></div>)}
              </div>
            </section>

            <section className="card start rise">
              <Split text={t('start_h')} />
              <p>{t('start_p')}</p>
              <sakuga-button class="pink" onClick={() => { scrollToEl(inputRef.current); setTimeout(() => inputRef.current?.focus(), 700); }}>{t('paste')}</sakuga-button>
            </section>
          </div>
        )}

        {page === 'tools' && (
          <div className="page tools-page" style={{ '--ox': toolsOrigin.x, '--oy': toolsOrigin.y }}>
            <Split as="h1" text={t('nav_tools')} />
            <p className="lead" style={{ marginBottom: 14 }}>{t('tools_desc')}</p>
            <div className="toolsframe rise">
              <iframe src="/tools/index.html" title={t('nav_tools')} loading="lazy" />
            </div>
          </div>
        )}

        {page === 'history' && (
          <div className="page">
            <div className="hh">
              <Split as="h1" text={t('nav_history')} />
              {H.length > 0 && <sakuga-button variant="secondary" class="pink" onClick={clearAll}>{t('clear_all')}</sakuga-button>}
            </div>
            <p className="lead" style={{ marginBottom: 0 }}>{t('history_desc')}</p>
            {!H.length ? <div className="empty">{t('history_empty')}</div> : (
              <div className="hist">
                {H.map((h) => (
                  <button key={h.id} className="hi rise" onClick={() => { pending.current = h.url; setUrl(h.url); go('home'); }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {h.thumb ? <img src={h.thumb} alt="" referrerPolicy="no-referrer" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} /> : <span className="ph"><VLogo /></span>}
                    <span><span className="tt">{h.title || h.url}</span><small>{prettyPlatform(h.platform)}, {new Date(h.ts).toLocaleDateString(S.lang === 'id' ? 'id-ID' : undefined, { day: '2-digit', month: 'short' })}</small></span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {page === 'settings' && (
          <div className="page">
            <Split as="h1" text={t('nav_settings')} />
            <p className="lead" style={{ marginBottom: 0 }}>{t('settings_desc')}</p>

            <div className="card sgroup rise">
              <div className="srow" style={{ display: 'block' }}>
                <div>{t('quality')}<small>{t('quality_sub')}</small></div>
                <div style={{ marginTop: 14 }}><SkSlider value={S.quality} label={t('quality')} onChange={(v) => saveS({ quality: v })} /></div>
              </div>
              <div className="srow">
                <div>{t('format')}<small>{t('format_sub')}</small></div>
                <div className="seg">
                  {['video', 'audio', 'image'].map((k) => <button key={k} aria-pressed={S.format === k} onClick={() => { saveS({ format: k }); snd('crackle', 1); }}>{t('kind_' + k)}</button>)}
                </div>
              </div>
              <div className="srow">
                <div>{t('keep')}<small>{t('keep_sub')}</small></div>
                <SkCheck checked={S.keep} onChange={(v) => saveS({ keep: v })}>{S.keep ? 'ON' : 'OFF'}</SkCheck>
              </div>
              <div className="srow">
                <div>{t('sound')}<small>{t('sound_sub')}</small></div>
                <SkCheck checked={S.sound} onChange={(v) => saveS({ sound: v })}>{S.sound ? 'ON' : 'OFF'}</SkCheck>
              </div>
              <div className="srow">
                <label htmlFor="lang">{t('language')}</label>
                <select id="lang" value={S.lang} onChange={async (e) => { const c = e.target.value; saveS({ lang: c }); await setLang(c); document.documentElement.lang = c; document.documentElement.dir = c === 'ar' ? 'rtl' : 'ltr'; tick((n) => n + 1); }}>
                  {LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                </select>
              </div>
            </div>

            <div className="card rise">
              <h2>{t('about')}</h2>
              <p>{t('about_text')}</p>
              <span className="chip yellow">{t('version')} 1.0.0</span>
            </div>
            <div className="card rise">
              <h2>{t('privacy')}</h2>
              <p>{t('privacy_p')}</p>
            </div>

            <div className="dev rise card">
              <video src="/media/dev.mp4" poster="/media/dev-poster.jpg" muted loop autoPlay playsInline preload="metadata" aria-hidden="true" />
              <div className="shade" />
              <div className="who">
                <div><p className="dn">EQSVSALL</p><p className="dr">Developer</p></div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/media/dev-avatar.jpg" alt="eqsvsall" />
              </div>
            </div>
            <div className="socials rise">
              {[['pl_github', 'GitHub', '@eqsvsall', 'https://github.com/eqsvsall'], ['pl_tiktok', 'TikTok', '@cryvfbornn', 'https://www.tiktok.com/@cryvfbornn'], ['pl_instagram', 'Instagram', '@eqsvsall', 'https://www.instagram.com/eqsvsall']].map(([ic, n, h, u]) => (
                <a key={n} className="soc" href={u} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/icons/${ic}.png`} alt="" width="40" height="40" /><span>{n}<small>{h}</small></span>
                </a>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="brand"><div className="hlogo"><VLogo /></div><span className="brandname">Vlown&apos;s</span></div>
          <p>{t('footer')}</p>
          <div className="cols">
            <div><h4>{t('explore')}</h4>{PAGES.map((p) => <button key={p} className="lk" onClick={() => go(p)}>{t(p === 'home' ? 'nav_home' : p === 'tools' ? 'nav_tools' : p === 'history' ? 'nav_history' : 'nav_settings')}</button>)}</div>
            <div><h4>{t('platform')}</h4>{['tiktok', 'instagram', 'youtube', 'twitter'].map((id) => <button key={id} className="lk" onClick={() => pickPlatform(id)}>{prettyPlatform(id)}</button>)}</div>
          </div>
          <small>{t('disclaimer')}</small>
        </div>
      </footer>

      <nav className={'dock' + (compact ? ' compact' : '')} aria-label="Navigasi utama">
        <div className="in">
          <button className={'tab' + (page === 'home' ? ' on' : '')} onClick={() => go('home')}><VLogo ink="currentColor" a="transparent" b="transparent" /><span className="l">{t('nav_home')}</span></button>
          <button className={'tab' + (page === 'tools' ? ' on' : '')} onClick={openTools}>{Ic.tools}<span className="l">{t('nav_tools')}</span></button>
          <button className={'tab' + (page === 'history' ? ' on' : '')} onClick={() => go('history')}>{Ic.clock}<span className="l">{t('nav_history')}</span>{H.length > 0 && <span className="n">{H.length > 99 ? '99+' : H.length}</span>}</button>
          <button className={'tab' + (page === 'settings' ? ' on' : '')} onClick={() => go('settings')}>{Ic.sliders}<span className="l">{t('nav_settings')}</span></button>
        </div>
      </nav>

      <sakuga-toast ref={toastRef} duration="2.2" />

      <div className={'modal' + (preview ? ' on' : '')} role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setPreview(null)}>
        <div className="box" data-lenis-prevent>
          {preview && (preview.kind === 'audio' ? <audio controls autoPlay src={dlHref(preview, true)} />
            : preview.kind === 'image' ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={dlHref(preview, true)} alt="" />
            : <video controls autoPlay playsInline src={dlHref(preview, true)} />)}
          <sakuga-button variant="secondary" class="block" onClick={() => setPreview(null)}>{t('close')}</sakuga-button>
        </div>
      </div>

      <div className={'modal' + (confirm ? ' on' : '')} role="dialog" aria-modal="true">
        <div className="box">
          <h3 style={{ marginBottom: 16 }}>{confirm ? confirm.msg : ''}</h3>
          <div className="row">
            <sakuga-button variant="secondary" class="grow" onClick={() => answer(false)}>{t('cancel')}</sakuga-button>
            <sakuga-button class="grow pink" onClick={() => answer(true)}>{confirm ? confirm.yes : ''}</sakuga-button>
          </div>
        </div>
      </div>
    </>
  );
}
