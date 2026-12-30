"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, LockKeyhole, Mail } from "lucide-react";
import { requestPasswordReset, resetPassword } from "@/api/auth.api";
import { useLanguage } from "@/providers/language.provider";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (step === "email") {
        await requestPasswordReset(email.trim());
        setStep("reset");
      } else {
        await resetPassword({ email: email.trim(), otp: otp.trim(), newPassword });
        setStep("done");
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message.replace(/^\[POST\]\s*/, "") : "Password reset failed. Please try again.";
      setError(message || "Password reset failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#020817] px-4 py-8 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-0 size-96 rounded-full bg-blue-600/15 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-24 size-[28rem] rounded-full bg-indigo-600/10 blur-[130px]" />
      <section className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#17427e] bg-[#030b1d] shadow-[0_24px_100px_rgba(0,0,0,.55),0_0_40px_rgba(21,83,190,.12)]">
        <header className="flex items-center justify-between border-b border-[#15315c] px-5 py-4"><span className="text-sm font-extrabold tracking-wide">Math<span className="text-blue-400">Lover</span></span><Link href="/login" className="inline-flex items-center gap-1.5 text-xs text-slate-300 transition hover:text-white"><ArrowLeft className="size-3.5" />{t("Back to sign in")}</Link></header>
        <div className="px-5 py-8 sm:px-8">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-blue-400/20 bg-blue-500/15 text-blue-300"><KeyRound className="size-5" /></span>
          <h1 className="mt-4 text-center text-xl font-bold">{t("Reset your password")}</h1>
          <p className="mt-2 text-center text-xs leading-5 text-slate-400">{step === "email" ? t("Enter the email address for your account. We’ll send you a six-digit reset code.") : step === "reset" ? t("Enter the six-digit code from your email and choose a new password.") : t("Your password has been updated. You can now sign in with your new password.")}</p>

          {step === "done" ? <div className="mt-6"><p role="status" className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[.07] p-3 text-sm text-emerald-200"><CheckCircle2 className="size-4" />{t("Password reset successfully.")}</p><Link href="/login" className="mt-5 flex h-11 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold transition hover:bg-blue-500">{t("Sign in")}</Link></div> : <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-xs font-medium text-slate-200">{t("Email address")}<span className="relative mt-2 block"><Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} readOnly={step === "reset"} placeholder="you@example.com" className="h-11 w-full rounded-lg border border-[#1b315b] bg-[#08152d] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-400 read-only:opacity-70" /></span></label>
            {step === "reset" && <>
              <label className="block text-xs font-medium text-slate-200">{t("Six-digit reset code")}<span className="relative mt-2 block"><KeyRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" className="h-11 w-full rounded-lg border border-[#1b315b] bg-[#08152d] pl-10 pr-3 text-sm tracking-[.25em] text-white outline-none placeholder:text-slate-500 focus:border-blue-400" /></span></label>
              <label className="block text-xs font-medium text-slate-200">{t("New password")}<span className="relative mt-2 block"><LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><input type="password" required minLength={8} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder={t("At least 8 characters")} className="h-11 w-full rounded-lg border border-[#1b315b] bg-[#08152d] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-400" /></span></label>
            </>}
            {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-500/[.07] p-3 text-xs text-rose-200">{t(error)}</p>}
            <button type="submit" disabled={busy} className="h-11 w-full rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 text-sm font-bold text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60">{busy ? t("Please wait...") : step === "email" ? t("Send reset code") : t("Reset password")}</button>
            {step === "reset" && <button type="button" disabled={busy} onClick={async () => { setBusy(true); setError(""); try { await requestPasswordReset(email.trim()); } catch (cause) { setError(cause instanceof Error ? cause.message.replace(/^\[POST\]\s*/, "") : "Could not send a new code."); } finally { setBusy(false); } }} className="w-full text-xs font-semibold text-blue-300 transition hover:text-blue-200 disabled:opacity-60">{t("Send a new code")}</button>}
          </form>}
        </div>
      </section>
    </main>
  );
}
