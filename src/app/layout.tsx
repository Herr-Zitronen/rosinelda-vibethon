import type { Metadata, Viewport } from "next";
import { myriad, openSans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "La Rosinelda · Heladería, frutería y cafetería en Ibarra", template: "%s · La Rosinelda" },
  description: "Heladería La Rosinelda en Ibarra: copas, helados artesanales, frutería y cafetería.",
  icons: { icon: "/brand/rosinelda-logo.svg" },
};
export const viewport: Viewport = { themeColor: "#4A2B17", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-EC" suppressHydrationWarning className={`${myriad.variable} ${openSans.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
