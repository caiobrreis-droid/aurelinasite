'use client';

import { useRef, type PointerEvent } from 'react';

/*
 * Celular com a tela real do App Aurelina. Com o mouse por cima ele inclina
 * em 3D acompanhando o cursor, com um brilho que corre pela tela.
 */
export default function AppPhone({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const s = ref.current.style;
    s.setProperty('--ry', `${x * 22}deg`);
    s.setProperty('--rx', `${-y * 16}deg`);
    s.setProperty('--gx', `${(x + 0.5) * 100}%`);
    s.setProperty('--gy', `${(y + 0.5) * 100}%`);
    ref.current.classList.add('is-hover');
  };

  const sair = () => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove('is-hover');
    ['--rx', '--ry', '--gx', '--gy'].forEach((v) => el.style.removeProperty(v));
  };

  return (
    <div className={`aphone-stage ${className}`} onPointerMove={mover} onPointerLeave={sair}>
      <div className="aphone" ref={ref}>
        <div className="aphone-screen">
          <img src="/app-tela.webp" alt="Tela inicial do App Aurelina no celular" width={640} height={1386} loading="lazy" decoding="async" />
          <span className="aphone-glare" aria-hidden="true" />
        </div>
        <span className="aphone-island" aria-hidden="true" />
        <span className="aphone-btn" aria-hidden="true" />
      </div>
      <span className="aphone-shadow" aria-hidden="true" />
    </div>
  );
}
