/** Nombre gigante del pie: blanco al 10 %, recortado por el borde inferior. Estático (el pie ya se revela al deslizar la hoja). */
export function FooterWordmark({ text = "Rosinelda" }: { text?: string }) {
  return (
    <div aria-hidden className="overflow-hidden px-[clamp(8px,2vw,24px)] select-none">
      <svg viewBox="0 0 1000 152" className="block h-auto w-full text-white/10" focusable="false">
        <text
          x="500"
          y="148"
          textAnchor="middle"
          textLength="1000"
          lengthAdjust="spacingAndGlyphs"
          fontSize="212"
          fill="currentColor"
          style={{ fontFamily: "var(--font-display), 'Myriad Pro', sans-serif", fontWeight: 700 }}
        >
          {text.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
