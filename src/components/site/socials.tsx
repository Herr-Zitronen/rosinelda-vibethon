import { cn } from "@/lib/cn";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./icons";

export function Socials({ settings, className, tone = "light" }: { settings: Record<string, string>; className?: string; tone?: "light" | "dark" }) {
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
            className={cn("grid size-11 place-items-center rounded-full transition hover:-translate-y-1", tone === "dark" ? "bg-yellow text-brown hover:bg-white" : "bg-red text-white hover:brightness-110")}
          >
            {i.icon}
          </a>
        </li>
      ))}
    </ul>
  );
}
