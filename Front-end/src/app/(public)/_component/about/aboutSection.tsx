"use client";

import Image from "next/image";
import Link from "next/link";
import aboutImage from "@/assets/about/about-right.png";
import CircuitBackground from "../../../CircuitBackground";
import { useLanguage } from "@/providers/language.provider";
import ScrollReveal from "../ScrollReveal";

const aboutFeatures = [
  {
    title: "Clear lessons",
    description:
      "Learn concepts with explanations designed to make each step understandable.",
  },
  {
    title: "Guided practice",
    description:
      "Build confidence by working through problems and strengthening core skills.",
  },
  {
    title: "Steady progress",
    description:
      "Explore courses and batches that match your class and learning goals.",
  },
];

export default function AboutSection() {
  const { t } = useLanguage();

  return (
    <ScrollReveal>
      <main className="overflow-hidden">
      <section
        aria-labelledby="about-title"
        className="relative isolate overflow-hidden border-b border-white/10 bg-[#07101f]"
      >
        <CircuitBackground />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_48%,rgba(35,109,188,0.18),transparent_28%),linear-gradient(90deg,rgba(7,16,31,0.98)_0%,rgba(7,16,31,0.82)_48%,rgba(7,16,31,0.12)_100%)]" />

        <div className="relative z-10 mx-auto grid w-full max-w-[1180px] items-center px-5 py-8 sm:px-8 sm:py-10 lg:min-h-[330px] lg:grid-cols-[0.92fr_1.08fr] lg:px-10 lg:py-0">
          <div className="hero-content-enter relative z-20 max-w-[520px]">
            <p className="inline-flex items-center gap-2 text-xs font-bold text-amber-300">
              <span aria-hidden="true">★</span>
              <span>{t("About Math Lover")}</span>
            </p>
            <h1
              id="about-title"
              className="mt-3 text-[46px] font-black leading-[0.98] tracking-[-0.035em] text-white sm:text-[58px]"
            >
              {t("About Us")}
            </h1>
            <p className="mt-4 text-xs font-bold text-cyan-300 sm:text-sm">
              {t("Learn · Practice · Excel")}
            </p>
            <p className="mt-3 max-w-[520px] text-xs leading-5 text-slate-200 sm:text-sm sm:leading-6">
              {t(
                "Math Lover is an online learning platform dedicated to helping students of Grade 6–10 become confident in Mathematics. We believe that every student can achieve more with the right guidance and practice.",
              )}
            </p>
            <Link
              href="/courses"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-[#5d8cf0] px-6 text-xs font-bold text-white shadow-[0_10px_30px_rgba(66,122,232,0.28)] transition hover:-translate-y-0.5 hover:bg-[#78a1f5]"
            >
              {t("Start Learning")}
            </Link>
          </div>

          <div className="hero-illustration-enter relative mt-6 flex items-end justify-end lg:mt-0">
            <Image
              src={aboutImage}
              alt="A student learning mathematics"
              priority
              sizes="(max-width: 1024px) 100vw, 620px"
              className="h-auto w-full max-h-[330px] object-contain object-bottom"
            />
          </div>
        </div>
      </section>

      <section
        aria-label={t("About features")}
        className="mx-auto w-full max-w-[1180px] px-5 py-12 sm:px-8 lg:px-10"
      >
        <div className="grid gap-5 md:grid-cols-3">
          {aboutFeatures.map(({ title, description }) => (
            <article
              key={title}
              className="scroll-reveal rounded-2xl border border-[#173761] bg-[#071426] p-6"
              data-scroll-reveal
            >
              <h2 className="text-lg font-semibold text-white">{t(title)}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {t(description)}
              </p>
            </article>
          ))}
        </div>
      </section>
      </main>
    </ScrollReveal>
  );
}
