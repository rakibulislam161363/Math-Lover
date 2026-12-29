"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  CircleDollarSign,
  GraduationCap,
  FolderOpen,
  FileText,
  LayoutDashboard,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Search,
  Settings,
  Video,
  UserRound,
  X,
} from "lucide-react";
import AccountMenu from "@/components/ui/account-menu";
import { buttonVariants } from "@/components/ui/button";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";
import {
  getMyNotifications,
  markNotificationRead,
} from "@/api/notifications.api";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "My courses", icon: BookOpen },
  { href: "/dashboard/live-classes", label: "Live Classes", icon: Video },
  { href: "/dashboard/recorded", label: "Recorded Classes", icon: PlayCircle },
  { href: "/dashboard/quizzes", label: "Quizzes", icon: ClipboardCheck },
  { href: "/dashboard/assignments", label: "Assignments", icon: FileText },
  { href: "/dashboard/materials", label: "Materials", icon: FolderOpen },
  { href: "/dashboard/payments", label: "Payments", icon: CircleDollarSign },
  { href: "/dashboard/invoices", label: "Invoices", icon: FileText },
  { href: "/dashboard/notices", label: "Notices", icon: Megaphone },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: UserRound },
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
  const [hash, setHash] = useState("");
  const [queryString, setQueryString] = useState("");
  const { data, isPending } = useGetMe();
  const user = data?.data.user;
  const initials = user?.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    const updateLocation = () => {
      setHash(window.location.hash);
      setQueryString(window.location.search);
    };
    updateLocation();
    window.addEventListener("hashchange", updateLocation);
    window.addEventListener("popstate", updateLocation);
    return () => {
      window.removeEventListener("hashchange", updateLocation);
      window.removeEventListener("popstate", updateLocation);
    };
  }, [pathname]);

  const locationSearchParams = new URLSearchParams(queryString);

  return (
    <aside className="flex h-full w-[272px] shrink-0 flex-col border-r border-[#1E3A8A]/50 bg-[#050D20] px-4 py-5">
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
      <nav aria-label={t("Student navigation")} className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pb-3">
        {navigation.map(({ href, label, icon: Icon }) => {
          const [routeAndQuery, targetHash = ""] = href.split("#");
          const [route, query] = routeAndQuery.split("?");
          let isActive = false;

          if (pathname === "/dashboard") {
            if (targetHash) {
              isActive = hash === `#${targetHash}`;
            } else {
              isActive = !hash;
            }
          } else if (pathname === route) {
            if (query) {
              const view = new URLSearchParams(query).get("view");
              isActive = locationSearchParams.get("view") === view;
            } else if (!routeAndQuery.includes("?")) {
              isActive = !locationSearchParams.get("view");
            }
          }

          return (
            <Link
              key={label}
              href={href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={buttonVariants({
                variant: "ghost",
                className: `h-11 w-full justify-start gap-3 rounded-xl border px-3 text-sm ${
                  isActive
                    ? "border-blue-400/35 bg-blue-500/20 text-blue-100 shadow-[inset_3px_0_0_rgba(96,165,250,0.9)] hover:border-blue-400/45 hover:bg-blue-500/25 hover:text-blue-100"
                    : "border-transparent text-slate-300 hover:border-cyan-400/20 hover:bg-cyan-400/[0.09] hover:text-cyan-100"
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

function RouteAwareStudentSidebar({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return <StudentSidebar pathname={pathname} onNavigate={onNavigate} />;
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
          language === "en" ? "bg-blue-500 text-white" : "text-slate-400 hover:text-cyan-200"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        aria-pressed={language === "bn"}
        onClick={() => setLanguage("bn")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          language === "bn" ? "bg-blue-500 text-white" : "text-slate-400 hover:text-cyan-200"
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
  const router = useRouter();
  const { data, isPending, isError } = useGetMe();
  const user = data?.data.user;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    if (user && user.role !== "STUDENT") {
      router.replace("/");
    }
  }, [router, user]);

  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: getMyNotifications,
    enabled: Boolean(user),
    retry: false,
  });
  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notifications.filter((item) => !item.readAt).length;
  const readMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    router.push(query ? `/dashboard/courses?search=${encodeURIComponent(query)}` : "/dashboard/courses");
  }

  return (
    <div className="min-h-screen bg-[#030712] text-[#F8FAFC] lg:flex">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label={t("Close navigation")}
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
        />
      )}
      <div
        id="student-sidebar"
        className={`fixed inset-y-0 left-0 z-50 h-screen transition-transform duration-200 lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:flex-none lg:overflow-hidden lg:transition-[width] lg:duration-200 ${
          isDesktopSidebarOpen ? "lg:w-[272px]" : "lg:w-0"
        } ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="relative h-full">
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-full w-[272px] animate-pulse border-r border-[#1E3A8A]/50 bg-[#050D20]"
              />
            }
          >
            <RouteAwareStudentSidebar
              onNavigate={() => setIsSidebarOpen(false)}
            />
          </Suspense>
          <button
            type="button"
            aria-label={t("Close navigation")}
            onClick={() => setIsSidebarOpen(false)}
            className="absolute right-3 top-4 flex size-9 items-center justify-center rounded-lg text-slate-300 hover:bg-cyan-400/10 hover:text-cyan-100 lg:hidden"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-[#1E3A8A]/50 bg-[#030712]/92 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-7">
            <button
              type="button"
              aria-label={t("Open navigation")}
              aria-expanded={isSidebarOpen}
              onClick={() => setIsSidebarOpen(true)}
              className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-100 lg:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label={t(isDesktopSidebarOpen ? "Collapse navigation" : "Expand navigation")}
              aria-expanded={isDesktopSidebarOpen}
              aria-controls="student-sidebar"
              onClick={() => setIsDesktopSidebarOpen((open) => !open)}
              className="hidden size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-100 lg:flex"
            >
              {isDesktopSidebarOpen ? (
                <PanelLeftClose aria-hidden="true" className="size-[18px]" />
              ) : (
                <PanelLeftOpen aria-hidden="true" className="size-[18px]" />
              )}
            </button>
            <form onSubmit={handleSearch} className="hidden min-w-0 max-w-md flex-1 sm:block">
              <label className="relative block">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t("Search courses...")}
                  className="h-10 w-full rounded-xl border border-[#1E3A8A]/60 bg-[#0B1730] pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400/70 focus:ring-2 focus:ring-blue-500/15"
                />
              </label>
            </form>
            <div className="ml-auto flex items-center gap-2">
              <StudentLanguageSwitcher />
              <details id="notifications" className="group relative">
                <summary
                  aria-label={t("Notifications")}
                  className="relative flex size-9 cursor-pointer list-none items-center justify-center rounded-full border border-[#1E3A8A]/60 bg-[#0B1730] text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.08] hover:text-cyan-100 [&::-webkit-details-marker]:hidden"
                >
                  <Bell aria-hidden="true" className="size-[17px]" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </summary>
                <div className="absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#1E3A8A]/70 bg-[#0B1730] shadow-2xl">
                  <div className="border-b border-white/[0.08] px-4 py-3">
                    <p className="text-sm font-semibold">{t("Notifications")}</p>
                  </div>
                  <div className="max-h-80 overflow-y-auto p-2">
                    {notificationsQuery.isPending ? (
                      <div className="space-y-2 p-2">
                        <span className="block h-12 animate-pulse rounded-xl bg-white/[0.06]" />
                        <span className="block h-12 animate-pulse rounded-xl bg-white/[0.06]" />
                      </div>
                    ) : notifications.length ? (
                      notifications.slice(0, 8).map((notification) => (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() => {
                            if (!notification.readAt) readMutation.mutate(notification.id);
                          }}
                          className="w-full rounded-xl border border-transparent px-3 py-2.5 text-left transition hover:border-blue-400/20 hover:bg-blue-400/[0.06]"
                        >
                          <div className="flex gap-2">
                            {!notification.readAt && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-cyan-400" />}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-100">{notification.title}</p>
                              <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-400">{notification.message}</p>
                            </div>
                          </div>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-5 text-center text-xs text-slate-400">{t("No notifications yet.")}</p>
                    )}
                  </div>
                  <Link href="/dashboard/notifications" className="block border-t border-white/[0.08] px-4 py-3 text-center text-xs font-semibold text-blue-300 transition hover:bg-blue-500/[0.06] hover:text-cyan-200">
                    {t("View all notifications")}
                  </Link>
                </div>
              </details>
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
                  className: "h-9 rounded-xl border-cyan-400/20 text-cyan-100 hover:border-cyan-400/40 hover:bg-cyan-400/10",
                })}
              >
                {t("Sign in")}
              </Link>
            ) : (
              <AccountMenu user={user} />
            )}
            </div>
          </div>
        </header>
        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      </div>
    </div>
  );
}
