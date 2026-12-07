import type { Metadata } from 'next';
import Guia from './Guia';
import './baixe.css';

export const metadata: Metadata = {
  title: 'Baixe o app — Aurelina Medeiros',
  description: 'Instale o App Aurelina no seu celular: registre demandas da sua comunidade, acompanhe indicações e veja a agenda do Gabinete Itinerante.',
};

export default function BaixeOApp() {
  return <Guia />;
}
