# Vlown's (website)

Pengunduh video, musik, dan foto dari 14 platform. Next.js 14, siap deploy ke Vercel.
Tampilan soft brutalism, kontrol animasi dari sakuga-vfx (MIT), suara dari aura-clash-ui (MIT),
gerak dengan GSAP + ScrollTrigger + Lenis, font Metal Mania.

## Deploy
1. Upload folder ini ke repo GitHub (private), lalu Import di Vercel (Framework: Next.js). Tidak ada pengaturan wajib.
2. (Opsional) Environment Variable `DL_SECRET` berisi teks acak, supaya tautan unduhan hanya sah untuk situsmu sendiri.

## Cara kerja
- `app/api/analyze`: membaca tautan memakai mesin scraper Mori (`lib/engine`, GPLv3 coflyn) yang dijalankan di server.
- `app/api/dl`: mengambil file dari server sumber dengan header yang benar, lalu meneruskannya ke browser.
  Hanya tautan yang tadi dihasilkan `/api/analyze` (bertanda tangan) yang boleh diunduh.
- Spotify dan Apple Music tidak ada di versi website.

## Catatan
- Scraper bergantung pada situs pihak ketiga, jadi sebagian platform bisa berhenti bekerja kapan saja.
- Unduhan lewat server memakai kuota bandwidth Vercel kamu. File lebih dari 150 MB diunduh langsung oleh browser tanpa progress.
- Animasi splash (logo V) sengaja tidak ada di website, nanti dipakai di aplikasi.
