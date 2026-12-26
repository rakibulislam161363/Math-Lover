"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CircleDollarSign, LayoutDashboard, ShieldCheck } from "lucide-react";
import AccountMenu from "@/components/ui/account-menu";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending, isError } = useGetMe();
  const user = data?.data.user;

  useEffect(() => {
    if (!isPending && (isError || !user)) {
      router.replace("/login");
    } else if (!isPending && user?.role !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [isError, isPending, router, user]);

  if (isPending) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#030712] text-slate-300">
        {t("Loading admin section...")}
      </main>
    );
  }

  if (isError || !user || user.role !== "ADMIN") return null;

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 lg:flex">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-white/10 bg-[#050D20] px-4 py-5 lg:flex">
        <Link href="/admin/payments" className="flex items-center gap-3 px-2 text-lg font-bold text-white">
          <span className="flex size-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
            <ShieldCheck className="size-6" />
          </span>
          Math<span className="-ml-3 text-blue-400">Lover</span>
          <span className="ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Admin</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-1" aria-label={t("Admin navigation")}>
          <Link
            href="/dashboard"
            className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
          >
            <LayoutDashboard className="size-[18px]" />
            {t("Main Dashboard")}
          </Link>
          <Link
            href="/admin/payments"
            aria-current={pathname === "/admin/payments" ? "page" : undefined}
            className="flex h-11 items-center gap-3 rounded-xl bg-blue-500/15 px-3 text-sm text-blue-200"
          >
            <CircleDollarSign className="size-[18px]" />
            {t("Payment Approvals")}
          </Link>
        </nav>
      </aside>
      <div className="min-w-0 flex-1 lg:ml-72">
        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-white/10 bg-[#030712]/92 px-4 backdrop-blur-xl sm:px-7">
          <Link href="/admin/payments" className="font-bold text-white lg:hidden">
            Math<span className="text-blue-400">Lover</span>
          </Link>
          <div className="ml-auto">
            <AccountMenu user={user} />
          </div>
        </header>
        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      </div>
    </div>
  );
}
