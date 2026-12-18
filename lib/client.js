// Bahan bersama untuk sisi browser: daftar platform, teks (i18n), penyimpanan lokal.

export const PLATFORMS = [
  { id: 'tiktok', name: 'TikTok', re: /(^|\.)tiktok\.com$|(^|\.)tt\.site$/ },
  { id: 'instagram', name: 'Instagram', re: /(^|\.)(instagram\.com|instagr\.am)$/ },
  { id: 'youtube', name: 'YouTube', re: /(^|\.)(youtube\.com|youtu\.be)$/ },
  { id: 'twitter', name: 'Twitter', re: /(^|\.)(twitter\.com|x\.com|fixupx\.com|fxtwitter\.com|vxtwitter\.com)$/ },
  { id: 'bilibili', name: 'Bilibili', re: /(^|\.)(bilibili\.com|bilibili\.tv|b23\.tv|bili\.im)$/ },
  { id: 'douyin', name: 'Douyin', re: /(^|\.)(douyin\.com|iesdouyin\.com)$/ },
  { id: 'rednote', name: 'Rednote', re: /(^|\.)(xiaohongshu\.com|xhslink\.com|xhslink\.cn|rednote\.com)$/ },
  { id: 'threads', name: 'Threads', re: /(^|\.)(threads\.net|threads\.com)$/ },
  { id: 'pinterest', name: 'Pinterest', re: /(^|\.)(pinterest\.[a-z.]+|pin\.it)$/ },
  { id: 'facebook', name: 'Facebook', re: /(^|\.)(facebook\.com|fb\.watch|fb\.com)$/ },
  { id: 'bandcamp', name: 'Bandcamp', re: /(^|\.)bandcamp\.com$/ },
  { id: 'pixiv', name: 'Pixiv', re: /(^|\.)(pixiv\.net|pixiv\.me)$/ },
  { id: 'reddit', name: 'Reddit', re: /(^|\.)(reddit\.com|redd\.it)$/ },
  { id: 'terabox', name: 'Terabox', re: /(^|\.)(terabox\.com|1024terabox\.com|teraboxapp\.com|nephobox\.com|4funbox\.com|mirrobox\.com|momerybox\.com|tibibox\.com|1024tera\.com)$/ },
];
export const prettyPlatform = (id) => PLATFORMS.find((p) => p.id === String(id).toLowerCase())?.name || id;

export const extractUrl = (text) => (String(text).match(/https?:\/\/\S+/) || [String(text).trim()])[0];

export function detectPlatformFor(raw) {
  const v = String(raw || '').trim();
  if (!v) return null;
  let host = '';
  try { host = new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v).hostname.toLowerCase(); } catch { return null; }
  return PLATFORMS.find((p) => p.re.test(host)) || null;
}

/* ---------- teks ---------- */
export const LANGS = [
  ['en', 'English'], ['id', 'Bahasa Indonesia'], ['ja', '日本語'], ['ko', '한국어'], ['zh', '中文'],
  ['ar', 'العربية'], ['ru', 'Русский'], ['tl', 'Tagalog'], ['hi', 'हिन्दी'],
];

// kunci Vlown's -> kunci Mori (dipakai kalau bahasa bukan Indonesia / Inggris)
const MORI = {
  nav_history: 'nav-history', nav_settings: 'nav-settings', language: 'label-language', history_desc: 'history-desc',
  history_empty: 'history-empty', clear_all: 'btn-clear-all', settings_desc: 'settings-desc', analyze: 'btn-analyze',
  cancel: 'btn-cancel', clear: 'btn-clear', download_all: 'btn-download-all-title', task_cancelled: 'toast-download-cancelled',
  task_failed: 'toast-download-failed', clipboard_empty: 'toast-clipboard-empty',
};

// [indonesia, english]
export const OWN = {
  nav_home: ["Vlown's", "Vlown's"], nav_tools: ['Tools', 'Tools'], nav_history: ['History', 'History'], nav_settings: ['Settings', 'Settings'],
  tools_desc: ['Kumpulan tools kecil: generator gambar, downloader tambahan, stalker, Islami, komik, AI, dan lainnya.', 'A collection of small tools: image generators, extra downloaders, stalkers, Islamic tools, comics, AI, and more.'],
  eyebrow: ['Unduh dari mana saja', 'Download from anywhere'],
  h1a: ['paste.', 'paste.'], h1b: ['download.', 'download.'], h1c: ['selesai.', 'done.'],
  lead: ['Tempel tautan dari platform favoritmu, tekan Analyze, lalu simpan. Tanpa login, tanpa aplikasi tambahan, tanpa iklan.', 'Paste a link from your favourite platform, tap Analyze, then save it. No login, no extra apps, no ads.'],
  paste_hint: ['tempel tautan di sini', 'paste a link here'], paste: ['Tempel', 'Paste'], analyze: ['Analyze', 'Analyze'],
  auto_detect: ['auto-detect', 'auto-detect'],
  st_idle: ['siap, menunggu tautan', 'ready, waiting for a link'], st_busy: ['menganalisis…', 'analysing…'],
  st_found: ['tautan terbaca, pilih file di bawah', 'link read, pick a file below'], st_fail: ['gagal, coba lagi', 'failed, try again'],
  st_pick: ['tempel tautan dari ', 'paste a link from '],
  supported: ['Platform yang didukung', 'Supported platforms'],
  downloads: ['Unduhan', 'Downloads'], download: ['Unduh', 'Download'], download_all: ['Unduh semua', 'Download all'],
  play: ['Putar', 'Play'], close: ['Tutup', 'Close'],
  clear: ['Bersihkan', 'Clear'], cancel: ['Batal', 'Cancel'],
  st_prepare: ['Menyiapkan…', 'Preparing…'], st_running: ['Mengunduh', 'Downloading'],
  st_done: ['Selesai, cek folder unduhan', 'Done, check your downloads'],
  task_failed: ['Gagal', 'Failed'], clipboard_empty: ['Clipboard kosong', 'Clipboard is empty'], clip_denied: ['Izin clipboard ditolak', 'Clipboard permission denied'],
  kind_video: ['Video', 'Video'], kind_audio: ['Audio', 'Audio'], kind_image: ['Gambar', 'Image'],
  footer: ['Pengunduh video, musik, dan foto dari 14 platform. Gratis, cepat, dan tidak menghalangi jalanmu.', 'Video, music and photo downloader for 14 platforms. Free, fast and out of your way.'],
  disclaimer: ["Vlown's tidak berafiliasi dengan TikTok, Instagram, YouTube, atau merek lain yang disebut. Unduh hanya konten milikmu atau konten yang kamu punya izin untuk menyimpannya. Hormati hak cipta dan ketentuan tiap platform.", "Vlown's is not affiliated with TikTok, Instagram, YouTube or any other brand mentioned. Only download content that is yours or that you have permission to save. Respect copyright and each platform's terms."],
  history_desc: ['Tautan yang sudah kamu analisis di perangkat ini. Ketuk salah satu untuk memakainya lagi.', 'Links you analysed on this device. Tap one to use it again.'],
  history_empty: ['Belum ada riwayat.', 'No history yet.'], clear_all: ['Hapus semua', 'Clear all'], del: ['Hapus', 'Delete'],
  settings_desc: ['Pengaturan tersimpan di perangkat ini.', 'Settings are saved on this device.'],
  quality: ['Kualitas video', 'Video quality'], quality_sub: ['Dipakai untuk format MP4.', 'Used for MP4 files.'],
  format: ['Format utama', 'Main format'], format_sub: ['Format yang dipilih lebih dulu.', 'Format that is listed first.'],
  keep: ['Simpan riwayat', 'Keep history'], keep_sub: ['Matikan kalau tautan tidak perlu diingat.', 'Turn off if links need not be remembered.'],
  sound: ['Suara', 'Sound'], sound_sub: ['Efek suara kecil saat menekan tombol.', 'Small sound effects on buttons.'],
  language: ['Language', 'Language'], about: ['About', 'About'],
  about_text: ["Vlown's adalah pengunduh video, musik, dan foto dari 14 platform. Gratis, cepat, tanpa login dan tanpa iklan. Hasil unduhan masuk ke folder unduhan di perangkatmu.", "Vlown's downloads video, music and photos from 14 platforms. Free, fast, no login and no ads. Files go to your device's downloads folder."],
  version: ['Versi', 'Version'],
  privacy: ['Keamanan & Privasi', 'Security & Privacy'],
  privacy_h: ['Aman dipakai. Tanpa kompromi.', 'Safe to use. No compromise.'],
  privacy_p: ["Vlown's dibuat supaya kamu tidak perlu menyerahkan apa pun selain tautan yang mau diunduh.", "Vlown's is built so you never hand over anything except the link you want to download."],
  chip1: ['Tanpa login', 'No login'], chip2: ['Tanpa iklan', 'No ads'], chip3: ['Riwayat lokal', 'Local history'], chip4: ['Hapus kapan saja', 'Delete anytime'],
  pv1t: ['Tanpa akun', 'No account'], pv1p: ['Tidak ada pendaftaran, email, atau kata sandi. Buka, tempel, unduh.', 'No sign-up, email or password. Open, paste, download.'],
  pv2t: ['Riwayat tetap lokal', 'History stays local'], pv2p: ['Daftar tautanmu disimpan di perangkat ini saja dan bisa dikosongkan dari tab History.', 'Your link list lives on this device only and can be emptied from the History tab.'],
  pv3t: ['Tanpa iklan', 'No ads'], pv3p: ['Tidak ada banner, popup, atau pengalihan. Hanya kolom tautan dan tombolnya.', 'No banners, popups or redirects. Just the link field and its button.'],
  start_h: ['Mulai sekarang', 'Start now'], start_p: ['Satu tautan, satu tombol, selesai.', 'One link, one button, done.'],
  developed: ['Developed', 'Developed'], find_dev: ['Temukan Developer', 'Find the developer'],
  explore: ['Jelajah', 'Explore'], platform: ['Platform', 'Platform'],
  err_network: ['Koneksi bermasalah. Coba lagi.', 'Connection problem. Try again.'],
  too_big: ['File besar, diunduh langsung oleh browser', 'Large file, the browser will download it'],
};

let lang = 'id';
let mori = {};
export async function setLang(code) {
  lang = code;
  mori = {};
  if (code !== 'id' && code !== 'en') {
    try { mori = await (await fetch(`/i18n/${code}.json`)).json(); } catch {}
  }
}
export function t(key) {
  const pair = OWN[key];
  if (lang === 'id') return pair ? pair[0] : key;
  if (lang === 'en') return pair ? pair[1] : key;
  const mk = MORI[key];
  if (mk && mori[mk]) return mori[mk];
  return pair ? pair[1] : key;
}

/* ---------- penyimpanan ---------- */
export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
export const KH = 'vlowns_history_v1';
export const KS = 'vlowns_settings_v1';
export const DEFAULTS = { quality: 720, format: 'video', keep: true, sound: true, lang: 'id' };

/* ---------- pilihan unduhan ---------- */
export const heightOf = (d) => { const m = `${d.quality || ''} ${d.type || ''}`.match(/(\d{3,4})\s*p/i); return m ? +m[1] : 0; };
const ORDER = { video: ['video', 'audio', 'image'], audio: ['audio', 'video', 'image'], image: ['image', 'video', 'audio'] };
export function sortOptions(list, s) {
  const ord = ORDER[s.format] || ORDER.video;
  return [...list].sort((a, b) => {
    const k = ord.indexOf(a.kind) - ord.indexOf(b.kind);
    if (k) return k;
    if (a.kind === 'video') {
      const da = heightOf(a) ? Math.abs(heightOf(a) - s.quality) : 9999;
      const db = heightOf(b) ? Math.abs(heightOf(b) - s.quality) : 9999;
      return da - db;
    }
    return 0;
  });
}
export const optLabel = (d) => {
  const base = t('kind_' + d.kind);
  const q = d.quality || (d.type && d.type.length < 24 ? d.type : '');
  return q ? `${base} ${q}` : base;
};
export const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
