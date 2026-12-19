"use client";

import Link from "next/link";
import AccountMenu from "@/components/ui/account-menu";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

function StudentLanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("Language")}
      className="flex h-9 items-center rounded-full border border-white/15 bg-black/20 p-0.5"
    >
      <button
        type="button"
        aria-pressed={language === "en"}
        onClick={() => setLanguage("en")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          language === "en"
            ? "bg-orange-500 text-white"
            : "text-slate-400 hover:text-white"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        aria-pressed={language === "bn"}
        onClick={() => setLanguage("bn")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          language === "bn"
            ? "bg-orange-500 text-white"
            : "text-slate-400 hover:text-white"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}

export default function StudentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();
  const { data, isPending, isError } = useGetMe();
  const user = data?.data.user;

  return (
    <div className="min-h-screen bg-[#02090e] text-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#071015]/95 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0 font-bold text-cyan-200">
            Math Lover
          </Link>

          <div className="hidden flex-1 items-center gap-5 pl-5 text-sm md:flex">
            <Link href="/dashboard" className="text-slate-300 transition hover:text-white">
              {t("Dashboard")}
            </Link>
            <Link href="/dashboard/courses" className="text-slate-300 transition hover:text-white">
              {t("Courses")}
            </Link>
            <Link href="/settings/security" className="text-slate-300 transition hover:text-white">
              {t("Settings")}
            </Link>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <StudentLanguageSwitcher />

            {isPending ? (
              <span
                role="status"
                aria-label={t("Loading your account...")}
                className="h-10 w-10 animate-pulse rounded-full bg-white/10"
              />
            ) : isError || !user ? (
              <Link
                href="/login"
                className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-cyan-200/50"
              >
                {t("Sign in")}
              </Link>
            ) : (
              <AccountMenu user={user} />
            )}
          </div>
        </nav>
      </header>
      {children}
    </div>
  );
}
