import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kisah Hangat di Tengah Hujan',
  description: 'Adegan sinematik anak kucing kecil berteduh saat hujan, dilindungi induknya.',
  openGraph: {
    title: 'Kisah Hangat di Tengah Hujan',
    description: 'Suasana sinematik, tetesan hujan slow-motion, warna soft warm, nuansa emosional.',
    type: 'website'
  },
  icons: {
    icon: '/favicon.svg'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
