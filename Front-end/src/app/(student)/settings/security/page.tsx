"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type ChangeEvent } from "react";
import { ArrowRight, Camera, LockKeyhole, Settings, ShieldCheck, UserRound } from "lucide-react";
import { uploadMyAvatar } from "@/api/users.api";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

export default function SettingsPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useGetMe();
  const user = data?.data.user;
  const initials = user?.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const [photoMessage, setPhotoMessage] = useState("");
  const [photoError, setPhotoError] = useState(false);
  const avatarMutation = useMutation({
    mutationFn: uploadMyAvatar,
    onSuccess: async () => {
      setPhotoMessage(t("Profile photo updated successfully."));
      setPhotoError(false);
      await queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onError: (error) => {
      setPhotoMessage(error instanceof Error ? error.message.replace(/^\[POST\]\s*/, "") : t("Could not update your profile photo."));
      setPhotoError(true);
    },
  });

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setPhotoMessage("");
    setPhotoError(false);
    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage(t("Profile photo must be 5 MB or smaller."));
      setPhotoError(true);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoMessage(t("Choose a JPG, PNG, or WebP image."));
      setPhotoError(true);
      return;
    }
    avatarMutation.mutate(file);
  }

  return (
    <main className="mx-auto w-full max-w-[1180px] px-3 py-4 text-white sm:px-6 sm:py-6">
      <header className="relative overflow-hidden rounded-2xl border border-blue-500/50 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.34),transparent_48%),linear-gradient(110deg,#07142e,#06112a_58%,#081b46)] px-5 py-4 sm:px-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-24 size-64 rounded-full border border-blue-400/10 shadow-[0_0_0_22px_rgba(37,99,235,.04),0_0_0_48px_rgba(37,99,235,.035)]" />
        <div className="relative flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-blue-300/30 bg-blue-500/15 text-blue-200 sm:size-16"><Settings className="size-8" /></span>
          <div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t("Settings")}</h1><p className="mt-1 text-xs text-slate-300 sm:text-sm">{t("Manage your account and preferences.")}</p></div>
        </div>
      </header>

      <section className="mt-3 overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]">
        <div className="flex items-center gap-3 border-b border-blue-400/15 px-4 py-3">
          <UserRound className="size-6 text-sky-300" />
          <div className="min-w-0 flex-1"><h2 className="text-sm font-bold">{t("Account Settings")}</h2><p className="text-[11px] text-slate-400">{t("Update your personal information.")}</p></div>
          <Link href="/profile" className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-blue-500">{t("Edit Profile")}</Link>
        </div>
        {isPending ? <div className="grid gap-4 p-4 sm:grid-cols-[220px_1fr] sm:items-center"><span className="mx-auto size-20 animate-pulse rounded-full bg-blue-400/10 sm:mx-0"/><div className="grid gap-3 sm:grid-cols-2"><span className="h-12 animate-pulse rounded-lg bg-blue-400/10"/><span className="h-12 animate-pulse rounded-lg bg-blue-400/10"/></div></div> : isError || !user ? <p role="alert" className="p-4 text-sm text-rose-300">{t("Could not load your account details.")}</p> : <div className="grid gap-5 p-4 sm:grid-cols-[220px_1fr] sm:items-center sm:px-6">
          <div className="flex items-center justify-center gap-4 sm:justify-start sm:border-r sm:border-blue-400/20 sm:pr-5">
            <div className="flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-sky-400 bg-gradient-to-br from-blue-500/25 to-indigo-950 text-xl font-extrabold text-blue-100 shadow-[0_0_24px_rgba(14,165,233,.2)]">{user.avatarUrl ? <img src={user.avatarUrl} alt={user.fullName} className="size-full object-cover" /> : initials || <UserRound className="size-8" />}</div>
            <div className="min-w-0"><p className="truncate text-sm font-bold">{user.fullName}</p><label htmlFor="profile-photo" className={`mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-400/30 px-2.5 py-1.5 text-[11px] font-semibold text-blue-200 transition hover:border-sky-400/60 hover:bg-blue-500/10 ${avatarMutation.isPending ? "pointer-events-none opacity-60" : ""}`}><Camera className="size-3.5" />{avatarMutation.isPending ? t("Uploading...") : t("Change Photo")}</label><input id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} disabled={avatarMutation.isPending} className="sr-only" aria-label={t("Change profile photo")} /></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ReadOnlyField label={t("Full Name")} value={user.fullName} />
            <ReadOnlyField label={t("Email Address")} value={user.email} />
          </div>
          {photoMessage && <p role={photoError ? "alert" : "status"} className={`text-xs sm:col-start-2 ${photoError ? "text-rose-300" : "text-emerald-300"}`}>{photoMessage}</p>}
        </div>}
      </section>

      <section className="mt-3 overflow-hidden rounded-xl border border-blue-500/40 bg-[#07152f]">
        <div className="flex items-center gap-3 border-b border-blue-400/15 px-4 py-3"><ShieldCheck className="size-6 text-sky-400" /><div><h2 className="text-sm font-bold">{t("Privacy & Security")}</h2><p className="text-[11px] text-slate-400">{t("Keep your account secure.")}</p></div></div>
        <Link href="/forgot-password" className="m-3 flex min-h-11 max-w-sm items-center gap-3 rounded-lg border border-blue-400/30 bg-[#091a39] px-3 text-xs font-semibold text-slate-200 transition hover:border-sky-400/60 hover:bg-blue-500/10 hover:text-white"><LockKeyhole className="size-4 text-blue-200" /><span className="flex-1">{t("Change Password")}</span><ArrowRight className="size-4 text-slate-400" /></Link>
      </section>
    </main>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return <label className="block min-w-0 text-[11px] font-semibold text-slate-300">{label}<input value={value} readOnly className="mt-1.5 h-10 w-full min-w-0 rounded-lg border border-blue-400/35 bg-[#091a39] px-3 text-xs text-slate-200 outline-none" /></label>;
}
