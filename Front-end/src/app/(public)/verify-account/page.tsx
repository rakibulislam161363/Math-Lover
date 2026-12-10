"use client";

import { Suspense, use } from "react";
import VerifyAccountForm from "@/components/form/verify-account-form";
import { useLanguage } from "@/providers/language.provider";

export default function VerifyAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  return (
    <Suspense fallback={<VerificationLoading />}>
      <ResolvedVerifyPage searchParams={searchParams} />
    </Suspense>
  );
}

function VerificationLoading() {
  const { t } = useLanguage();

  return (
    <main className="grid min-h-screen place-items-center bg-[#02090e] px-6 text-white">
      <p className="text-sm text-slate-400">{t("Loading verification form...")}</p>
    </main>
  );
}

function ResolvedVerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email = "" } = use(searchParams);
  const { t } = useLanguage();

  return (
    <main className="grid min-h-screen place-items-center bg-[#02090e] px-6 text-white">
      <section className="max-w-md rounded-3xl border border-white/10 bg-[#07151c] p-8 text-center">
        <h1 className="text-3xl font-bold">{t("Verify your account")}</h1>
        <p className="mt-3 text-slate-400">
          {t("Enter the verification code sent to your email.")}
        </p>
        <VerifyAccountForm initialEmail={email} />
      </section>
    </main>
  );
}
