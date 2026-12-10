"use client";

import { useLanguage } from "@/providers/language.provider";

export default function StudentDashboardPage() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-bold">{t("Student dashboard")}</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {["Active courses", "Completed lessons", "Practice streak"].map((item) => (
          <section key={item} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <p className="text-sm text-slate-400">{t(item)}</p>
            <p className="mt-3 text-2xl font-bold">0</p>
          </section>
        ))}
      </div>
    </main>
  );
}
