import { analyze } from '../../../lib/engine-server.js';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// pembatas sederhana per IP (per instance), supaya mesin tidak dipakai berlebihan
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 20;
}

export async function GET(req) {
  const ip = (req.headers.get('x-forwarded-for') || 'x').split(',')[0].trim();
  if (limited(ip)) return Response.json({ status: false, message: 'Terlalu banyak permintaan, coba lagi sebentar.' }, { status: 429 });

  const url = new URL(req.url).searchParams.get('url') || '';
  if (!/^https?:\/\//i.test(url) || url.length > 2000) {
    return Response.json({ status: false, message: 'Tautan tidak valid.' }, { status: 400 });
  }
  try {
    const res = await analyze(url.trim());
    return Response.json(res, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return Response.json({ status: false, message: String(e?.message || e) }, { status: 500 });
  }
}
