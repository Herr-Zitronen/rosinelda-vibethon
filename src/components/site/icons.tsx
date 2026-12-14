import type { ReactNode } from "react";

/** Iconos propios del sitio: trazo 2.2, terminales redondas (mismo estilo que el prototipo aprobado). */
function Svg({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {children}
    </svg>
  );
}
type P = { className?: string };

export const IconInicio = ({ className }: P) => (
  <Svg className={className}><path d="M5 15 16 6l11 9v11H5z" /><path d="M13 26v-6h6v6" /></Svg>
);
export const IconSabores = ({ className }: P) => (
  <Svg className={className}><path d="M9 15a7 7 0 0 1 14 0" /><path d="M7 15h18l-2 4H9z" /><path d="M13 19l3 9 3-9" /><path d="M14 9.5c1-1 3-1 4 0" /></Svg>
);
export const IconMenu = ({ className }: P) => (
  <Svg className={className}><path d="M6 14h20a10 10 0 0 1-20 0z" /><path d="M12 9.5a3 3 0 0 1 5-1.5 3 3 0 0 1 4 2.5" /><path d="M10 28h12" /></Svg>
);
export const IconVisitanos = ({ className }: P) => (
  <Svg className={className}><path d="M16 28s-9-8.2-9-15a9 9 0 0 1 18 0c0 6.8-9 15-9 15z" /><circle cx="16" cy="13" r="3" /></Svg>
);
export const IconArrowRight = ({ className }: P) => (
  <Svg className={className}><path d="M5 16h21" /><path d="m18 8 8 8-8 8" /></Svg>
);
export const IconArrowUpRight = ({ className }: P) => (
  <Svg className={className}><path d="M9 23 23 9" /><path d="M11 9h12v12" /></Svg>
);
export const IconPlus = ({ className }: P) => (
  <Svg className={className}><path d="M16 6v20" /><path d="M6 16h20" /></Svg>
);
export const IconX = ({ className }: P) => (
  <Svg className={className}><path d="m8 8 16 16" /><path d="M24 8 8 24" /></Svg>
);
export const IconBurger = ({ className }: P) => (
  <Svg className={className}><path d="M5 10h22" /><path d="M5 16h22" /><path d="M5 22h22" /></Svg>
);
export const IconChevronLeft = ({ className }: P) => (
  <Svg className={className}><path d="m20 6-10 10 10 10" /></Svg>
);
export const IconChevronRight = ({ className }: P) => (
  <Svg className={className}><path d="m12 6 10 10-10 10" /></Svg>
);
export const IconCheck = ({ className }: P) => (
  <Svg className={className}><path d="m6 17 7 7L26 9" /></Svg>
);
export const IconChat = ({ className }: P) => (
  <Svg className={className}><path d="M6 8h20v14H15l-6 5v-5H6z" /></Svg>
);
export const IconReset = ({ className }: P) => (
  <Svg className={className}><path d="M7 16a9 9 0 1 0 3-6.700" /><path d="M7 5v6h6" /></Svg>
);

export function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M19.6 6.7a4.9 4.9 0 0 1-3.8-4.2V2h-3.4v13.2a2.9 2.9 0 1 1-2-2.8V8.9a6.3 6.3 0 1 0 5.4 6.3V9a8.2 8.2 0 0 0 4.8 1.5V7.1a4.8 4.8 0 0 1-1-.4Z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M14 8.5V6.9c0-.8.2-1.2 1.4-1.2H17V2.2C16.7 2.2 15.8 2 14.700 2 12.200 2 10.500 3.500 10.500 6.300v2.200H8v3.600h2.500V22H14V12.100h2.700l.5-3.600H14Z" />
    </svg>
  );
}
