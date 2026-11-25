/*
 * Fundo institucional do hero: azul-marinho profundo com luz suave atrás do
 * retrato e as faixas em azul, azul-claro e amarelo da identidade visual da
 * deputada (as mesmas das artes oficiais). Sem animações chamativas.
 */

export default function HeroBackdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <svg className="backdrop-ribbons" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMid slice" focusable="false">
        <defs>
          <linearGradient id="rb-blue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1d6ae6" />
            <stop offset="1" stopColor="#0644ad" />
          </linearGradient>
          <linearGradient id="rb-sky" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8fd0ff" stopOpacity="0" />
            <stop offset=".5" stopColor="#8fd0ff" stopOpacity=".9" />
            <stop offset="1" stopColor="#bfe5ff" />
          </linearGradient>
          <linearGradient id="rb-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e0a800" />
            <stop offset=".6" stopColor="#ffd400" />
            <stop offset="1" stopColor="#ffe866" />
          </linearGradient>
          <radialGradient id="rb-light" cx="1180" cy="430" r="620" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#2f7bff" stopOpacity=".45" />
            <stop offset=".55" stopColor="#0a47a6" stopOpacity=".18" />
            <stop offset="1" stopColor="#001a4d" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1600" height="1000" fill="url(#rb-light)" />

        {/* Faixas do canto superior direito */}
        <path d="M980 0 C1220 30 1460 150 1600 330 L1600 0 Z" fill="url(#rb-blue)" opacity=".9" />
        <path d="M1040 0 C1280 40 1490 170 1600 360 L1600 330 C1460 150 1240 34 1010 0 Z" fill="url(#rb-sky)" />
        <path d="M1380 120 C1480 210 1560 330 1600 470 L1600 380 C1550 270 1480 180 1380 120 Z" fill="url(#rb-gold)" />

        {/* Linhas finas que acompanham as faixas */}
        <g fill="none" stroke="#ffffff" strokeOpacity=".07" strokeWidth="1.5">
          <path d="M760 0 C1060 60 1380 230 1600 560" />
          <path d="M640 0 C980 80 1340 290 1600 680" />
          <path d="M520 0 C900 100 1300 350 1600 800" />
        </g>
      </svg>
      <div className="backdrop-fade" />
    </div>
  );
}
