"use client";

import Link from "next/link";
import CircuitBackground from "../CircuitBackground";
import { useLanguage } from "@/providers/language.provider";

export default function Home() {
  const { t } = useLanguage();

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#02090e]">
      <CircuitBackground />
      <section
        aria-labelledby="hero-title"
        className="relative z-10 mx-auto grid min-h-screen w-full max-w-6xl items-center gap-14 px-6 pb-16 pt-32 sm:px-10 lg:grid-cols-2 lg:gap-16 lg:px-12"
      >
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-100/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100">
            <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.9)]" />
            {t("A brighter way to learn math")}
          </div>

          <h1
            id="hero-title"
            className="text-5xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            {t("Make math")}
            <br />
            <span className="bg-gradient-to-r from-cyan-200 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              {t("finally click.")}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            {t("Clear lessons, live guidance, and focused practice help you turn tricky topics into the moments that make sense.")}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/courses"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-violet-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/40 transition hover:bg-violet-400"
            >
              {t("Start learning")}
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                <path
                  d="M4 10h12m-5-5 5 5-5 5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-slate-100 transition hover:border-white/30 hover:bg-white/[0.08]"
            >
              {t("Explore pricing")}
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
            <span>{t("Live classes")}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-cyan-300/70" />
            <span>{t("Guided practice")}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-cyan-300/70" />
            <span>{t("Real progress")}</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-full bg-gradient-to-br from-cyan-400/10 via-violet-500/15 to-fuchsia-500/10 blur-3xl"
          />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#07151c]/85 p-6 shadow-[0_24px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8">
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-cyan-100/10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-8 -top-12 h-40 w-40 rounded-full border border-violet-200/10"
            />

            <div className="relative flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-100">
                <span className="h-2 w-2 rounded-full bg-cyan-300" />
                {t("A quick concept")}
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-400">
                {t("Algebra")}
              </span>
            </div>

            <div className="relative mt-10 rounded-2xl border border-white/[0.08] bg-black/20 px-5 py-8 text-center sm:px-8 sm:py-10">
              <p className="text-sm text-slate-400">{t("Expand the expression")}</p>
              <p className="mt-5 text-4xl font-semibold tracking-wide text-white sm:text-5xl">
                <span className="text-cyan-200">(x + 3)</span>
                <sup className="ml-1 text-2xl text-violet-200">2</sup>
              </p>
              <div className="mx-auto my-6 h-px w-16 bg-gradient-to-r from-transparent via-cyan-200/60 to-transparent" />
              <p className="text-2xl font-medium tracking-wide text-violet-100 sm:text-3xl">
                x<sup className="text-sm">2</sup> + 6x + 9
              </p>
            </div>

            <div className="relative mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div>
                <p className="text-sm font-semibold text-white">{t("One step at a time")}</p>
                <p className="mt-1 text-xs text-slate-400">{t("Understand it. Then practice it.")}</p>
              </div>
              <div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-200/20 bg-cyan-200/[0.08] text-lg text-cyan-100">
                ∑
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-white/10 bg-[#101721]/90 px-4 py-3 shadow-xl backdrop-blur-lg sm:block">
            <p className="text-xs text-slate-400">{t("Learn by doing")}</p>
            <p className="mt-1 text-sm font-semibold text-white">{t("Small wins add up")}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
