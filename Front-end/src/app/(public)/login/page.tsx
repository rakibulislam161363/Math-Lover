"use client";

import LoginForm from "@/components/form/login-form";
import { ArrowUpRight, BookOpenCheck, BrainCircuit, Sparkles } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

export default function LoginPage() {
  const { t } = useLanguage();

  return (
    <main className="relative isolate flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-[#02090e] px-4 py-12 text-white sm:px-6 lg:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-cyan-400/[0.08] blur-[120px]" />
        <div className="absolute -right-36 bottom-0 h-[30rem] w-[30rem] rounded-full bg-violet-500/[0.08] blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.018)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
      </div>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-cyan-200/15 bg-cyan-200/[0.06] px-3.5 py-2 text-xs font-medium tracking-wide text-cyan-100">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            {t("YOUR NEXT CHAPTER STARTS HERE")}
          </div>
          <h1 className="max-w-lg text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            {t("Make sense of")}
            <span className="block bg-gradient-to-r from-cyan-200 via-sky-300 to-violet-300 bg-clip-text text-transparent">
              {t("every equation.")}
            </span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-400 sm:text-lg">
            {t("Pick up where you left off. Your lessons, practice, and progress are ready when you are.")}
          </p>

          <div className="relative mt-10 hidden max-w-md sm:block">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-cyan-300/[0.08] to-violet-400/[0.06] blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#07151c]/80 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-200/10 bg-cyan-200/[0.08] text-cyan-200">
                    <BrainCircuit aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{t("Learning, made clearer")}</p>
                    <p className="mt-1 text-xs text-slate-400">{t("One step at a time")}</p>
                  </div>
                </div>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-slate-500" />
              </div>
              <div className="mt-7 flex items-end justify-between rounded-2xl border border-white/[0.06] bg-white/[0.025] px-5 py-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">{t("A little math")}</p>
                  <p className="mt-2 font-mono text-2xl tracking-wide text-cyan-100">f(x) = x² + 2x</p>
                </div>
                <BookOpenCheck aria-hidden="true" className="mb-1 h-5 w-5 text-violet-300" />
              </div>
              <div className="mt-4 flex gap-1.5" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-cyan-200" />
                <span className="h-1 w-6 rounded-full bg-cyan-200/40" />
                <span className="h-1 w-4 rounded-full bg-white/10" />
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="rounded-[1.75rem] border border-white/10 bg-[#07151c]/85 p-6 shadow-[0_24px_100px_rgba(0,0,0,0.38)] backdrop-blur-xl sm:p-9">
            <div className="mb-8">
              <p className="text-sm font-medium text-cyan-200">{t("Welcome back")}</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{t("Sign in to your account")}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {t("Enter your details below to continue learning.")}
              </p>
            </div>
            <LoginForm />
            <p className="mt-7 border-t border-white/[0.07] pt-5 text-center text-xs leading-5 text-slate-500">
              {t("By signing in, you can continue your Math Lover learning journey.")}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
