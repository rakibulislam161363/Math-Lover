"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, CalendarDays, CircleDollarSign, LayoutDashboard, Menu, UsersRound, X } from "lucide-react";
import AccountMenu from "@/components/ui/account-menu";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

const NAV_ITEMS = [
  { href: "/admin#dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin#courses", label: "Manage Courses", icon: BookOpen },
  { href: "/admin#live-classes", label: "Live Classes", icon: CalendarDays },
  { href: "/admin#students", label: "Students", icon: UsersRound },
  { href: "/admin#payments", label: "Payments", icon: CircleDollarSign },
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
  const sidebar = <aside className="flex h-full w-[250px] flex-col border-r border-blue-500/25 bg-[#040c1d] px-3 py-4">
    <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 border-b border-blue-400/15 px-2 pb-4 text-base font-extrabold text-white"><span className="flex size-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300"><BookOpen className="size-5" /></span>Math<span className="-ml-2 text-sky-400">Lover</span><span className="ml-auto rounded-full border border-blue-400/20 bg-blue-500/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-blue-200">Admin</span></Link>
    <div className="my-4 flex items-center gap-3 rounded-xl border border-blue-400/15 bg-blue-500/[.05] p-3"><div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-blue-300/60 bg-blue-950 text-xs font-bold text-blue-100">{user.avatarUrl ? <Image src={user.avatarUrl} alt="" width={44} height={44} unoptimized className="size-full object-cover" /> : initials}</div><div className="min-w-0"><p className="truncate text-xs font-bold text-white">{user.fullName}</p><p className="mt-0.5 text-[10px] text-slate-400">{t("Administrator")}</p></div></div>
    <nav aria-label={t("Admin navigation")} className="space-y-1">{NAV_ITEMS.map(({ href, icon: Icon, label }, index) => <Link key={label} href={href} onClick={() => setMobileOpen(false)} aria-current={index === 0 && pathname === "/admin" ? "page" : undefined} className={`flex h-10 items-center gap-3 rounded-lg px-3 text-xs font-semibold transition ${index === 0 && pathname === "/admin" ? "bg-blue-600 text-white shadow-[0_5px_18px_rgba(37,99,235,.24)]" : "text-slate-300 hover:bg-blue-500/10 hover:text-white"}`}><Icon className="size-4" />{t(label)}</Link>)}</nav>
    <div className="mt-auto rounded-xl border border-blue-400/15 bg-gradient-to-br from-blue-500/10 to-violet-500/[.04] p-3"><p className="text-xs font-semibold text-blue-100">{t("Platform overview")}</p><p className="mt-1 text-[10px] leading-4 text-slate-400">{t("Review learning activity and manage your platform.")}</p></div>
  </aside>;

  return <div className="min-h-screen bg-[#020817] text-slate-100 lg:flex">
    {mobileOpen && <button type="button" aria-label={t("Close navigation")} onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/70 lg:hidden" />}
    <div className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>{sidebar}<button type="button" aria-label={t("Close navigation")} onClick={() => setMobileOpen(false)} className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 lg:hidden"><X className="size-4" /></button></div>
    <div className="min-w-0 flex-1"><header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-blue-500/20 bg-[#020817]/90 px-4 backdrop-blur-xl sm:px-6"><button type="button" aria-label={t("Open navigation")} onClick={() => setMobileOpen(true)} className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-slate-200 lg:hidden"><Menu className="size-4" /></button><p className="text-xs font-semibold text-slate-400">{t("Admin workspace")}</p><div className="ml-auto"><AccountMenu user={user} /></div></header><main className="min-h-[calc(100vh-3.5rem)]">{children}</main></div>
  </div>;
}
