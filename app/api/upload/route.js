// Backend untuk tool "Uploader" di /tools. Logikanya sama kayak eqsvsall/uploader
// (proxy ke Gofile, limit 4.5 MB karena jalan di Vercel serverless function, tolak
// tipe file berbahaya) — dipakai langsung di sini biar satu origin sama halaman tools.
export const runtime = 'nodejs';

const MAX_SIZE = 4.5 * 1024 * 1024;
const BLOCKED_EXT = /\.(exe|msi|bat|cmd|com|scr|vbs|vbe|ps1|psm1|dll|sys|lnk|hta|jar|jse|wsf|wsh|cpl|gadget|msc|reg)$/i;

const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const window = 10 * 60 * 1000;
  const arr = (hits.get(ip) || []).filter((ts) => now - ts < window);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 20;
}

export async function POST(req) {
  const ip = (req.headers.get('x-forwarded-for') || 'anon').split(',')[0].trim();
  try {
    if (rateLimited(ip)) {
      return Response.json({ error: 'Terlalu banyak upload, coba lagi 10 menit lagi.' }, { status: 429 });
    }
    const form = await req.formData();
    const file = form.get('files[]') || form.get('file');
    if (!file || typeof file === 'string') {
      return Response.json({ error: 'Berkas tidak ditemukan.' }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return Response.json({ error: 'Berkas lebih dari 4.5 MB.' }, { status: 400 });
    }
    if (BLOCKED_EXT.test(file.name || '')) {
      return Response.json({ error: 'Tipe berkas ini tidak diizinkan.' }, { status: 400 });
    }

    const serverRes = await fetch('https://api.gofile.io/servers');
    const serverJson = await serverRes.json();
    if (serverJson.status !== 'ok' || !serverJson.data?.servers?.length) {
      throw new Error('Gagal menghubungi server Gofile.');
    }
    const server = serverJson.data.servers[0].name;

    const upstream = new FormData();
    upstream.append('file', file, file.name || 'file');
    const uploadRes = await fetch(`https://${server}.gofile.io/contents/uploadfile`, {
      method: 'POST',
      body: upstream,
    });
    const data = await uploadRes.json();
    if (data.status !== 'ok' || !data.data?.downloadPage) {
      throw new Error('Upload ke Gofile gagal.');
    }

    return Response.json({
      success: true,
      files: [{ url: data.data.downloadPage, mime: '', name: file.name, size: file.size }],
    });
  } catch (e) {
    return Response.json({ error: e.message || 'Upload gagal.' }, { status: 500 });
  }
}
