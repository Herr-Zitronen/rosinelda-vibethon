import localFont from "next/font/local";
import { Open_Sans } from "next/font/google";

export const myriad = localFont({
  src: "../../public/fonts/MyriadPro-Bold.otf",
  weight: "700",
  variable: "--font-myriad",
  display: "swap",
});

export const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-open-sans", display: "swap" });
