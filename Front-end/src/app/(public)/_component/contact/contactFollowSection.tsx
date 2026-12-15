"use client";

import type { SVGProps } from "react";
import { Megaphone } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

type SocialIconProps = SVGProps<SVGSVGElement>;

function YoutubeMark(props: SocialIconProps) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      className={`fill-current ${props.className ?? ""}`}
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8Z" />
      <path d="M9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" className="fill-white" />
    </svg>
  );
}

function FacebookMark(props: SocialIconProps) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      className={`fill-current ${props.className ?? ""}`}
    >
      <path d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1c0 6 4.4 11 10.1 11.9v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9v2.3h3.3l-.5 3.5h-2.8V24C19.6 23.1 24 18.1 24 12.1Z" />
    </svg>
  );
}

function TelegramMark(props: SocialIconProps) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      className={`fill-current ${props.className ?? ""}`}
    >
      <path d="m23.9 3.2-3.6 17.1c-.3 1.2-1 1.5-2 .9l-5.5-4-2.7 2.6c-.3.3-.5.5-1 .5l.4-5.6L19.7 6c.4-.4-.1-.6-.6-.2L7.8 12.9l-5.4-1.7c-1.2-.4-1.2-1.2.3-1.8L21.8 1.5c1-.4 2 .3 2.1 1.7Z" />
    </svg>
  );
}

function XMark(props: SocialIconProps) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      className={`fill-current ${props.className ?? ""}`}
    >
      <path d="M18.9 1.2h3.7l-8.1 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9 6.1-6.9Zm-1.3 19.5h2L6.5 3.2h-2l13.1 17.5Z" />
    </svg>
  );
}

const socialLinks = [
  {
    href: "https://www.youtube.com/channel/UCm6f8bPJGeTy81RRevZJGtQ",
    label: "YouTube",
    icon: YoutubeMark,
    className: "bg-[#ff0033]",
  },
  {
    href: "https://www.facebook.com/profile.php?id=61596885006086",
    label: "Facebook",
    icon: FacebookMark,
    className: "bg-[#0866ff]",
  },
  {
    href: "https://web.telegram.org/a/#-1005914636576",
    label: "Telegram",
    icon: TelegramMark,
    className: "bg-[#229ed9]",
  },
  {
    href: "https://x.com/rakib161363",
    label: "X",
    icon: XMark,
    className: "border border-white/20 bg-black",
  },
];

export default function ContactFollowSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="contact-follow-title"
      className="rounded-xl border border-[#173761] bg-[#071426] p-3"
    >
      <div className="flex items-start gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#123a77] text-[#3785f7]">
          <Megaphone aria-hidden="true" className="h-4 w-4 fill-current" />
        </span>
        <div>
          <h2
            id="contact-follow-title"
            className="text-xs font-bold text-white"
          >
            {t("Follow Us")}
          </h2>
          <p className="mt-0.5 text-[9px] text-slate-300">
            {t("Stay connected with us for updates and more.")}
          </p>
        </div>
      </div>

      <nav
        aria-label={t("Social media")}
        className="mt-2 flex items-center justify-center gap-2"
      >
        {socialLinks.map(({ href, label, icon: Icon, className }) => (
          <a
            key={label}
            aria-label={label}
            className={`flex h-6 w-6 items-center justify-center rounded-full text-white transition hover:-translate-y-0.5 hover:brightness-110 ${className}`}
            href={href}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Icon aria-hidden="true" className="h-3 w-3" />
          </a>
        ))}
      </nav>
    </section>
  );
}
