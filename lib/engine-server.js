// Mesin download Vlown's di sisi server (dipakai oleh app/api/*).
// Scraper dan resolver berasal dari Mori (GPLv3, coflyn), dipakai apa adanya di folder engine/.
import './node-shim.js';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { analyze as rawAnalyze, detectPlatform, kindOf } from './engine/engine-native.js';
import { resolveExtension, sanitizeTitle, generateFileName, detectPlatformFolder } from './engine/downloader/filename.js';
import { needsAsyncResolving, resolveDownloadUrl } from './engine/downloader/resolver.js';
import { cleanDownloadUrl, buildDownloadHeaders } from './engine/downloader/headers.js';

// Layanan streaming berDRM: tidak dibuat untuk versi website.
const BLOCKED = { spotify: 'Spotify', applemusic: 'Apple Music' };
export const SUPPORTED = ['tiktok', 'instagram', 'youtube', 'twitter', 'bilibili', 'douyin', 'rednote', 'threads', 'pinterest', 'facebook', 'bandcamp', 'pixiv', 'reddit', 'terabox'];

const SECRET = process.env.DL_SECRET || 'vlowns-dev-secret';
const sig = (u) => createHmac('sha256', SECRET).update(u).digest('hex').slice(0, 32);
export function verify(u, s) {
  try { const a = Buffer.from(sig(u)); const b = Buffer.from(String(s || '')); return a.length === b.length && timingSafeEqual(a, b); } catch { return false; }
}

export function isPrivateHost(h) {
  h = String(h).toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || h === '::1' || h === '[::1]') return true;
  const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return false;
  const [a, b] = [+m[1], +m[2]];
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

export async function analyze(url) {
  const platform = detectPlatform(url);
  if (BLOCKED[platform]) return { status: false, platform, message: `${BLOCKED[platform]} tidak didukung di versi website.` };
  const res = await rawAnalyze(url);
  if (res?.result?.downloads) {
    res.result.downloads = res.result.downloads.map((d) => ({ ...d, kind: kindOf(d), sig: sig(d.url) }));
  }
  return res;
}

/** Semua yang dikerjakan Mori sebelum byte diambil: nama file, resolve link berantai, header per-platform. */
export async function prepare({ url, type = '', title = 'Vlowns Media', sourceUrl }) {
  const src = sourceUrl || url;
  const ext = resolveExtension(type, url);
  const fileName = generateFileName(sanitizeTitle(title, type), ext, src, url, type);
  let actual = url;
  if (needsAsyncResolving(url)) {
    const r = await resolveDownloadUrl({ url, btn: null, updateProgress: () => {}, checkCancelled: () => false });
    if (r.cancelled) throw new Error('Dibatalkan');
    actual = r.url;
  }
  actual = cleanDownloadUrl(actual);
  return { url: actual, headers: buildDownloadHeaders(actual, src, url), fileName, ext, folder: detectPlatformFolder(src, url) };
}
