type P = { className?: string };
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const Instagram = ({ className }: P) => (
  <svg {...base} className={className}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></svg>
);
export const Facebook = ({ className }: P) => (
  <svg {...base} className={className}><path d="M14 8h2.5V4.5H14c-2.2 0-3.5 1.5-3.5 3.7V10H8v3.5h2.5V21H14v-7.5h2.6L17 10h-3V8.6c0-.4.3-.6.6-.6Z" fill="currentColor" stroke="none" /></svg>
);
export const Youtube = ({ className }: P) => (
  <svg {...base} className={className}><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9.2 5 2.8-5 2.8Z" fill="currentColor" /></svg>
);
export const Whatsapp = ({ className }: P) => (
  <svg {...base} className={className}><path d="M4 20.5 5.3 16A8.5 8.5 0 1 1 8.3 19Z" /><path d="M9 8.6c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.2-.1.4 0 .6.6 1 1.4 1.8 2.4 2.4.2.1.4.1.6 0l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.6.4-1.5.6-2.3.4-2.6-.7-4.7-2.8-5.4-5.4-.2-.8 0-1.7.4-2.3Z" fill="currentColor" stroke="none" /></svg>
);
export const Arrow = ({ className }: P) => (
  <svg {...base} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ArrowUpRight = ({ className }: P) => (
  <svg {...base} className={className}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const Doc = ({ className }: P) => (
  <svg {...base} className={className}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></svg>
);
export const Scale = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0Zm14 0-3 6a3 3 0 0 0 6 0Z" /></svg>
);
export const Bulb = ({ className }: P) => (
  <svg {...base} className={className}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" /></svg>
);
export const Calendar = ({ className }: P) => (
  <svg {...base} className={className}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>
);
export const Search = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const People = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2c2.8.3 5 2.6 5 5.8" /></svg>
);
export const Heart = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" /><path d="M7.5 12h2.5l1.2-2 1.6 4 1.2-2h2.5" /></svg>
);
export const Cap = ({ className }: P) => (
  <svg {...base} className={className}><path d="m2 9 10-5 10 5-10 5Z" /><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" /></svg>
);
export const Shield = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6Z" /><path d="m8.8 12 2.2 2.2 4.2-4.4" /></svg>
);
export const Leaf = ({ className }: P) => (
  <svg {...base} className={className}><path d="M5 19c0-8 5-13.5 15-14-.3 10-6 15-14 15" /><path d="M5 19 13 11" /></svg>
);
export const Road = ({ className }: P) => (
  <svg {...base} className={className}><path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3" /></svg>
);
export const Hands = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 20s-7-4.2-7-9.5A3.8 3.8 0 0 1 12 8.6a3.8 3.8 0 0 1 7 1.9C19 15.8 12 20 12 20Z" /><path d="M9 4.5 12 3l3 1.5" /></svg>
);
export const Check = ({ className }: P) => (
  <svg {...base} className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const Star = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path d="m12 2.5 2.8 6.2 6.7.7-5 4.5 1.4 6.6L12 17.1l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7Z" fill="currentColor" /></svg>
);
export const Mountain = ({ className }: P) => (
  <svg {...base} className={className}><path d="M2 20h20M4 20l3-9 1.5-4h7L17 11l3 9" /><path d="M8.5 7h7" /></svg>
);
