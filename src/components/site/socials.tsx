import { cn } from "@/lib/cn";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./icons";

export function Socials({ settings, className, tone = "light" }: { settings: Record<string, string>; className?: string; tone?: "light" | "dark" | "outline" }) {
  const items = [
    { href: settings.instagram, label: "Instagram", icon: <InstagramIcon className="size-5" /> },
    { href: settings.facebook, label: "Facebook", icon: <FacebookIcon className="size-5" /> },
    { href: settings.tiktok, label: "TikTok", icon: <TikTokIcon className="size-5" /> },
  ].filter((i) => i.href);
  if (items.length === 0) return null;
  return (
    <ul className={cn("flex gap-3", className)}>
      {items.map((i) => (
        <li key={i.label}>
          <a
            href={i.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${i.label} (se abre en otra pestaña)`}
            className={cn("grid size-12 place-items-center border-2 border-brown transition-colors", tone === "outline" ? "border-white/40 bg-transparent text-white hover:border-yellow hover:bg-yellow hover:text-ink focus-visible:border-yellow focus-visible:bg-yellow focus-visible:text-ink" : tone === "dark" ? "bg-white text-brown hover:bg-beige" : "bg-brown text-white hover:bg-brown-light")}
          >
            {i.icon}
          </a>
        </li>
      ))}
    </ul>
  );
}
