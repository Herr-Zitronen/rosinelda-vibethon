"use client";
import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";

type Art = { hero1: string; hero2: string; hero3: string; hero4: string; frutas: string };

function useLayer(p: MotionValue<number>, from: number, to: number, reduce: boolean) {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useTransform(p, [0, 1], reduce ? [0, 0] : [from, to]);
}

export function Hero({ slogan, art, nombre }: { slogan: string; art: Art; nombre: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const bgY = useLayer(p, 0, 160, reduce);
  const textY = useLayer(p, 0, 70, reduce);
  const textOpacity = useTransform(p, [0, 0.8], reduce ? [1, 1] : [1, 0.15]);
  const y1 = useLayer(p, 0, -130, reduce);
  const y2 = useLayer(p, 0, 190, reduce);
  const y3 = useLayer(p, 0, -260, reduce);
  const y4 = useLayer(p, 0, 90, reduce);
  const rot1 = useLayer(p, -3, 3, reduce);
  const cRed = useLayer(p, 0, -200, reduce);
  const cYellow = useLayer(p, 0, 240, reduce);
  const cSky = useLayer(p, 0, -90, reduce);
  const cBeige = useLayer(p, 0, 150, reduce);
  const cX = useLayer(p, 0, 70, reduce);

  const float = reduce ? undefined : { y: [0, -10, 0] };
  const floatT = { duration: 5, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <section ref={ref} id="inicio" aria-labelledby="hero-titulo" className="relative isolate overflow-hidden bg-surface-2">
      {/* Fondo de frutas desenfocado, el más lento */}
      <motion.div aria-hidden style={{ y: bgY }} className="absolute inset-x-0 -top-10 -bottom-10 -z-10 opacity-25 dark:opacity-15">
        <Image src={art.frutas} alt="" fill sizes="100vw" className="object-cover blur-[2px]" />
      </motion.div>

      {/* Círculos de marca a la deriva */}
      <motion.div aria-hidden style={{ y: cRed, x: cX }} className="absolute -right-16 top-24 -z-10 size-56 rounded-full bg-red sm:size-80" />
      <motion.div aria-hidden style={{ y: cYellow }} className="absolute left-[44%] top-[58%] -z-10 size-24 rounded-full bg-yellow sm:size-40" />
      <motion.div aria-hidden style={{ y: cSky, x: cX }} className="absolute -left-12 top-[62%] -z-10 size-44 rounded-full bg-sky sm:size-64" />
      <motion.div aria-hidden style={{ y: cBeige }} className="absolute right-[30%] top-6 -z-10 size-20 rounded-full bg-beige sm:size-32" />

      <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-6xl items-center gap-6 px-4 pb-24 pt-10 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block rounded-full bg-yellow px-4 py-1.5 font-display text-sm text-brown"
          >
            Desde 1988 · Ibarra, Ecuador
          </motion.p>
          <motion.h1
            id="hero-titulo"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-balance font-display text-5xl leading-[1.02] text-brown dark:text-fg sm:text-7xl"
          >
            {slogan}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7 }}
            className="mt-5 max-w-md text-lg text-brown-light dark:text-fg-muted"
          >
            Heladería · Frutería · Cafetería en Ibarra desde 1988
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <a
              href="#menu"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-red px-7 font-display text-lg text-white shadow-[0_6px_0_#7d1423] transition hover:-translate-y-0.5 hover:shadow-[0_8px_0_#7d1423] active:translate-y-1 active:shadow-[0_2px_0_#7d1423]"
            >
              Ver el menú <ArrowRight className="size-5" aria-hidden />
            </a>
            <a
              href="#visitanos"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-brown bg-surface/70 px-7 font-display text-lg text-brown backdrop-blur transition hover:bg-brown hover:text-white dark:border-beige dark:text-fg dark:hover:bg-beige dark:hover:text-brown"
            >
              <MapPin className="size-5" aria-hidden /> Cómo llegar
            </a>
          </motion.div>
        </motion.div>

        {/* Composición en capas con parallax */}
        <div className="relative h-[430px] sm:h-[560px] lg:h-[620px]" aria-hidden={false}>
          <motion.div style={{ y: y1, rotate: rot1 }} className="absolute left-[6%] top-[4%] z-10 w-[82%]">
            <motion.div animate={float} transition={floatT} className="relative aspect-[4/3] overflow-hidden rounded-[2.5rem] border-[6px] border-white shadow-2xl dark:border-surface">
              <Image src={art.hero1} alt={`Copa de helado de ${nombre} con frutas frescas`} fill priority sizes="(min-width:1024px) 520px, 80vw" className="object-cover" />
            </motion.div>
          </motion.div>
          <motion.div style={{ y: y2 }} className="absolute -left-1 bottom-[2%] z-20 w-[48%]">
            <motion.div animate={float} transition={{ ...floatT, delay: 1 }} className="relative aspect-square overflow-hidden rounded-[2rem] border-[5px] border-white shadow-xl dark:border-surface">
              <Image src={art.hero2} alt={`Postre de ${nombre}`} fill sizes="(min-width:1024px) 280px, 45vw" className="object-cover" />
            </motion.div>
          </motion.div>
          <motion.div style={{ y: y3 }} className="absolute -right-2 bottom-[8%] z-20 w-[44%]">
            <motion.div animate={float} transition={{ ...floatT, delay: 2 }} className="relative aspect-[3/4] overflow-hidden rounded-[2rem] border-[5px] border-white shadow-xl dark:border-surface">
              <Image src={art.hero3} alt={`Helados artesanales de ${nombre}`} fill sizes="(min-width:1024px) 260px, 42vw" className="object-cover" />
            </motion.div>
          </motion.div>
          <motion.div style={{ y: y4 }} className="absolute right-[10%] top-[-2%] z-0 w-[30%]">
            <div className="relative aspect-square overflow-hidden rounded-full border-[5px] border-yellow shadow-lg">
              <Image src={art.hero4} alt={`Especialidad de ${nombre}`} fill sizes="(min-width:1024px) 180px, 28vw" className="object-cover" />
            </div>
          </motion.div>
        </div>
      </div>

      <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-12 w-full fill-bg sm:h-20">
        <path d="M0,40 C180,90 360,0 540,30 C720,60 900,90 1080,45 C1230,10 1340,20 1440,50 L1440,80 L0,80 Z" />
      </svg>
    </section>
  );
}
