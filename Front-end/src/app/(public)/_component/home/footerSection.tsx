"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/providers/language.provider";

function YoutubeMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
      <path d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1c0 6 4.4 11 10.1 11.9v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9v2.3h3.3l-.5 3.5h-2.8V24C19.6 23.1 24 18.1 24 12.1Z" />
    </svg>
  );
}

function TelegramMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
      <path d="m23.9 3.2-3.6 17.1c-.3 1.2-1 1.5-2 .9l-5.5-4-2.7 2.6c-.3.3-.5.5-1 .5l.4-5.6L19.7 6c.4-.4-.1-.6-.6-.2L7.8 12.9l-5.4-1.7c-1.2-.4-1.2-1.2.3-1.8L21.8 1.5c1-.4 2 .3 2.1 1.7Z" />
    </svg>
  );
}

function XMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
      <path d="M18.9 1.2h3.7l-8.1 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9 6.1-6.9Zm-1.3 19.5h2L6.5 3.2h-2l13.1 17.5Z" />
    </svg>
  );
}

const socialLinks = [
  {
    href: "https://www.youtube.com/channel/UCm6f8bPJGeTy81RRevZJGtQ",
    label: "Math Lover on YouTube",
    Icon: YoutubeMark,
    style: "bg-[#ff0033] shadow-[0_4px_14px_rgba(255,0,51,0.22)]",
  },
  {
    href: "https://www.facebook.com/profile.php?id=61596885006086",
    label: "Math Lover on Facebook",
    Icon: FacebookMark,
    style: "bg-[#0866ff] shadow-[0_4px_14px_rgba(8,102,255,0.22)]",
  },
  {
    href: "https://web.telegram.org/a/#-1005914636576",
    label: "Math Lover on Telegram",
    Icon: TelegramMark,
    style: "bg-[#229ed9] shadow-[0_4px_14px_rgba(34,158,217,0.22)]",
  },
  {
    href: "https://x.com/rakib161363",
    label: "Math Lover on X",
    Icon: XMark,
    style: "border border-white/15 bg-black",
  },
];

export default function FooterSection({
  compactSpacing = false,
}: {
  compactSpacing?: boolean;
}) {
  const { t } = useLanguage();

  return (
    <footer
      className={`scroll-reveal relative ${compactSpacing ? "mt-6" : "mt-14"} overflow-hidden border-t border-[#18324a] bg-[#030913] text-slate-300`}
      data-scroll-reveal
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-40 h-80 w-80 rounded-full bg-blue-500/[0.08] blur-3xl"
      />
      <div className="relative mx-auto max-w-[1180px] px-5 pb-5 pt-10 sm:px-8 lg:px-10 lg:pt-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <div className="footer-brand-enter">
            <Link
              href="/"
              aria-label={t("Math Lover home")}
              className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Image
                src="/math-lover-logo.png"
                alt="Math Lover"
                width={164}
                height={46}
                unoptimized
                className="h-11 w-40 object-contain object-left"
              />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
              {t("Math Lover · Learn math one step at a time.")}
            </p>
            <div className="mt-5">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {t("Follow Us")}
              </p>
              <nav aria-label={t("Social media")} className="flex items-center gap-2.5">
                {socialLinks.map(({ href, label, Icon, style }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`footer-social-link flex h-9 w-9 items-center justify-center rounded-full text-white transition duration-200 hover:-translate-y-1 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030913] ${style}`}
                  >
                    <Icon />
                  </a>
                ))}
              </nav>
            </div>
          </div>

          <div className="footer-card-enter footer-card-glow rounded-2xl border border-blue-400/20 bg-[linear-gradient(125deg,rgba(18,48,91,0.55),rgba(7,18,34,0.78))] p-5 sm:flex sm:items-center sm:justify-between sm:gap-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-300">
                {t("Math for Grades 6–10")}
              </p>
              <h2 className="mt-2 text-base font-bold text-white sm:text-lg">
                {t("Learn one idea at a time.")}
              </h2>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                {t("Build confidence with every step.")}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 pt-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 MathLover. {t("All rights reserved.")}</p>
          <p>
            {t("Made with")} <span className="text-rose-400">♥</span>{" "}
            {t("for Learners in Bangladesh.")}
          </p>
        </div>
      </div>
    </footer>
  );
}
