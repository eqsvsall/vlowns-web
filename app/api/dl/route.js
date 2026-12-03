import { prepare, verify, isPrivateHost } from '../../../lib/engine-server.js';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const MIME = { mp4: 'video/mp4', mp3: 'audio/mpeg', m4a: 'audio/mp4', webm: 'video/webm', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', zip: 'application/zip' };

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const u = sp.get('u') || '';
  // hanya tautan yang tadi dihasilkan /api/analyze yang boleh diunduh lewat server ini
  if (!u || !verify(u, sp.get('s'))) return Response.json({ error: 'Tautan tidak sah.' }, { status: 403 });

  try {
    const p = await prepare({ url: u, type: sp.get('type') || '', title: sp.get('title') || 'Vlowns Media', sourceUrl: sp.get('src') || undefined });
    let target;
    try { target = new URL(p.url); } catch { return Response.json({ error: 'Tautan unduhan rusak.' }, { status: 502 }); }
    if (!/^https?:$/.test(target.protocol) || isPrivateHost(target.hostname)) return Response.json({ error: 'Tautan diblokir.' }, { status: 400 });

    const up = await fetch(target, { headers: p.headers, redirect: 'follow' });
    if (!up.ok || !up.body) return Response.json({ error: 'Server sumber membalas ' + up.status }, { status: 502 });

    const h = new Headers();
    h.set('Content-Type', up.headers.get('content-type')?.startsWith('text/') ? MIME[p.ext] || 'application/octet-stream' : up.headers.get('content-type') || MIME[p.ext] || 'application/octet-stream');
    const len = up.headers.get('content-length');
    if (len) h.set('Content-Length', len);
    const ascii = p.fileName.replace(/[^\x20-\x7e]+/g, '_').replace(/["\\]/g, '_');
    h.set('Content-Disposition', `${sp.get('inline') ? 'inline' : 'attachment'}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(p.fileName)}`);
    h.set('X-File-Name', encodeURIComponent(p.fileName));
    h.set('Access-Control-Expose-Headers', 'X-File-Name, Content-Length');
    h.set('Cache-Control', 'no-store');
    return new Response(up.body, { headers: h });
  } catch (e) {
    return Response.json({ error: String(e?.message || e) }, { status: 502 });
  }
}
