"use client";

import Link from "next/link";
import LanguageToggle from "@/components/ui/language-toggle";
import { useLanguage } from "@/providers/language.provider";

export default function StudentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#02090e] text-white">
      <header className="border-b border-white/10 px-6 py-4">
        <nav className="mx-auto flex max-w-6xl items-center gap-6">
          <Link href="/" className="font-bold text-cyan-200">Math Lover</Link>
          <Link href="/dashboard" className="text-sm text-slate-300">{t("Dashboard")}</Link>
          <Link href="/dashboard/courses" className="text-sm text-slate-300">{t("Courses")}</Link>
          <Link href="/settings/security" className="ml-auto text-sm text-slate-300">{t("Settings")}</Link>
          <LanguageToggle />
        </nav>
      </header>
      {children}
    </div>
  );
}
