"use client";

import { MapPin } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

const mapUrl =
  "https://www.google.com/maps?q=Khulna%2C%20Bangladesh&z=12&output=embed";
const directionsUrl = "https://www.google.com/maps/search/?api=1&query=Khulna%2C%20Bangladesh";

export default function ContactMapSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="contact-map-title"
      className="rounded-xl border border-[#173761] bg-[#071426] p-2.5"
    >
      <div className="mb-1.5 flex items-center gap-1.5">
        <MapPin aria-hidden="true" className="h-4 w-4 fill-[#3785f7] text-[#3785f7]" />
        <div>
          <h2
            id="contact-map-title"
            className="text-[10px] font-bold text-white"
          >
            {t("Find Us on Map")}
          </h2>
          <p className="text-[8px] text-slate-300">
            {t("Our location in Khulna, Bangladesh.")}
          </p>
        </div>
      </div>

      <div className="relative h-[86px] overflow-hidden rounded-lg border border-white/10">
        <iframe
          allowFullScreen
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={mapUrl}
          title={t("Map showing Math Lover in Khulna, Bangladesh")}
        />
        <a
          className="absolute bottom-1 right-1 rounded bg-[#071426]/90 px-2 py-1 text-[8px] font-semibold text-white hover:bg-blue-700"
          href={directionsUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          {t("View Larger Map")} →
        </a>
      </div>
    </section>
  );
}
