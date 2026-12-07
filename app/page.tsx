'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import materiasData from './materias.json';
import HeroBackdrop from './HeroBackdrop';
import AppPhone from './AppPhone';
import { buscarSapl, type Dados } from './sapl';
import {
  Arrow, ArrowUpRight, Bulb, Calendar, Cap, Check, Doc, Facebook, Hands, Heart, Instagram,
  Leaf, People, Road, Scale, Search, Shield, Star, Whatsapp, Youtube,
} from './icons';

const INSTAGRAM = 'https://www.instagram.com/aurelinamedeirosoficial/';
const FACEBOOK = 'https://www.facebook.com/AURELINAMEDEIROSOFICIAL';
const YOUTUBE = 'https://www.youtube.com/@AURELINAMEDEIROSOFICIAL';
const WHATSAPP = 'https://wa.me/?text=Ol%C3%A1%2C%20Aurelina!';

const NAV = [
  { label: 'Início', href: '#inicio' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Bandeiras', href: '#bandeiras' },
  { label: 'Atuação', href: '#atuacao' },
  { label: 'Contato', href: '#contato' },
];

const PILARES = [
  { icon: People, tone: 'blue', title: 'Trabalho que faz a diferença', text: 'Atuação presente e comprometida com quem mais precisa.' },
  { icon: Heart, tone: 'green', title: 'Saúde de qualidade', text: 'Mais acesso, estrutura e cuidado para todos os roraimenses.' },
  { icon: Cap, tone: 'gold', title: 'Educação para todos', text: 'Investir no futuro é garantir oportunidades e transformação.' },
  { icon: Shield, tone: 'blue', title: 'Segurança e cidadania', text: 'Mais proteção, respeito e apoio às famílias de Roraima.' },
  { icon: Leaf, tone: 'green', title: 'Desenvolvimento com responsabilidade', text: 'Geração de emprego, renda e oportunidades em todo o estado.' },
];

const TEMAS = [
  { key: 'saude', label: 'Saúde', icon: Heart, tone: 'blue', photo: 'saude', terms: ['saude', 'hospital', 'medic', 'ubs', 'enferm'] },
  { key: 'educacao', label: 'Educação', icon: Cap, tone: 'green', photo: 'educacao', terms: ['educa', 'escola', 'ensino', 'professor', 'aluno'] },
  { key: 'social', label: 'Social', icon: Hands, tone: 'gold', photo: 'social', terms: ['social', 'assistencia', 'mulher', 'idos', 'crianca', 'deficien', 'familia', 'indigena'] },
  { key: 'infra', label: 'Infraestrutura', icon: Road, tone: 'blue', photo: 'infra', terms: ['ponte', 'estrada', 'vicina', 'asfalt', 'pavimenta', 'bueiro'] },
  { key: 'agro', label: 'Agricultura familiar', icon: Leaf, tone: 'green', photo: 'agro', terms: ['agric', 'produtor', 'rural', 'assentamento', 'pesca'] },
] as const;

type TemaKey = (typeof TEMAS)[number]['key'] | 'TODOS';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const fmt = (n: number) => n.toLocaleString('pt-BR');
const indexar = (d: Dados) => d.materias.map((m) => ({ ...m, _t: norm(`${m.tipo} ${m.numero} ${m.ano} ${m.ementa}`) }));
const ATUALIZA_MS = 5 * 60 * 1000; // busca dados novos do SAPL a cada 5 minutos
const matchTema = (texto: string, tema: TemaKey) => tema === 'TODOS' || TEMAS.find((t) => t.key === tema)!.terms.some((term) => texto.includes(term));

export default function Home() {
  const [message, setMessage] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('#inicio');
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState<'TODOS' | 'PL' | 'IND'>('TODOS');
  const [tema, setTema] = useState<TemaKey>('TODOS');
  const [situacao, setSituacao] = useState<'TODOS' | 'APROVADOS' | 'LEI'>('TODOS');
  const [ano, setAno] = useState('TODOS');
  const [ordenacao, setOrdenacao] = useState('RECENTES');
  const [limite, setLimite] = useState(12);
  const heroRef = useRef<HTMLElement>(null);
  const [dados, setDados] = useState<Dados>(materiasData);
  const materiasIndex = useMemo(() => indexar(dados), [dados]);

  // Dados ao vivo do SAPL (o JSON empacotado aparece até a resposta chegar)
  useEffect(() => {
    let vivo = true;
    const carregar = async () => {
      try {
        const novo = await buscarSapl(materiasData);
        if (vivo) setDados(novo);
      } catch { /* mantém os dados atuais */ }
    };
    carregar();
    const id = window.setInterval(carregar, ATUALIZA_MS);
    const aoVoltar = () => { if (document.visibilityState === 'visible') carregar(); };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => { vivo = false; window.clearInterval(id); document.removeEventListener('visibilitychange', aoVoltar); };
  }, []);

  // Contadores que já terminaram a animação acompanham os números novos
  useEffect(() => {
    document.querySelectorAll<HTMLElement>('[data-count][data-done]').forEach((el) => { el.textContent = fmt(Number(el.dataset.count)); });
  }, [dados]);

  const totalLeis = useMemo(() => dados.materias.filter((m) => m.lei).length, [dados]);
  const anos = useMemo(() => [...new Set(dados.materias.map((m) => m.ano))].sort((a, b) => b - a), [dados]);
  const contagemTemas = useMemo(
    () => Object.fromEntries(TEMAS.map((t) => [t.key, materiasIndex.filter((m) => matchTema(m._t, t.key)).length])),
    [materiasIndex],
  );

  const materiasFiltradas = useMemo(() => {
    const termo = norm(busca.trim());
    const lista = materiasIndex.filter((m) =>
      (tipo === 'TODOS' || m.tipo === tipo)
      && (situacao === 'TODOS' || (situacao === 'LEI' ? Boolean(m.lei) : m.aprovado))
      && (ano === 'TODOS' || m.ano === Number(ano))
      && matchTema(m._t, tema)
      && (!termo || m._t.includes(termo)));
    return lista.sort((a, b) => {
      if (ordenacao === 'ANTIGAS') return a.dataApresentacao.localeCompare(b.dataApresentacao) || a.numero - b.numero;
      if (ordenacao === 'NUMERO') return a.numero - b.numero || b.ano - a.ano;
      return b.dataApresentacao.localeCompare(a.dataApresentacao) || b.numero - a.numero;
    });
  }, [ano, busca, materiasIndex, ordenacao, situacao, tipo, tema]);

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setMessage('Cadastro realizado! Obrigada por fazer parte dessa causa.');
    window.setTimeout(() => setMessage(''), 4200);
  }

  function verAprovados() {
    setSituacao('APROVADOS');
    setTipo('TODOS');
    setTema('TODOS');
    setBusca('');
    setLimite(12);
    document.getElementById('materias')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function abrirTema(key: TemaKey) {
    setTema(key);
    setBusca('');
    setLimite(12);
    document.getElementById('materias')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const cleanups: Array<() => void> = [];

    // Progresso de rolagem + estado do header + parallax vertical do hero
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty('--progress', String(max > 0 ? window.scrollY / max : 0));
        root.style.setProperty('--sy', String(Math.min(window.scrollY / window.innerHeight, 1.5)));
        root.classList.toggle('is-scrolled', window.scrollY > 24);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onScroll));

    // Revelação ao rolar
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); reveal.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));
    cleanups.push(() => reveal.disconnect());

    // Contadores animados
    const counters = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        counters.unobserve(el);
        if (reduce) { el.textContent = fmt(Number(el.dataset.count)); el.dataset.done = '1'; return; }
        const t0 = performance.now();
        const dur = 1800;
        const step = (t: number) => {
          const p = Math.min((t - t0) / dur, 1);
          el.textContent = fmt(Math.round(Number(el.dataset.count) * (1 - Math.pow(1 - p, 4))));
          if (p < 1) requestAnimationFrame(step);
          else el.dataset.done = '1';
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach((el) => counters.observe(el));
    cleanups.push(() => counters.disconnect());

    // Seção ativa no menu
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(`#${e.target.id}`); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    NAV.forEach((n) => { const el = document.querySelector(n.href); if (el) spy.observe(el); });
    cleanups.push(() => spy.disconnect());

    // Brilho que segue o cursor + botões magnéticos
    if (fine && !reduce) {
      const pm = (e: PointerEvent) => {
        const t = e.target as HTMLElement | null;
        const spot = t?.closest?.('.spot') as HTMLElement | null;
        if (spot) {
          const r = spot.getBoundingClientRect();
          spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
          spot.style.setProperty('--my', `${e.clientY - r.top}px`);
        }
        const mag = t?.closest?.('.magnetic') as HTMLElement | null;
        if (mag) {
          const r = mag.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
          const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
          mag.style.transform = `translate(${(dx * 10).toFixed(2)}px, ${(dy * 8).toFixed(2)}px)`;
        }
      };
      const out = (e: PointerEvent) => {
        const mag = (e.target as HTMLElement | null)?.closest?.('.magnetic') as HTMLElement | null;
        if (mag && !mag.contains(e.relatedTarget as Node)) mag.style.transform = '';
      };
      document.addEventListener('pointermove', pm, { passive: true });
      document.addEventListener('pointerout', out);
      cleanups.push(() => { document.removeEventListener('pointermove', pm); document.removeEventListener('pointerout', out); });
    }

    return () => { cleanups.forEach((fn) => fn()); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [menuOpen]);

  const atualizado = new Date(dados.generatedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const tipos = [
    { v: 'TODOS', l: 'Todas' },
    { v: 'PL', l: 'Projetos de Lei' },
    { v: 'IND', l: 'Indicações' },
  ] as const;

  return (
    <main className="site">
      <div className="progress" aria-hidden="true" />

      {/* ───────────── HEADER ───────────── */}
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#inicio" aria-label="Aurelina Medeiros — início">
            <small>DEPUTADA ESTADUAL</small>
            <strong>AURELINA</strong>
            <span>MEDEIROS</span>
          </a>
          <nav className="nav" aria-label="Navegação principal">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className={active === n.href ? 'is-active' : ''} aria-current={active === n.href ? 'true' : undefined}>{n.label}</a>
            ))}
          </nav>
          <div className="topbar-actions">
            <a className="btn btn-glass btn-sm magnetic btn-app" href="/baixe-o-app"><span>Baixe o app</span></a>
            <a className="btn btn-gold btn-sm magnetic" href={WHATSAPP} target="_blank" rel="noreferrer">
              <Whatsapp className="ico" /> <span>Fale com Aurelina</span>
            </a>
            <button className={`burger ${menuOpen ? 'is-open' : ''}`} type="button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="menu-mobile" onClick={() => setMenuOpen((v) => !v)}>
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <div id="menu-mobile" className={`sheet ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <nav aria-label="Menu">
          {NAV.map((n, i) => (
            <a key={n.href} href={n.href} tabIndex={menuOpen ? 0 : -1} style={{ transitionDelay: menuOpen ? `${0.08 + i * 0.05}s` : '0s' }} onClick={() => setMenuOpen(false)}>
              <i>0{i + 1}</i>{n.label}
            </a>
          ))}
          <a href="/baixe-o-app" tabIndex={menuOpen ? 0 : -1} style={{ transitionDelay: menuOpen ? `${0.08 + NAV.length * 0.05}s` : '0s' }}>
            <i>0{NAV.length + 1}</i>Baixe o app
          </a>
        </nav>
        <div className="sheet-socials">
          <a href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram" tabIndex={menuOpen ? 0 : -1}><Instagram /></a>
          <a href={FACEBOOK} target="_blank" rel="noreferrer" aria-label="Facebook" tabIndex={menuOpen ? 0 : -1}><Facebook /></a>
          <a href={YOUTUBE} target="_blank" rel="noreferrer" aria-label="YouTube" tabIndex={menuOpen ? 0 : -1}><Youtube /></a>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="WhatsApp" tabIndex={menuOpen ? 0 : -1}><Whatsapp /></a>
        </div>
      </div>

      {/* ───────────── HERO ───────────── */}
      <section id="inicio" ref={heroRef} className="hero" aria-labelledby="hero-title">
        <HeroBackdrop />

        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker reveal-up" style={{ animationDelay: '.1s' }}>
              Deputada Estadual <i aria-hidden="true" /> Roraima
            </p>
            <h1 id="hero-title" className="hero-title reveal-up" style={{ animationDelay: '.2s' }}>
              <span className="t1">A amiga de</span>
              <span className="t2">sempre.</span>
            </h1>
            <p className="hero-lead reveal-up" style={{ animationDelay: '.35s' }}>
              Experiência, trabalho e compromisso com o povo de Roraima — de Boa Vista a todos os municípios do estado.
            </p>
            <div className="hero-ctas reveal-up" style={{ animationDelay: '.45s' }}>
              <a className="btn btn-gold btn-lg magnetic" href="#atuacao">
                <span>Projetos e indicações</span> <Arrow className="ico ico-move" />
              </a>
              <a className="btn btn-glass btn-lg magnetic" href={INSTAGRAM} target="_blank" rel="noreferrer">
                <Instagram className="ico" /> <span>Acompanhe no Instagram</span>
              </a>
            </div>
            <ul className="hero-proof reveal-up" style={{ animationDelay: '.55s' }} aria-label="Destaques">
              <li><b>31</b><span>anos de<br />atuação</span></li>
              <li><b>{fmt(dados.totals.total)}</b><span>matérias<br />apresentadas</span></li>
              <li><b>{fmt(dados.totals.projetos)}</b><span>projetos<br />de lei</span></li>
            </ul>
          </div>

          <div className="hero-portrait reveal-zoom" style={{ animationDelay: '.25s' }}>
            <div className="halo" aria-hidden="true" />
            <div className="arch">
              <div className="arch-photo" role="img" aria-label="Foto oficial de Aurelina Medeiros sorrindo, de blazer branco, no plenário" />
            </div>
            <div className="nameplate" aria-hidden="true">
              <small>DEPUTADA ESTADUAL</small>
              <strong>AURELINA</strong>
              <span>MEDEIROS</span>
            </div>
          </div>
        </div>

        <div className="social-rail" aria-label="Redes sociais">
          <a href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram oficial"><Instagram /></a>
          <a href={FACEBOOK} target="_blank" rel="noreferrer" aria-label="Facebook oficial"><Facebook /></a>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Whatsapp /></a>
          <a href={YOUTUBE} target="_blank" rel="noreferrer" aria-label="YouTube oficial"><Youtube /></a>
        </div>

        <a className="scroll-cue" href="#sobre" aria-label="Rolar para conhecer Aurelina"><span /></a>
        <svg className="hero-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 C240 20 480 110 760 70 S1200 20 1440 60 V120 H0Z" fill="#ffd400" />
          <path d="M0 86 C260 44 520 124 780 86 S1220 44 1440 78 V120 H0Z" fill="#00a14b" />
          <path d="M0 100 C280 70 560 130 820 100 S1240 70 1440 96 V120 H0Z" fill="var(--ink)" />
        </svg>
      </section>

      {/* ───────────── FAIXA ───────────── */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="marquee-group">
              {['Saúde', 'Educação', 'Infraestrutura', 'Agricultura familiar', 'Cidadania', 'Desenvolvimento', 'Boa Vista', 'Interior', 'Roraima'].map((w) => (
                <span key={w}>{w}<Star className="mstar" /></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───────────── SOBRE / PILARES ───────────── */}
      <section id="sobre" className="block block-dark" aria-labelledby="sobre-title">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <p className="eyebrow">Compromisso</p>
            <h2 id="sobre-title">Trabalho que <em>faz a diferença</em> na vida de quem mais precisa.</h2>
            <p className="lead">
              Aurelina Medeiros trabalha todos os dias por um estado mais justo, humano e cheio de oportunidades.
              São anos de dedicação, escuta ativa e resultados que transformam vidas.
            </p>
          </div>

          <div className="pillars">
            {PILARES.map(({ icon: Icon, tone, title, text }, i) => (
              <article key={title} className={`pillar spot tone-${tone}`} data-reveal style={{ transitionDelay: `${i * 0.07}s` }}>
                <span className="pillar-num">0{i + 1}</span>
                <span className="pillar-ico"><Icon /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── BANDEIRAS ───────────── */}
      <section id="bandeiras" className="block block-flags" aria-labelledby="bandeiras-title">
        <div className="wrap">
          <div className="flags-head" data-reveal>
            <div>
              <p className="eyebrow">Minhas bandeiras</p>
              <h2 id="bandeiras-title">Por um Roraima <em>melhor para todos!</em></h2>
            </div>
            <p className="lead">Toque em uma bandeira e veja, em tempo real, as matérias apresentadas sobre o tema na Assembleia.</p>
          </div>

          <div className="flags">
            {TEMAS.map(({ key, label, icon: Icon, tone, photo }, i) => (
              <button key={key} type="button" className={`flag spot tone-${tone}`} data-reveal style={{ transitionDelay: `${i * 0.08}s` }} onClick={() => abrirTema(key)}>
                <span className={`flag-photo ph-${photo}`} aria-hidden="true" />
                <span className="flag-body">
                  <span className="flag-ico"><Icon /></span>
                  <span className="flag-label">{label}</span>
                  <span className="flag-count"><b>{fmt(contagemTemas[key])}</b> matérias</span>
                  <span className="flag-go">Ver matérias <Arrow className="ico" /></span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── ATUAÇÃO PARLAMENTAR ───────────── */}
      <section id="atuacao" className="block block-light" aria-labelledby="atuacao-title">
        <div className="wrap">
          <div className="atuacao-hero" data-reveal>
            <div className="atuacao-copy">
              <p className="eyebrow">Atuação parlamentar</p>
              <h2 id="atuacao-title">Projetos de Lei e Indicações</h2>
              <p className="lead">
                Acompanhe todas as matérias de autoria e coautoria da deputada Aurelina Medeiros registradas no
                Sistema de Apoio ao Processo Legislativo da Assembleia de Roraima.
              </p>
              <a className="btn btn-blue magnetic" href={dados.source} target="_blank" rel="noreferrer">
                <Doc className="ico" /> <span>Ver fonte oficial</span> <ArrowUpRight className="ico" />
              </a>
            </div>
            <div className="assembly" aria-hidden="true" />
          </div>

          <div className="stats" data-reveal>
            <div className="stat spot s-blue"><span className="stat-ico"><Doc /></span><p><strong data-count={dados.totals.total}>0</strong><b>Matérias</b><small>registradas</small></p></div>
            <div className="stat spot s-green"><span className="stat-ico"><Scale /></span><p><strong data-count={dados.totals.projetos}>0</strong><b>Projetos de Lei</b><small>apresentados</small></p></div>
            <div className="stat spot s-purple"><span className="stat-ico"><Bulb /></span><p><strong data-count={dados.totals.indicacoes}>0</strong><b>Indicações</b><small>realizadas</small></p></div>
            <button type="button" className="stat stat-aprovados spot" onClick={verAprovados}><span className="stat-ico"><Check /></span><p><strong data-count={dados.totals.aprovados}>0</strong><b>Projetos aprovados</b><small>ver todos →</small></p></button>
            <div className="stat spot s-gold"><span className="stat-ico"><Calendar /></span><p><strong data-count={31}>0</strong><b>Anos de atuação</b><small>dedicada a Roraima</small></p></div>
          </div>

          <div id="materias" className="explorer">
            <div className="filters">
              <label className="search">
                <span className="sr-only">Pesquisar matéria</span>
                <Search className="search-ico" />
                <input value={busca} onChange={(e) => { setBusca(e.target.value); setLimite(12); }} placeholder="Busque por tema, município, número ou palavra-chave" />
                {busca && <button type="button" className="clear" onClick={() => setBusca('')} aria-label="Limpar busca">×</button>}
              </label>
              <div className="segmented" role="radiogroup" aria-label="Tipo de matéria" style={{ '--i': tipos.findIndex((t) => t.v === tipo) } as React.CSSProperties}>
                <span className="seg-pill" aria-hidden="true" />
                {tipos.map((t) => (
                  <button key={t.v} type="button" role="radio" aria-checked={tipo === t.v} className={tipo === t.v ? 'is-on' : ''} onClick={() => { setTipo(t.v); setLimite(12); }}>{t.l}</button>
                ))}
              </div>
              <label className="select">
                <span className="sr-only">Ano da matéria</span>
                <select value={ano} onChange={(e) => { setAno(e.target.value); setLimite(12); }}>
                  <option value="TODOS">Todos os anos</option>
                  {anos.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </label>
            </div>

            <div className="chips" role="group" aria-label="Filtrar por tema">
              <button type="button" className={situacao === 'APROVADOS' ? 'chip chip-aprovados is-on' : 'chip chip-aprovados'} aria-pressed={situacao === 'APROVADOS'} onClick={() => { setSituacao((v) => (v === 'APROVADOS' ? 'TODOS' : 'APROVADOS')); setLimite(12); }}>
                <Star className="ico" /> Só aprovados <span className="chip-count">{fmt(dados.totals.aprovados)}</span>
              </button>
              <button type="button" className={situacao === 'LEI' ? 'chip chip-aprovados is-on' : 'chip chip-aprovados'} aria-pressed={situacao === 'LEI'} onClick={() => { setSituacao((v) => (v === 'LEI' ? 'TODOS' : 'LEI')); setLimite(12); }}>
                <Scale className="ico" /> Viraram lei <span className="chip-count">{fmt(totalLeis)}</span>
              </button>
              <span className="chips-sep" aria-hidden="true" />
              <button type="button" className={tema === 'TODOS' ? 'chip is-on' : 'chip'} aria-pressed={tema === 'TODOS'} onClick={() => { setTema('TODOS'); setLimite(12); }}>Todos os temas</button>
              {TEMAS.map(({ key, label, icon: Icon }) => (
                <button key={key} type="button" className={tema === key ? 'chip is-on' : 'chip'} aria-pressed={tema === key} onClick={() => { setTema(key); setLimite(12); }}>
                  <Icon className="ico" /> {label}
                </button>
              ))}
            </div>

            <div className="toolbar">
              <p aria-live="polite"><Doc className="ico" /> <strong>{fmt(materiasFiltradas.length)}</strong> matérias encontradas</p>
              <label className="sort">
                <span>Ordenar por</span>
                <select value={ordenacao} onChange={(e) => { setOrdenacao(e.target.value); setLimite(12); }}>
                  <option value="RECENTES">Mais recentes</option>
                  <option value="ANTIGAS">Mais antigas</option>
                  <option value="NUMERO">Número crescente</option>
                </select>
              </label>
            </div>

            <div className="grid" key={`${tipo}-${tema}-${ano}-${ordenacao}-${busca}-${situacao}`}>
              {materiasFiltradas.slice(0, limite).map((m, i) => (
                <article className={m.aprovado ? 'card spot is-aprovado' : 'card spot'} key={m.id} style={{ animationDelay: `${(i % 12) * 0.035}s` }}>
                  <div className="card-top">
                    <span className={`tag ${m.tipo === 'PL' ? 'is-pl' : 'is-ind'}`}>{m.tipo === 'PL' ? 'Projeto de Lei' : 'Indicação'}</span>
                    {m.aprovado
                      ? <span className="selo"><Check className="ico" /> {m.lei ? 'Virou lei' : 'Aprovado'}</span>
                      : <span className={`status ${m.emTramitacao ? 'is-live' : ''}`}>{m.emTramitacao ? 'Em tramitação' : 'Tramitação encerrada'}</span>}
                  </div>
                  <h3>{m.tipo === 'PL' ? 'Projeto de Lei' : 'Indicação'} nº {m.numero}/{m.ano}</h3>
                  <p>{m.ementa}</p>
                  {m.aprovado && (
                    <div className="aprovacao">
                      <span className="aprovacao-ico"><Star className="ico" /></span>
                      <span className="aprovacao-txt">
                        <b>Projeto aprovado{m.dataAprovacao ? ` em ${new Date(`${m.dataAprovacao}T12:00:00`).toLocaleDateString('pt-BR')}` : ''}</b>
                        {m.lei
                          ? <a href={m.lei.url} target="_blank" rel="noreferrer">{m.lei.nome} <ArrowUpRight className="ico" /></a>
                          : <small>pela Assembleia Legislativa de Roraima</small>}
                      </span>
                    </div>
                  )}
                  <div className="card-meta">
                    <span><Calendar className="ico" /> {new Date(`${m.dataApresentacao}T12:00:00`).toLocaleDateString('pt-BR')}</span>
                    {!m.primeiroAutor && <span className="coauthor">Coautoria</span>}
                  </div>
                  <div className="card-actions">
                    <a href={m.detalheUrl} target="_blank" rel="noreferrer">Ver tramitação <ArrowUpRight className="ico" /></a>
                    {m.textoUrl && <a href={m.textoUrl} target="_blank" rel="noreferrer"><Doc className="ico" /> Abrir documento</a>}
                  </div>
                </article>
              ))}
            </div>

            {materiasFiltradas.length === 0 && <div className="empty">Nenhuma matéria encontrada com esses filtros.</div>}

            {limite < materiasFiltradas.length && (
              <button className="btn btn-blue btn-center magnetic" type="button" onClick={() => setLimite((n) => n + 12)}>
                <span>Carregar mais matérias</span> <span className="more-count">+{Math.min(12, materiasFiltradas.length - limite)}</span>
              </button>
            )}

            <p className="note">Dados oficiais do SAPL/ALE-RR, atualizados em {atualizado}.</p>
          </div>
        </div>
      </section>

      {/* ───────────── APP ───────────── */}
      <section id="app" className="app-destaque" aria-labelledby="app-titulo">
        <div className="wrap app-destaque-in">
          <div className="app-destaque-txt" data-reveal>
            <p className="eyebrow">App oficial do gabinete</p>
            <h2 id="app-titulo">O gabinete na <em>palma</em> da sua mão.</h2>
            <p className="app-destaque-lead">Participar ficou mais fácil. Um canal direto com a deputada Aurelina Medeiros para enviar demandas da sua comunidade e acompanhar cada etapa, onde você estiver.</p>
            <ol className="app-passos">
              <li><span>01</span><div><b>Envie sua demanda</b><small>Conte o que sua rua, bairro ou comunidade precisa. Informe o local e envie fotos.</small></div></li>
              <li><span>02</span><div><b>O gabinete acompanha</b><small>A equipe analisa e atualiza o andamento e os encaminhamentos.</small></div></li>
              <li><span>03</span><div><b>Você fica por dentro</b><small>Consulte seu protocolo e acompanhe tudo pelo celular.</small></div></li>
            </ol>
            <div className="app-destaque-ctas">
              <a className="btn btn-gold magnetic" href="/baixe-o-app"><span>Baixe o app</span> <Arrow className="ico" /></a>
              <span className="app-destaque-nota">Grátis · Android e iPhone</span>
            </div>
          </div>
          <AppPhone className="app-destaque-fone" />
        </div>
      </section>

      {/* ───────────── FOOTER ───────────── */}
      <footer id="contato" className="footer">
        <div className="footer-glow" aria-hidden="true" />
        <div className="wrap">
          <section className="cta-card spot" data-reveal aria-labelledby="cta-title">
            <div className="cta-copy">
              <p className="eyebrow">Junte-se a essa causa</p>
              <h2 id="cta-title">Vamos juntos construir o futuro que <em>Roraima merece.</em></h2>
              <p>Receba novidades sobre projetos, indicações, ações e resultados da deputada Aurelina Medeiros.</p>
            </div>
            <form className="cta-form" onSubmit={subscribe}>
              <label className="field">
                <input name="nome" placeholder=" " required autoComplete="name" />
                <span>Seu nome</span>
              </label>
              <label className="field">
                <input name="email" type="email" placeholder=" " required autoComplete="email" />
                <span>Seu melhor e-mail</span>
              </label>
              <button className="btn btn-gold btn-lg magnetic" type="submit"><span>Quero receber</span> <Arrow className="ico ico-move" /></button>
            </form>
          </section>

          <div className="footer-main">
            <section className="footer-brand">
              <a className="brand brand-lg" href="#inicio" aria-label="Aurelina Medeiros">
                <small>DEPUTADA ESTADUAL</small>
                <strong>AURELINA</strong>
                <span>MEDEIROS</span>
              </a>
              <p>A amiga de sempre. Experiência, trabalho e compromisso com o povo de Roraima.</p>
              <div className="socials">
                <a href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram oficial"><Instagram /></a>
                <a href={FACEBOOK} target="_blank" rel="noreferrer" aria-label="Facebook oficial"><Facebook /></a>
                <a href={YOUTUBE} target="_blank" rel="noreferrer" aria-label="YouTube oficial"><Youtube /></a>
                <a href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Whatsapp /></a>
              </div>
            </section>

            <nav className="footer-col" aria-label="Navegação do rodapé">
              <h3>Navegação</h3>
              {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
            </nav>

            <nav className="footer-col" aria-label="Bandeiras">
              <h3>Bandeiras</h3>
              {TEMAS.map((t) => <button key={t.key} type="button" onClick={() => abrirTema(t.key)}>{t.label}</button>)}
            </nav>

            <section className="footer-col">
              <h3>Informações oficiais</h3>
              <a className="official" href={dados.source} target="_blank" rel="noreferrer">
                <Doc className="ico" /><span><b>SAPL / ALE-RR</b><small>Matérias da parlamentar</small></span><ArrowUpRight className="ico" />
              </a>
              <a className="official" href={INSTAGRAM} target="_blank" rel="noreferrer">
                <Instagram className="ico" /><span><b>Instagram oficial</b><small>@aurelinamedeirosoficial</small></span><ArrowUpRight className="ico" />
              </a>
            </section>
          </div>

          <div className="transparency">
            <span><Check /></span>
            <p><strong>Compromisso com a transparência</strong> Os dados legislativos exibidos neste site são provenientes do SAPL da Assembleia Legislativa de Roraima e foram atualizados em {atualizado}.</p>
          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} Aurelina Medeiros. Todos os direitos reservados.</p>
            <p>Deputada Estadual • Roraima</p>
            <a href="#inicio">Voltar ao topo ↑</a>
          </div>
        </div>
        <div className="footer-giant" aria-hidden="true">AURELINA</div>
      </footer>

      <a className="fab magnetic" href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Falar com Aurelina pelo WhatsApp">
        <Whatsapp />
      </a>

      {message && <div className="toast" role="status"><Check className="ico" /> {message}</div>}
    </main>
  );
}
