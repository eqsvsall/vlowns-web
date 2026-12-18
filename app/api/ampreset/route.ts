// Adaptor lokal buat tool "AM Preset" di /tools. Logika pencarian link preset Alight
// Motion dari link TikTok VT dipakai apa adanya dari eqsvsall/alightfinder (lib/alight/*,
// divendor tanpa diubah), cuma dibentuk ulang biar cocok sama parser P.amp di tools/index.html.
import { NextRequest, NextResponse } from 'next/server';
import { parseTiktokVtUrl } from '../../../lib/alight/preset-filter';
import { getTrendingSeedVtEntries } from '../../../lib/alight/preset-seed-data';
import { inspectTiktokVtUrlLive } from '../../../lib/alight/live-scraper';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const url = (req.nextUrl.searchParams.get('url') || '').trim();
  if (!url) {
    return NextResponse.json({ error: 'Link TikTok preset wajib diisi.' }, { status: 400 });
  }
  const parsed = parseTiktokVtUrl(url);
  if (!parsed.isTiktokUrl) {
    return NextResponse.json({ error: 'Link ini bukan link TikTok yang valid.' }, { status: 400 });
  }
  try {
    const catalog = getTrendingSeedVtEntries();
    const inspection = await inspectTiktokVtUrlLive(url, catalog);
    if (!inspection.hasPresetLinks || !inspection.entries.length) {
      return NextResponse.json(
        { error: inspection.feedbackMessage || 'Tidak ada link preset Alight Motion di video ini.' },
        { status: 404 },
      );
    }
    const entry = inspection.entries[0];
    const presets = entry.links.map((l) =>
      l.type === 'xml_drive'
        ? { type: 'xml', commenter: l.groupName || l.label || '-', download: l.url }
        : { type: 'link', commenter: l.groupName || l.label || '-', url: l.url },
    );
    return NextResponse.json({
      author: { username: (entry.creatorHandle || inspection.vtMeta?.creatorHandle || '').replace(/^@/, '') },
      video: {
        description: entry.vtTitle || inspection.vtMeta?.vtTitle || '',
        cover: '',
        views: entry.viewsCount ?? '',
        likes: entry.likesCount ?? '',
        comments: entry.commentsCount ?? '',
      },
      total: presets.length,
      presets,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Gagal memproses link.' },
      { status: 500 },
    );
  }
}
