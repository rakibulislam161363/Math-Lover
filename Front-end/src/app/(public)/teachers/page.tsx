"use client";

import Link from "next/link";
import { useLanguage } from "@/providers/language.provider";

export default function TeachersPage() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 sm:px-10">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
        {t("Learn with guidance")}
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
        {t("Browse teachers")}
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-300">
        {t("Our courses are designed around clear explanations, guided practice, and live learning. Teacher profiles will appear here as they are added to the platform.")}
      </p>
      <section className="mt-9 rounded-3xl border border-white/10 bg-[#07151c] p-7">
        <h2 className="text-xl font-semibold text-white">{t("Find your next class")}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          {t("Browse published courses and open batches to see the learning options currently available.")}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/courses"
            className="rounded-full bg-violet-500 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-400"
          >
            {t("Browse courses")}
          </Link>
          <Link
            href="/batches"
            className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            {t("Browse batches")}
          </Link>
        </div>
      </section>
    </main>
  );
}
