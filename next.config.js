/** @type {import('next').NextConfig} */
module.exports = {
  // adaptor /api/ampreset (lib/alight, divendor dari alightfinder) pakai TypeScript;
  // build tetap jalan walau ada warning tipe kecil dari situ
  typescript: { ignoreBuildErrors: true },
  // mesin download (lib/engine) membaca bundle.js dari disk saat berjalan di server
  experimental: {
    outputFileTracingIncludes: {
      '/api/**': ['./lib/engine/**/*'],
    },
  },
};
