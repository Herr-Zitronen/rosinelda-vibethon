import type { ReactNode } from "react";
import { Drip } from "./drip";
import { SplitHeading } from "./motion/split-heading";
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
      <section className="grain relative" style={{ background: color, color: ink }} aria-labelledby="page-title">
        <div className="relative z-[2] mx-auto max-w-[1400px] px-4 pb-[clamp(40px,6vw,90px)] pt-[clamp(6.5rem,13vw,10rem)] sm:px-[4vw]">
          <SplitHeading id="page-title" text={title} className="font-display text-display" />
          {children && <p className="rise mt-5 max-w-[48ch] text-body" style={{ animationDelay: ".7s" }}>{children}</p>}
        </div>
      </section>
      <Drip from={color} to={dripTo} />
    </>
  );
}
