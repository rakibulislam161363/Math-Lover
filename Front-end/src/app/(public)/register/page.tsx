"use client";

import RegisterForm from "@/components/form/register-form";
import { useLanguage } from "@/providers/language.provider";

export default function RegisterPage() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#02090e] px-6 py-16 text-white">
      <section className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#07151c] p-8">
        <h1 className="text-3xl font-bold">{t("Create your account")}</h1>
        <p className="mt-2 text-slate-400">{t("Start your Math Lover journey.")}</p>
        <RegisterForm />
      </section>
    </main>
  );
}
