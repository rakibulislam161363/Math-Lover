"use client";

import Link from "next/link";
import LanguageToggle from "@/components/ui/language-toggle";
import { useLanguage } from "@/providers/language.provider";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#02090e] text-white">
      <aside className="fixed inset-y-0 left-0 w-64 border-r border-white/10 p-6">
        <p className="font-bold text-cyan-200">{t("Math Lover Admin")}</p>
        <nav className="mt-8 flex flex-col gap-3 text-sm text-slate-300">
          <Link href="/admin">{t("Overview")}</Link>
          <Link href="/admin/users">{t("Users")}</Link>
          <Link href="/admin/courses">{t("Courses")}</Link>
        </nav>
        <LanguageToggle className="mt-8" />
      </aside>
      <main className="ml-64 px-8 py-10">{children}</main>
    </div>
  );
}
