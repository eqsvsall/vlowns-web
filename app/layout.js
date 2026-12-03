import './globals.css';

export const metadata = {
  title: "Vlown's",
  description: 'Pengunduh video, musik, dan foto dari 14 platform. Tempel tautan, tekan Analyze, selesai.',
  icons: { icon: '/icons/vlowns_logo.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6f1e7' };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
