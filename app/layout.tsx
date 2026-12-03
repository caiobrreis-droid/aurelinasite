import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aurelina Medeiros — Deputada Estadual',
  description: 'Experiência, trabalho e compromisso com o povo de Roraima.',
  openGraph: {
    title: 'Aurelina Medeiros — Deputada Estadual',
    description: 'A amiga de sempre. Experiência, trabalho e compromisso com o povo de Roraima.',
    images: ['/aurelina-layout-2026.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#001a4d',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,400..900;1,62..125,700..900&family=Manrope:wght@400;500;600;700;800&display=swap"
        />
        <link rel="preload" as="image" href="/images/hero-roraima.webp" type="image/webp" />
        <link rel="preload" as="image" href="/images/aurelina-foto.png" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body>{children}</body>
    </html>
  );
}
