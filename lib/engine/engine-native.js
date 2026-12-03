// Vlown's download engine.
//
// Glue between the Vlown's page (public/index.html) and the download pipeline taken
// from Mori (scrapers -> resolver -> Capacitor Filesystem -> native foreground service).
// The page talks to this file only through window.VlownsEngine.
import {
  scrapeTikTok, setTikTokSource,
  scrapeInstagram, setInstagramSource,
  scrapeYouTube, setYouTubeSource,
  scrapeTwitter, setTwitterSource,
  scrapeSpotify, setSpotifySource,
  scrapePinterest,
  scrapeAppleMusic,
  scrapeFacebook,
  scrapeRedNote,
  scrapeDouyin,
  scrapeBilibili,
  scrapeThreads,
  scrapeBandcamp,
  scrapePixiv,
  scrapeReddit,
  scrapeTeraBox,
} from "./scrapers/index.js";


// Scrapers that can ask "which server?" (result.requireSource). Mori shows a dialog; here we
// just try server 1 and fall back to server 2 so the user never has to pick.
const SOURCED = {
  tiktok: { set: setTikTokSource, scrape: scrapeTikTok, servers: ["tiktokio", "tikdownloader"] },
  instagram: { set: setInstagramSource, scrape: scrapeInstagram, servers: ["indown", "savevid"] },
  youtube: { set: setYouTubeSource, scrape: scrapeYouTube, servers: ["gg", "mobi"] },
  twitter: { set: setTwitterSource, scrape: scrapeTwitter, servers: ["tvd", "savetwt"] },
  spotify: { set: setSpotifySource, scrape: scrapeSpotify, servers: ["spotidown", "soundloaders"] },
};

const PLAIN = {
  pinterest: scrapePinterest,
  applemusic: scrapeAppleMusic,
  facebook: scrapeFacebook,
  rednote: scrapeRedNote,
  douyin: scrapeDouyin,
  bilibili: scrapeBilibili,
  threads: scrapeThreads,
  bandcamp: scrapeBandcamp,
  pixiv: scrapePixiv,
  reddit: scrapeReddit,
  terabox: scrapeTeraBox,
};

export function detectPlatform(url) {
  const u = String(url || "");
  if (/tiktok\.com|tt\.site/i.test(u)) return "tiktok";
  if (/instagram\.com|instagr\.am/i.test(u)) return "instagram";
  if (/youtube\.com|youtu\.be/i.test(u)) return "youtube";
  if (/twitter\.com|(?:^|[/.])x\.com(?:[/?#:]|$)|fixupx\.com|fxtwitter\.com|vxtwitter\.com/i.test(u)) return "twitter";
  if (/spotify\.com|spoti\.fi/i.test(u)) return "spotify";
  if (/pinterest\.|pin\.it/i.test(u)) return "pinterest";
  if (/music\.apple\.com/i.test(u)) return "applemusic";
  if (/facebook\.com|fb\.watch|fb\.com/i.test(u)) return "facebook";
  if (/xiaohongshu\.com|rednote\.com|xhslink\.(com|cn)/i.test(u)) return "rednote";
  if (/douyin\.com/i.test(u)) return "douyin";
  if (/bilibili\.(com|tv)|b23\.tv|bili\.im/i.test(u)) return "bilibili";
  if (/threads\.(net|com)/i.test(u)) return "threads";
  if (/bandcamp\.com/i.test(u)) return "bandcamp";
  if (/pixiv\.(net|me)/i.test(u)) return "pixiv";
  if (/reddit\.com|redd\.it/i.test(u)) return "reddit";
  if (/terabox|1024tera|nephobox|4funbox|mirrobox|momerybox|tibibox/i.test(u)) return "terabox";
  return null;
}

function normaliseYouTube(url) {
  const playlist = url.match(/[?&]list=([^"&?\/\s]+)/i);
  const video = url.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts|live)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i,
  );
  const isPlaylist = !!playlist?.[1] && (!video?.[1] || url.includes("/playlist"));
  return { isPlaylist, url: !isPlaylist && video?.[1] ? `https://www.youtube.com/watch?v=${video[1]}` : url };
}

const failed = (r) => !r || r.status === false || (r.status !== true && !r.result);

/** Resolve a link to { status, result:{ title, thumbnail, downloads:[{type,url,quality?}] } }. */
export async function analyze(rawUrl) {
  const url = String(rawUrl || "").trim();
  const platform = detectPlatform(url);
  if (!platform) return { status: false, message: "Platform belum didukung." };

  try {
    let data;
    if (SOURCED[platform]) {
      const { set, scrape } = SOURCED[platform];
      let servers = SOURCED[platform].servers.slice();
      let target = url;
      if (platform === "youtube") {
        const yt = normaliseYouTube(url);
        target = yt.url;
        // playlists only work on the first YouTube server
        if (yt.isPlaylist) servers = servers.slice(0, 1);
      }
      let last = null;
      for (const server of servers) {
        set(server);
        try {
          data = await scrape(target);
        } catch (e) {
          data = { status: false, message: e?.message || String(e) };
        }
        if (!failed(data) && !data.requireSource) break;
        last = data;
      }
      if (failed(data) || data.requireSource) data = last || data;
    } else {
      data = await PLAIN[platform](url);
    }

    if (!data) return { status: false, message: "Server tidak memberi respon." };
    if (data.requireSource) return { status: false, message: "Semua server sedang sibuk, coba lagi sebentar lagi." };
    if (!data.status) {
      const code = data.statusCode;
      let msg = data.message || "Gagal membaca tautan.";
      if (code === 403 || code === 429) msg = "IP terblokir sementara. Coba pakai data seluler atau VPN.";
      return { status: false, message: msg, platform };
    }
    const result = data.result || {};
    result.downloads = (result.downloads || []).filter((d) => d && d.url);
    if (!result.downloads.length) return { status: false, message: "Tidak ada file yang bisa diunduh dari tautan ini.", platform };
    result.sourceUrl = result.sourceUrl || url;
    return { status: true, result, platform };
  } catch (e) {
    console.error("[Vlowns] analyze failed", e);
    const m = String(e?.message || e);
    if (/timed out|timeout/i.test(m)) return { status: false, message: "Server terlalu lama merespon (timeout). Coba lagi.", platform };
    if (/Failed to fetch|NetworkError|net::ERR_/i.test(m)) return { status: false, message: "Koneksi bermasalah. Periksa internet kamu.", platform };
    return { status: false, message: m, platform };
  }
}

/** Kind of one download option, used for sorting / picking the default. */
export function kindOf(dl) {
  const t = `${dl.type || ""} ${dl.quality || ""}`;
  if (/photo|image|jpe?g|png|webp|gambar/i.test(t)) return "image";
  if (/audio|mp3|m4a|wav|flac|\d+\s*kbps/i.test(t)) return "audio";
  return "video";
}


import { resolveExtension, sanitizeTitle, generateFileName, detectPlatformFolder } from "./downloader/filename.js";
import { needsAsyncResolving, resolveDownloadUrl } from "./downloader/resolver.js";
import { cleanDownloadUrl, buildDownloadHeaders } from "./downloader/headers.js";

// ---- bridge to Kotlin (window.VlownsHost is a @JavascriptInterface object) -------------------
const host = () => window.VlownsHost;
const cancelled = new Set();

async function analyzeToHost(url, reqId) {
  let res;
  try {
    res = await analyze(url);
  } catch (e) {
    res = { status: false, message: String(e?.message || e) };
  }
  if (res?.result) {
    // tell Kotlin what kind each option is so it can sort / pick defaults without re-implementing the regexes
    res.result.downloads = res.result.downloads.map((d) => ({ ...d, kind: kindOf(d) }));
  }
  host().postResult(reqId, JSON.stringify(res));
}

/**
 * Everything Mori's startNativeDownload does BEFORE bytes are fetched: file name, output folder,
 * async link resolving (ytmp3 / Apple Music / ... polling), per-platform headers + cookies.
 * Kotlin then streams the resulting URL to disk.
 */
async function prepareToHost(dlJson, metaJson, reqId) {
  let out;
  try {
    const dl = JSON.parse(dlJson);
    const meta = JSON.parse(metaJson || "{}");
    const url = dl.url;
    const type = dl.type || "";
    const title = meta.title || "Vlowns Media";
    const sourceUrl = meta.sourceUrl || url;
    const ext = resolveExtension(type, url);
    const sanitized = sanitizeTitle(meta.trackTitle || title, type);
    let fileName = generateFileName(sanitized, ext, sourceUrl, url, type);
    const isAudio = /mp3|audio|128k|48k|m4a|wav|flac/i.test(type);

    let actual = url;
    if (needsAsyncResolving(url)) {
      const r = await resolveDownloadUrl({
        url,
        btn: null,
        updateProgress: (p, t) => host().postProgress(reqId, Math.round(p || 0), String(t || "")),
        checkCancelled: () => cancelled.has(reqId),
      });
      if (r.cancelled || cancelled.has(reqId)) throw new Error("Cancelled");
      actual = r.url;
    }
    actual = cleanDownloadUrl(actual);
    const headers = buildDownloadHeaders(actual, sourceUrl, url);
    out = { ok: true, url: actual, headers, fileName, ext, isAudio, platformFolder: detectPlatformFolder(sourceUrl, url) };
  } catch (e) {
    out = { ok: false, error: String(e?.message || e) };
  }
  host().postResult(reqId, JSON.stringify(out));
}

window.VlownsNative = {
  analyze: (url, reqId) => { analyzeToHost(url, reqId); },
  prepare: (dlJson, metaJson, reqId) => { prepareToHost(dlJson, metaJson, reqId); },
  cancel: (reqId) => { cancelled.add(reqId); },
  detectPlatform,
};
host()?.postReady?.();
