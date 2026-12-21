"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import AccountMenu from "@/components/ui/account-menu";
import { buttonVariants } from "@/components/ui/button";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "My courses", icon: BookOpen },
  { href: "/batches", label: "Explore batches", icon: Compass },
  { href: "/profile", label: "My Profile", icon: UserRound },
  { href: "/settings/security", label: "Settings", icon: Settings },
];

function StudentSidebar({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  const { t } = useLanguage();
  const { data, isPending } = useGetMe();
  const user = data?.data.user;
  const initials = user?.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <aside className="flex h-full w-[272px] shrink-0 flex-col border-r border-white/10 bg-[#071426] px-4 py-5">
      <Link
        href="/"
        onClick={onNavigate}
        className="mb-8 flex items-center gap-3 px-2 text-lg font-bold tracking-tight text-white"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
          <GraduationCap aria-hidden="true" className="size-6" />
        </span>
        <span>
          Math<span className="text-blue-400">Lover</span>
        </span>
      </Link>

      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3">
        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-blue-300/40 bg-blue-500/15 text-sm font-bold text-blue-100">
          {isPending ? (
            <span className="size-full animate-pulse bg-white/10" />
          ) : (
            initials || <UserRound aria-hidden="true" className="size-5" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {isPending ? t("Loading your account...") : user?.fullName || t("Student")}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">{t("Student")}</p>
        </div>
      </div>

      <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        {t("Workspace")}
      </p>
      <nav aria-label={t("Student navigation")} className="flex flex-col gap-1">
        {navigation.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={buttonVariants({
                variant: "ghost",
                className: `h-11 w-full justify-start gap-3 rounded-xl px-3 text-sm ${
                  isActive
                    ? "bg-blue-500/15 text-blue-200 hover:bg-blue-500/20 hover:text-blue-100"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                }`,
              })}
            >
              <Icon aria-hidden="true" className="size-[18px]" />
              {t(label)}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-blue-400/15 bg-gradient-to-br from-blue-500/10 to-violet-500/5 p-4">
        <p className="text-sm font-semibold text-blue-100">{t("A little progress every day")}</p>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          {t("Keep learning at your own pace.")}
        </p>
        <Link
          href="/batches"
          onClick={onNavigate}
          className="mt-3 inline-flex text-xs font-semibold text-blue-300 transition hover:text-blue-200"
        >
          {t("Browse batches")}
          <span aria-hidden="true" className="ml-1">→</span>
        </Link>
      </div>
    </aside>
  );
}

function StudentLanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("Language")}
      className="flex h-9 items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5"
    >
      <button
        type="button"
        aria-pressed={language === "en"}
        onClick={() => setLanguage("en")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          language === "en" ? "bg-blue-500 text-white" : "text-slate-400 hover:text-white"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        aria-pressed={language === "bn"}
        onClick={() => setLanguage("bn")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          language === "bn" ? "bg-blue-500 text-white" : "text-slate-400 hover:text-white"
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
  const pathname = usePathname();
  const { data, isPending, isError } = useGetMe();
  const user = data?.data.user;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#030b18] text-white lg:flex">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label={t("Close navigation")}
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 z-50 h-screen transition-transform duration-200 lg:sticky lg:top-0 lg:z-20 lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="relative h-full">
          <StudentSidebar
            pathname={pathname}
            onNavigate={() => setIsSidebarOpen(false)}
          />
          <button
            type="button"
            aria-label={t("Close navigation")}
            onClick={() => setIsSidebarOpen(false)}
            className="absolute right-3 top-4 flex size-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#030b18]/90 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-7">
            <button
              type="button"
              aria-label={t("Open navigation")}
              aria-expanded={isSidebarOpen}
              onClick={() => setIsSidebarOpen(true)}
              className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:bg-white/10 lg:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{t("Student workspace")}</p>
              <p className="hidden text-xs text-slate-500 sm:block">
                {t("Learn · Practice · Excel")}
              </p>
            </div>
            <StudentLanguageSwitcher />
            {isPending ? (
              <span
                role="status"
                aria-label={t("Loading your account...")}
                className="size-9 animate-pulse rounded-full bg-white/10"
              />
            ) : isError || !user ? (
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "outline",
                  className: "h-9 rounded-xl border-white/15 text-slate-100 hover:bg-white/10",
                })}
              >
                {t("Sign in")}
              </Link>
            ) : (
              <AccountMenu user={user} />
            )}
          </div>
        </header>
        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      </div>
    </div>
  );
}
