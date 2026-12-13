import type { ReactNode } from "react";
import { Drip } from "./drip";
import { inkFor } from "./routes";

/** Banda superior de cada página en su color (C2): H1 gigante + goteo hacia el contenido. */
export function PageBand({
  color,
  title,
  children,
  dripTo = "var(--bg)",
}: {
  color: string;
  title: string;
  children?: ReactNode;
  dripTo?: string;
}) {
  const ink = inkFor(color);
  return (
    <>
      <section className="grain" style={{ background: color, color: ink }} aria-labelledby="page-title">
        <div className="relative z-[2] mx-auto max-w-[1400px] px-4 pb-[clamp(40px,6vw,90px)] pt-[clamp(6.5rem,13vw,10rem)] sm:px-[4vw]">
          <h1 id="page-title" className="rise font-display text-[clamp(3rem,11vw,10rem)] leading-[0.9] tracking-[-0.03em]">
            {title}
          </h1>
          {children && <p className="rise mt-5 max-w-[48ch] text-[17px] leading-[1.6] sm:text-lg" style={{ animationDelay: ".6s" }}>{children}</p>}
        </div>
      </section>
      <Drip from={color} to={dripTo} />
    </>
  );
}
