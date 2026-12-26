"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
} from "lucide-react";
import { useLogout } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";
import { toast } from "@/components/ui/toast";
import type { AuthenticatedUser } from "@/types";

function closeAccountMenu(event: React.MouseEvent<HTMLAnchorElement>) {
  const menu = event.currentTarget.closest("details");
  if (menu) menu.open = false;
}

export default function AccountMenu({ user }: { user: AuthenticatedUser }) {
  const { t } = useLanguage();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutateAsync: logout, isPending: isLoggingOut } = useLogout();
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  async function handleLogout() {
    try {
      await logout();
      queryClient.removeQueries({ queryKey: ["user"] });
      router.replace("/login");
    } catch {
      toast.add({
        title: t("Logout failed"),
        description: t("Could not log out. Please try again."),
        type: "error",
      });
    }
  }

  return (
    <details className="group relative shrink-0">
      <summary
        aria-label={t("Open account menu")}
        className="flex h-9 w-9 cursor-pointer list-none items-center justify-center overflow-hidden rounded-full border border-cyan-100/20 bg-gradient-to-br from-cyan-950 to-violet-950 text-xs font-bold text-cyan-100 shadow-[0_0_16px_rgba(80,190,255,0.12)] transition hover:border-cyan-200/50 hover:shadow-[0_0_20px_rgba(80,190,255,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 [&::-webkit-details-marker]:hidden"
      >
        {user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="h-full w-full object-cover"
          />
        ) : (
          initials
        )}
      </summary>
      <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-cyan-100/15 bg-[#15151f] text-white shadow-2xl">
        <div className="border-b border-white/10 px-4 py-3">
          <p className="truncate text-sm font-semibold">{user.fullName}</p>
          <p className="truncate text-xs text-slate-400">{user.email}</p>
        </div>
        <nav
          aria-label={t("Account navigation")}
          className="flex flex-col p-1.5"
        >
          <Link
            href={user.role === "ADMIN" ? "/admin/payments" : "/dashboard"}
            onClick={closeAccountMenu}
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-200 transition hover:bg-cyan-300/10 hover:text-cyan-100"
          >
            <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
            {t(user.role === "ADMIN" ? "Admin Dashboard" : "Dashboard")}
          </Link>
          {user.role !== "ADMIN" && (
            <>
              <Link
                href="/dashboard/courses"
                onClick={closeAccountMenu}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-200 transition hover:bg-cyan-300/10 hover:text-cyan-100"
              >
                <BookOpen aria-hidden="true" className="h-4 w-4" />
                {t("My courses")}
              </Link>
              <Link
                href="/profile"
                onClick={closeAccountMenu}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-200 transition hover:bg-cyan-300/10 hover:text-cyan-100"
              >
                <UserRound aria-hidden="true" className="h-4 w-4" />
                {t("My Profile")}
              </Link>
              <Link
                href="/settings/security"
                onClick={closeAccountMenu}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-200 transition hover:bg-cyan-300/10 hover:text-cyan-100"
              >
                <Settings aria-hidden="true" className="h-4 w-4" />
                {t("Settings")}
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-rose-300 transition hover:bg-rose-400/10 disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            {isLoggingOut ? t("Logging out...") : t("Logout")}
          </button>
        </nav>
      </div>
    </details>
  );
}
