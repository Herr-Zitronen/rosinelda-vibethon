import type { Metadata, Viewport } from "next";
import { myriad, openSans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "La Rosinelda · Heladería, frutería y cafetería en Ibarra", template: "%s · La Rosinelda" },
  description: "Heladería La Rosinelda desde 1988 en Ibarra: copas, helados artesanales, frutería y cafetería.",
  icons: { icon: "/brand/rosinelda-logo.svg" },
};
export const viewport: Viewport = { themeColor: "#61340E", width: "device-width", initialScale: 1 };

// Evita parpadeo: aplica el tema guardado antes de pintar.
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-EC" suppressHydrationWarning className={`${myriad.variable} ${openSans.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
