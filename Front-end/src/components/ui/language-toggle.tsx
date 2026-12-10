"use client";

import { Languages } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

export default function LanguageToggle({
  className = "",
}: {
  className?: string;
}) {
  const { language, setLanguage, t } = useLanguage();
  const nextLanguage = language === "bn" ? "en" : "bn";

  return (
    <button
      type="button"
      onClick={() => setLanguage(nextLanguage)}
      aria-label={t(
        nextLanguage === "en"
          ? "Switch language to English"
          : "Switch language to Bengali",
      )}
      title={t(
        nextLanguage === "en"
          ? "Switch language to English"
          : "Switch language to Bengali",
      )}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 text-xs font-semibold text-slate-100 transition hover:border-cyan-200/40 hover:bg-cyan-200/10 hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 ${className}`}
    >
      <Languages aria-hidden="true" className="h-3.5 w-3.5" />
      {language === "bn" ? "EN" : "বাংলা"}
    </button>
  );
}
