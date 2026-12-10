"use client";

import Link from "next/link";
import { useLanguage } from "@/providers/language.provider";

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 sm:px-10">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
        {t("About Math Lover")}
      </p>
      <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
        {t("Making math easier to understand, one step at a time.")}
      </h1>
      <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
        {t("Math Lover brings lessons, live guidance, and focused practice together so students can build understanding and confidence at their own pace.")}
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          ["Clear lessons", "Learn concepts with explanations designed to make each step understandable."],
          ["Guided practice", "Build confidence by working through problems and strengthening core skills."],
          ["Steady progress", "Explore courses and batches that match your class and learning goals."],
        ].map(([title, description]) => (
          <section key={title} className="rounded-3xl border border-white/10 bg-[#07151c] p-6">
            <h2 className="text-lg font-semibold text-white">{t(title)}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">{t(description)}</p>
          </section>
        ))}
      </div>
      <Link
        href="/courses"
        className="mt-8 inline-flex rounded-full bg-violet-500 px-6 py-3 font-semibold text-white hover:bg-violet-400"
      >
        {t("Explore courses")}
      </Link>
    </main>
  );
}
