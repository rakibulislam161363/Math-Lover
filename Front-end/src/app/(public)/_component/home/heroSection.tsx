"use client";

import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import CircuitBackground from "../../../CircuitBackground";
import { useLanguage } from "@/providers/language.provider";

function HeroIllustration() {
  return (
    <div className="relative mx-auto h-[220px] w-full max-w-[620px] sm:h-[330px] lg:h-[420px]">
      <Image
        src="/hero-student.png"
        alt="A student studying mathematics"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 620px"
        unoptimized
        className="object-contain object-center"
      />
    </div>
  );
}

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <main className="relative isolate overflow-hidden bg-[#07101f]">
      <CircuitBackground />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_42%,rgba(35,109,188,0.18),transparent_28%),linear-gradient(90deg,rgba(7,16,31,0.96)_0%,rgba(7,16,31,0.72)_48%,rgba(7,16,31,0.12)_100%)]" />

      <section
        aria-labelledby="hero-title"
        className="relative z-10 mx-auto grid w-full max-w-[1180px] items-center gap-1 px-5 pb-4 pt-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:px-10 lg:pb-0 lg:pt-0"
      >
        <div className="hero-content-enter relative z-20 max-w-[560px] py-3 sm:py-6 lg:py-0">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full text-xs font-bold text-amber-300">
            <span className="text-base" aria-hidden="true">★</span>
            <span>{t("Better Learning, Brighter Future")}</span>
          </div>

          <h1
            id="hero-title"
            className="max-w-[520px] text-[46px] font-black leading-[0.98] tracking-[-0.035em] text-white sm:text-[58px] lg:text-[64px]"
          >
            {t("Welcome to")}
            <br />
            <span>Math<span className="text-[#5f8df5]">Lover</span></span>
          </h1>

          <p className="mt-6 max-w-[480px] text-sm font-medium leading-6 text-slate-200 sm:text-base">
            {t("Your trusted online platform to learn")}
            <br className="hidden sm:block" /> {t("Mathematics for Grades 6–10")}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/courses"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#5d8cf0] px-7 text-sm font-bold text-white shadow-[0_10px_30px_rgba(66,122,232,0.28)] transition hover:-translate-y-0.5 hover:bg-[#78a1f5]"
            >
              {t("Start learning")}
              <span aria-hidden="true" className="text-base">→</span>
            </Link>
            <button
              type="button"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-[#111b2a]/70 px-6 text-sm font-bold text-slate-100 backdrop-blur transition hover:border-white/25 hover:bg-white/[0.08]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300/70">
                <Play className="h-2.5 w-2.5 fill-current" />
              </span>
              {t("Watch Intro")}
            </button>
          </div>
        </div>

        <div className="hero-illustration-enter relative flex items-center lg:-mr-10 lg:mt-0">
          <HeroIllustration />
        </div>
      </section>
    </main>
  );
}