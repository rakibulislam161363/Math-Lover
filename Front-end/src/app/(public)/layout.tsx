"use client";

import { Suspense } from "react";
import Link from "next/link";
import Navbar from "../Navbar";
import { useLanguage } from "@/providers/language.provider";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();

  return (
    <>
      <Suspense
        fallback={
          <header className="sticky top-0 z-30 mx-auto w-full px-3 pt-3 sm:px-6 sm:pt-4">
            <div className="mx-auto h-12 max-w-5xl rounded-full border border-cyan-100/15 bg-[#061b22]/25 backdrop-blur-md" />
          </header>
        }
      >
        <Navbar />
      </Suspense>
      {children}
      <footer className="border-t border-white/10 bg-[#07151c] px-6 py-8 text-sm text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("Math Lover · Learn math one step at a time.")}</p>
          <nav aria-label={t("Footer navigation")} className="flex flex-wrap gap-5">
            <Link href="/courses" className="hover:text-white">{t("Courses")}</Link>
            <Link href="/pricing" className="hover:text-white">{t("Pricing")}</Link>
            <Link href="/about" className="hover:text-white">{t("About")}</Link>
            <Link href="/contact" className="hover:text-white">{t("Contact")}</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
