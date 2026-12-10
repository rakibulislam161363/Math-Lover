"use client";

import { useLanguage } from "@/providers/language.provider";
import LanguageToggle from "@/components/ui/language-toggle";

export default function SecuritySettingsPage() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#02090e] px-6 py-16 text-white">
      <section className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-[#07151c] p-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">{t("Security settings")}</h1>
          <LanguageToggle />
        </div>
        <p className="mt-3 text-slate-400">{t("Change password and manage account security.")}</p>
      </section>
    </main>
  );
}
