"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, BookOpen, CalendarDays, CircleDollarSign, ClipboardList, FileCheck2, Layers3, LayoutDashboard, LibraryBig, Menu, Megaphone, ReceiptText, Settings, UsersRound, Video, X } from "lucide-react";
import AccountMenu from "@/components/ui/account-menu";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/students", label: "Students", icon: UsersRound },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/batches", label: "Batches", icon: Layers3 },
  { href: "/admin/live-classes", label: "Live Classes", icon: CalendarDays },
  { href: "/admin/recorded-classes", label: "Recorded Classes", icon: Video },
  { href: "/admin/quizzes", label: "Quizzes", icon: ClipboardList },
  { href: "/admin/assignments", label: "Assignments", icon: FileCheck2 },
  { href: "/admin/materials", label: "Materials", icon: LibraryBig },
  { href: "/admin/payments", label: "Payments", icon: CircleDollarSign },
  { href: "/admin/invoices", label: "Invoices", icon: ReceiptText },
  { href: "/admin/notices", label: "Notices", icon: Megaphone },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending, isError } = useGetMe();
  const user = data?.data.user;
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isPending && (isError || !user)) router.replace("/login");
    else if (!isPending && user?.role !== "ADMIN") router.replace("/dashboard");
  }, [isError, isPending, router, user]);

  if (isPending) return <main className="grid min-h-screen place-items-center bg-[#020817] text-slate-300">{t("Loading admin section...")}</main>;
  if (isError || !user || user.role !== "ADMIN") return null;

  const initials = user.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const sidebar = <aside className="flex h-full w-[250px] flex-col overflow-y-auto border-r border-blue-500/25 bg-[#040c1d] px-3 py-4">
    <Link href="/admin/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 border-b border-blue-400/15 px-2 pb-4 text-base font-extrabold text-white"><span className="flex size-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300"><BookOpen className="size-5" /></span>Math<span className="-ml-2 text-sky-400">Lover</span><span className="ml-auto rounded-full border border-blue-400/20 bg-blue-500/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-blue-200">Admin</span></Link>
    <div className="my-4 flex items-center gap-3 rounded-xl border border-blue-400/15 bg-blue-500/[.05] p-3"><div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-blue-300/60 bg-blue-950 text-xs font-bold text-blue-100">{user.avatarUrl ? <Image src={user.avatarUrl} alt="" width={44} height={44} unoptimized className="size-full object-cover" /> : initials}</div><div className="min-w-0"><p className="truncate text-xs font-bold text-white">{user.fullName}</p><p className="mt-0.5 text-[10px] text-slate-400">{t("Administrator")}</p></div></div>
    <nav aria-label={t("Admin navigation")} className="space-y-1">{NAV_ITEMS.map(({ href, icon: Icon, label }) => { const active = pathname === href || (href !== "/admin/dashboard" && pathname.startsWith(`${href}/`)); return <Link key={label} href={href} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold transition ${active ? "bg-blue-600 text-white shadow-[0_5px_18px_rgba(37,99,235,.24)]" : "text-slate-300 hover:bg-blue-500/10 hover:text-white"}`}><Icon className="size-4 shrink-0" />{t(label)}</Link>; })}</nav>
    <div className="mt-auto rounded-xl border border-blue-400/15 bg-gradient-to-br from-blue-500/10 to-violet-500/[.04] p-3"><p className="text-xs font-semibold text-blue-100">{t("Platform overview")}</p><p className="mt-1 text-[10px] leading-4 text-slate-400">{t("Review learning activity and manage your platform.")}</p></div>
  </aside>;

  return <div className="min-h-screen bg-[#020817] text-slate-100 lg:flex">
    {mobileOpen && <button type="button" aria-label={t("Close navigation")} onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/70 lg:hidden" />}
    <div className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>{sidebar}<button type="button" aria-label={t("Close navigation")} onClick={() => setMobileOpen(false)} className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 lg:hidden"><X className="size-4" /></button></div>
    <div className="min-w-0 flex-1"><header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-blue-500/20 bg-[#020817]/90 px-4 backdrop-blur-xl sm:px-6"><button type="button" aria-label={t("Open navigation")} onClick={() => setMobileOpen(true)} className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-slate-200 lg:hidden"><Menu className="size-4" /></button><p className="text-xs font-semibold text-slate-400">{t("Admin workspace")}</p><div className="ml-auto"><AccountMenu user={user} /></div></header><main className="min-h-[calc(100vh-3.5rem)]">{children}</main></div>
  </div>;
}
