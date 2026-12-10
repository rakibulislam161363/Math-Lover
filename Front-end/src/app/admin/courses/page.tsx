"use client";

import { useLanguage } from "@/providers/language.provider";

export default function AdminCoursesPage() {
  const { t } = useLanguage();

  return <h1 className="text-3xl font-bold">{t("Courses")}</h1>;
}
