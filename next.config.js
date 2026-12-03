/** @type {import('next').NextConfig} */
module.exports = {
  // mesin download (lib/engine) membaca bundle.js dari disk saat berjalan di server
  experimental: {
    outputFileTracingIncludes: {
      '/api/**': ['./lib/engine/**/*'],
    },
  },
};
