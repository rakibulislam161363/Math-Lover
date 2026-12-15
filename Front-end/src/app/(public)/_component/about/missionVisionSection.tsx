"use client";

import Image from "next/image";
import missionImage from "@/assets/about/left.png";
import visionImage from "@/assets/about/right.png";
import { useLanguage } from "@/providers/language.provider";

const missionVisionItems = [
  {
    title: "Our Mission",
    description:
      "To make quality mathematics education accessible for every student, anytime and anywhere.",
    image: missionImage,
    imageAlt: "Target icon",
  },
  {
    title: "Our Vision",
    description:
      "To build a smarter, brighter future through better mathematics learning.",
    image: visionImage,
    imageAlt: "Eye icon",
  },
];

export default function MissionVisionSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("Our mission and vision")}
      className="mx-auto grid w-full max-w-[1180px] gap-3 px-5 py-5 sm:px-8 md:grid-cols-2 lg:px-10"
    >
      {missionVisionItems.map(({ title, description, image, imageAlt }) => (
        <article
          key={title}
          className="flex items-center gap-4 rounded-2xl border border-[#173761] bg-gradient-to-r from-[#08162c] to-[#0b1930] px-4 py-3"
        >
          <Image
            src={image}
            alt={t(imageAlt)}
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-full object-cover"
          />
          <div className="min-w-0">
            <h2 className="text-sm font-bold leading-5 text-white">
              {t(title)}
            </h2>
            <p className="text-xs leading-4 text-slate-300">{t(description)}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
