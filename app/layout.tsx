import type { Metadata } from 'next';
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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}

