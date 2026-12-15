"use client";

import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

const contactItems = [
  {
    title: "Email Us",
    detail: "mathlover.edu@gmail.com",
    icon: Mail,
    href: "mailto:mathlover.edu@gmail.com",
  },
  {
    title: "Call Us",
    detail: "01874753366",
    icon: Phone,
    href: "tel:+8801874753366",
  },
  {
    title: "Our Location",
    detail: "Khulna, Bangladesh",
    icon: MapPin,
  },
  {
    title: "Working Hours",
    detail: "Mon - Sat, 9 AM - 9 PM",
    icon: Clock3,
  },
];

export default function ContactInfoSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("Contact information")}
      className="mx-auto w-full max-w-[1180px] px-5 py-3 sm:px-8 lg:px-10"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {contactItems.map(({ title, detail, icon: Icon, href }) => {
          const content = (
            <>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1264f5] text-white shadow-[0_0_14px_rgba(18,100,245,0.35)]">
                <Icon aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-bold text-slate-100 sm:text-[11px]">
                  {t(title)}
                </span>
                <span className="mt-0.5 block truncate text-[9px] text-slate-300 sm:text-[10px]">
                  {t(detail)}
                </span>
              </span>
            </>
          );

          return href ? (
            <a
              key={title}
              href={href}
              className="flex min-h-[54px] items-center gap-2 rounded-xl border border-[#173761] bg-[#071426] px-2.5 py-2 transition hover:border-blue-500/60 sm:px-3"
            >
              {content}
            </a>
          ) : (
            <article
              key={title}
              className="flex min-h-[54px] items-center gap-2 rounded-xl border border-[#173761] bg-[#071426] px-2.5 py-2 sm:px-3"
            >
              {content}
            </article>
          );
        })}
      </div>
    </section>
  );
}
