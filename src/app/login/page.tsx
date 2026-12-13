import Image from "next/image";
import Link from "next/link";
import { IceCreamCone } from "lucide-react";
import { LoginForm } from "./login-form";
import { LoginEntrance } from "./entrance";

export const metadata = { title: "Ingresar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="panel-root grid min-h-dvh bg-surface lg:grid-cols-[1.1fr_1fr]">
      {/* Composición decorativa de marca (solo escritorio) */}
      <section aria-hidden className="relative hidden overflow-hidden bg-brown lg:block">
        <div className="absolute -left-32 -top-32 size-[30rem] rounded-full bg-red/70" />
        <div className="absolute -bottom-40 -right-24 size-[34rem] rounded-full bg-yellow" />
        <div className="absolute right-24 top-24 size-40 rounded-full bg-sky" />
        <div className="absolute bottom-32 left-20 size-28 rounded-full bg-beige" />
        <div className="absolute inset-0 grid place-items-center">
          <div className="relative grid size-80 place-items-center rounded-full bg-white shadow-2xl">
            <Image src="/brand/rosinelda-logo.svg" alt="" width={240} height={250} priority />
          </div>
        </div>
        <p className="absolute left-10 top-10 max-w-[14rem] font-display text-2xl font-bold text-white">Helados, frutas y café desde 1988.</p>
      </section>

      <section className="relative flex min-h-dvh items-center justify-center p-6 sm:p-10">
        <LoginEntrance className="w-full max-w-sm">
          <Image src="/brand/rosinelda-logo.svg" alt="La Rosinelda" width={96} height={100} className="mx-auto lg:hidden" priority />
          <span className="mx-auto mt-2 hidden size-12 place-items-center rounded-full bg-beige/30 text-brown-light dark:text-beige lg:grid"><IceCreamCone className="size-6" aria-hidden /></span>
          <h1 className="mt-4 text-center font-display text-3xl font-bold text-fg">Panel de gestión</h1>
          <p className="mt-1 text-center text-[15px] text-fg-muted">Ingresa con tu cuenta de administrador o cajero.</p>
          <LoginForm next={next} />
          <Link href="/" className="press mt-6 flex min-h-11 items-center justify-center text-[15px] text-fg-muted underline-offset-4 hover:underline">← Volver al sitio</Link>
        </LoginEntrance>
      </section>
    </main>
  );
}
