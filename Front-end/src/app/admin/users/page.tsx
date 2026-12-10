"use client";

import { useLanguage } from "@/providers/language.provider";

export default function AdminUsersPage() {
  const { t } = useLanguage();

  return <h1 className="text-3xl font-bold">{t("Users")}</h1>;
}
