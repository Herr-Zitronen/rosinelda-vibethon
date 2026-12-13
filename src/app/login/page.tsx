import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata = { title: "Ingresar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-brown p-4">
      <div aria-hidden className="absolute -left-24 -top-24 size-96 rounded-full bg-red/40 blur-3xl" />
      <div aria-hidden className="absolute -bottom-32 -right-16 size-[28rem] rounded-full bg-yellow/30 blur-3xl" />
      <div className="relative w-full max-w-sm rounded-[2rem] bg-surface p-8 shadow-2xl">
        <Image src="/brand/rosinelda-logo.svg" alt="La Rosinelda" width={120} height={125} className="mx-auto" priority />
        <h1 className="mt-4 text-center text-2xl text-fg">Panel de gestión</h1>
        <p className="mt-1 text-center text-sm text-fg-muted">Ingresa con tu cuenta de administrador o cajero.</p>
        <LoginForm next={next} />
        <Link href="/" className="mt-6 block text-center text-sm text-fg-muted underline-offset-4 hover:underline">← Volver al sitio</Link>
      </div>
    </main>
  );
}
