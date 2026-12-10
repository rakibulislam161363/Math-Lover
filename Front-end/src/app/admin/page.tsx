"use client";

import { useLanguage } from "@/providers/language.provider";

export default function AdminPage() {
  const { t } = useLanguage();

  return (
    <>
      <h1 className="text-3xl font-bold">{t("Admin overview")}</h1>
      <p className="mt-3 text-slate-400">{t("Manage users, courses, payments, and notices.")}</p>
    </>
  );
}
