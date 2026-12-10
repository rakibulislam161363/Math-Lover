"use client";

import { useLanguage } from "@/providers/language.provider";

export default function LocalizedLoading({ message }: { message: string }) {
  const { t } = useLanguage();

  return <main className="min-h-screen px-6 py-14 text-slate-300">{t(message)}</main>;
}
