"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, UserPlus } from "lucide-react";
import RegisterForm from "@/components/form/register-form";
import registerImage from "@/assets/auth/register-image.png";
import { useLanguage } from "@/providers/language.provider";

const learningBenefits = [
  "Join Classes (6–10)",
  "Watch Live & Recorded Classes",
  "Take Quizzes & Assignments",
  "Track Your Progress",
];

export default function RegisterPage() {
  const { t } = useLanguage();

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#020817] px-3 py-5 text-white sm:px-6 sm:py-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="absolute -bottom-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-indigo-600/10 blur-[130px]" />
      </div>

      <section className="section-enter relative w-full max-w-[980px] overflow-hidden rounded-[22px] border border-[#17427e] bg-[#030b1d] shadow-[0_24px_100px_rgba(0,0,0,0.55),0_0_40px_rgba(21,83,190,0.12)]">
        <header className="flex h-[60px] items-center justify-between border-b border-[#15315c] px-4 sm:px-6">
          <Link
            href="/"
            aria-label={t("Math Lover home")}
            className="relative block h-9 w-36"
          >
            <Image
              src="/math-lover-logo.png"
              alt="Math Lover"
              fill
              unoptimized
              sizes="144px"
              className="object-contain object-left"
            />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#224276] bg-[#08152d] px-3 py-1.5 text-[10px] font-medium text-slate-300 transition hover:border-blue-400/60 hover:text-white sm:text-xs"
          >
            <ArrowLeft aria-hidden="true" className="h-3 w-3" />
            {t("Back to Home")}
          </Link>
        </header>

        <div className="grid md:grid-cols-[0.95fr_1.05fr]">
          <aside className="relative flex min-h-[430px] flex-col overflow-hidden border-b border-[#15315c] bg-[radial-gradient(ellipse_at_50%_35%,rgba(16,74,175,0.26),transparent_58%),linear-gradient(160deg,#07152f,#030b1d_78%)] px-5 pb-6 pt-2 md:min-h-[590px] md:border-b-0 md:border-r">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 top-20 h-52 w-52 rounded-full bg-blue-500/10 blur-3xl"
            />
            <div className="relative min-h-[240px] flex-1 sm:min-h-[300px] md:min-h-[390px]">
              <Image
                src={registerImage}
                alt={t("Graduation cap and books")}
                fill
                priority
                sizes="(max-width: 768px) 90vw, 460px"
                className="auth-image-float object-contain object-bottom"
              />
            </div>
            <div className="relative z-10 mx-auto max-w-sm">
              <h1 className="text-center text-xl font-extrabold leading-tight text-white sm:text-2xl">
                {t("Start Your")}
                <br />
                <span className="text-blue-400">{t("Math Journey")}</span>
              </h1>
              <p className="mx-auto mt-2 max-w-xs text-center text-[11px] leading-5 text-slate-300 sm:text-xs">
                {t("Create your account and unlock a world of learning.")}
              </p>
              <ul className="mx-auto mt-4 grid max-w-xs gap-2">
                {learningBenefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-center gap-2 text-[10px] text-slate-200 sm:text-[11px]"
                  >
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-300">
                      <Check aria-hidden="true" className="h-3 w-3" />
                    </span>
                    {t(benefit)}
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="flex items-center justify-center px-5 py-7 sm:px-8 md:px-10">
            <div className="w-full max-w-[360px]">
              <div className="mb-1 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-blue-600/15 text-blue-300 shadow-[0_0_24px_rgba(37,99,235,0.28)]">
                  <UserPlus aria-hidden="true" className="h-5 w-5" />
                </span>
                <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">
                  {t("Create Account")}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {t("Fill in the details below.")}
                </p>
              </div>

              <RegisterForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
