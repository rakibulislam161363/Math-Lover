"use client";

import { useLanguage } from "@/providers/language.provider";

export default function CoursesPage() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-bold">{t("My courses")}</h1>
      <p className="mt-3 text-slate-400">{t("Your enrolled courses will appear here.")}</p>
    </main>
  );
}
