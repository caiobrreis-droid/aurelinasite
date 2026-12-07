'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { Arrow, Calendar, Check, Doc, People, Shield } from '../icons';

export const APP_URL = 'https://app-aurelina-production.up.railway.app/app';

type Sistema = 'android' | 'iphone';

const Compartilhar = () => (
  <svg viewBox="0 0 24 24" className="inline-ico" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Mais = () => (
  <svg viewBox="0 0 24 24" className="inline-ico" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
);
const Pontos = () => (
  <svg viewBox="0 0 24 24" className="inline-ico" aria-hidden="true"><circle cx="12" cy="5" r="2" fill="currentColor" /><circle cx="12" cy="12" r="2" fill="currentColor" /><circle cx="12" cy="19" r="2" fill="currentColor" /></svg>
);

const PASSOS: Record<Sistema, { titulo: string; texto: React.ReactNode }[]> = {
  android: [
    { titulo: 'Abra o app no Chrome', texto: <>Toque no botão <b>Abrir o app</b> aqui nesta página. Ele abre no navegador <b>Chrome</b>.</> },
    { titulo: 'Toque em “Instalar agora”', texto: <>Na tela inicial do app aparece o cartão <b>Instale o app no seu celular</b>. Toque em <b>Instalar agora</b>.</> },
    { titulo: 'Ou use o menu do Chrome', texto: <>Se o cartão não aparecer, toque nos <b>três pontinhos</b> <Pontos /> no canto de cima e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</> },
    { titulo: 'Pronto!', texto: <>Confirme em <b>Instalar</b>. O ícone da Aurelina aparece na tela do seu celular, como qualquer aplicativo.</> },
  ],
  iphone: [
    { titulo: 'Abra o app no Safari', texto: <>Toque no botão <b>Abrir o app</b> aqui nesta página. No iPhone, use o navegador <b>Safari</b>.</> },
    { titulo: 'Toque em Compartilhar', texto: <>Na barra de baixo do Safari, toque no botão <b>Compartilhar</b> <Compartilhar /> (o quadrado com a seta para cima).</> },
    { titulo: 'Adicionar à Tela de Início', texto: <>Role a lista para baixo e toque em <b>Adicionar à Tela de Início</b> <Mais />.</> },
    { titulo: 'Pronto!', texto: <>Toque em <b>Adicionar</b>, no canto de cima. O ícone da Aurelina aparece na tela do seu iPhone.</> },
  ],
};

const RECURSOS = [
  { Icon: People, titulo: 'Fala, Comunidade', texto: 'Registre demandas do seu bairro ou comunidade e acompanhe pelo protocolo.' },
  { Icon: Doc, titulo: 'Indicações e leis', texto: 'Acompanhe os projetos e indicações da deputada direto do SAPL da Assembleia.' },
  { Icon: Calendar, titulo: 'Agenda', texto: 'Saiba quando o Gabinete Itinerante vai passar no seu município.' },
  { Icon: Shield, titulo: 'Guia de serviços', texto: 'Os serviços públicos de Roraima reunidos em um só lugar.' },
];

const nada = () => () => {};
function detectarSistema(): Sistema {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  return ios ? 'iphone' : 'android';
}

export default function Guia() {
  const [escolhido, setSistema] = useState<Sistema | null>(null);
  const detectado = useSyncExternalStore(nada, detectarSistema, () => 'android' as Sistema);
  const sistema = escolhido ?? detectado;

  return (
    <main className="baixe">
      <header className="baixe-top">
        <Link className="baixe-marca" href="/" aria-label="Voltar para o site">
          <strong>AURELINA</strong><span>MEDEIROS</span>
        </Link>
        <Link className="baixe-voltar" href="/">← Voltar ao site</Link>
      </header>

      <section className="baixe-hero">
        <div className="baixe-hero-txt">
          <p className="baixe-kicker">Grátis · Android e iPhone · Sem loja de aplicativos</p>
          <h1>Baixe o <em>App Aurelina</em></h1>
          <p className="baixe-lead">O mandato da deputada Aurelina Medeiros na palma da sua mão. Instale em menos de um minuto, siga o passo a passo abaixo.</p>
          <div className="baixe-ctas">
            <a className="baixe-btn" href={`${APP_URL}?origem=site`}>Abrir o app <Arrow className="ico" /></a>
            <a className="baixe-btn baixe-btn-ghost" href="#como-instalar">Como instalar</a>
          </div>
        </div>

        <div className="baixe-fone" aria-hidden="true">
          <div className="fone">
            <div className="fone-tela">
              <img src="/icons/aurelina-v2-192.png" alt="" width={84} height={84} />
              <strong>Aurelina</strong>
              <small>Fala, Comunidade</small>
            </div>
          </div>
          <div className="baixe-qr">
            <img src="/qr-app.svg" alt="" width={124} height={124} />
            <span>Aponte a câmera do celular para abrir o app</span>
          </div>
        </div>
      </section>

      <section className="baixe-recursos" aria-label="O que tem no app">
        {RECURSOS.map(({ Icon, titulo, texto }) => (
          <article key={titulo}>
            <span className="rec-ico"><Icon className="ico" /></span>
            <h2>{titulo}</h2>
            <p>{texto}</p>
          </article>
        ))}
      </section>

      <section id="como-instalar" className="baixe-passos" aria-labelledby="passos-titulo">
        <h2 id="passos-titulo">Como instalar no seu celular</h2>
        <div className="sistemas" role="tablist" aria-label="Escolha o seu celular">
          <button type="button" role="tab" aria-selected={sistema === 'android'} className={sistema === 'android' ? 'on' : ''} onClick={() => setSistema('android')}>Android</button>
          <button type="button" role="tab" aria-selected={sistema === 'iphone'} className={sistema === 'iphone' ? 'on' : ''} onClick={() => setSistema('iphone')}>iPhone</button>
        </div>

        <ol className="lista-passos" key={sistema}>
          {PASSOS[sistema].map((p, i) => (
            <li key={p.titulo} style={{ animationDelay: `${i * 0.06}s` }}>
              <span className="num">{i === PASSOS[sistema].length - 1 ? <Check className="ico" /> : i + 1}</span>
              <div>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <a className="baixe-btn baixe-btn-center" href={`${APP_URL}?origem=site`}>Abrir o app agora <Arrow className="ico" /></a>
      </section>

      <section className="baixe-faq" aria-label="Dúvidas frequentes">
        <details><summary>Preciso pagar ou ir na Play Store / App Store?</summary><p>Não. O app é gratuito e instala direto pelo navegador, sem passar por loja.</p></details>
        <details><summary>Ocupa muito espaço no celular?</summary><p>Quase nada: ocupa bem menos que um aplicativo comum e se atualiza sozinho.</p></details>
        <details><summary>Funciona sem internet?</summary><p>Sim. Depois de instalado, o app abre mesmo sem sinal. Para enviar uma demanda nova, é preciso estar conectado.</p></details>
      </section>

      <footer className="baixe-rodape">
        <Link href="/">portalaurelinamedeiros.com.br</Link>
      </footer>
    </main>
  );
}
