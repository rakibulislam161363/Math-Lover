"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

const features = [
  {
    name: "Revenue",
    description: "Track revenue by source",
    icon: "$",
    color: "bg-emerald-500",
    surface: "bg-emerald-950/70",
  },
  {
    name: "Realtime",
    description: "Live visitor map and feed",
    icon: "◉",
    color: "bg-violet-500",
    surface: "bg-indigo-950/70",
  },
  {
    name: "Performance",
    description: "Monitor your web vitals",
    icon: "◴",
    color: "bg-amber-500",
    surface: "bg-amber-950/70",
  },
  {
    name: "Profiles",
    description: "Identify returning visitors",
    icon: "☺",
    color: "bg-pink-500",
    surface: "bg-fuchsia-950/50",
  },
];

function BrandMark() {
  return (
    <Link
      href="/"
      aria-label="Math Lover home"
      className="relative h-9 w-16 shrink-0 overflow-hidden rounded-md"
    >
      <Image
        src="/logo.png"
        alt="Math Lover"
        fill
        priority
        sizes="64px"
        unoptimized
        className="object-contain"
      />
    </Link>
  );
}

function FeatureCards({ onSelect }: { onSelect?: () => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {features.map((feature) => (
        <Link
          key={feature.name}
          href="#features"
          onClick={onSelect}
          className={`flex min-h-28 flex-col items-center justify-center rounded-2xl px-2 py-4 text-center transition hover:brightness-110 ${feature.surface}`}
        >
          <span
            aria-hidden="true"
            className={`mb-2 flex h-9 w-9 items-center justify-center rounded-full text-lg font-bold text-white ${feature.color}`}
          >
            {feature.icon}
          </span>
          <span className="text-sm font-semibold text-white">{feature.name}</span>
          <span className="mt-0.5 text-xs font-medium text-slate-300">
            {feature.description}
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-4 z-20 mx-auto w-[calc(100%-1rem)] max-w-5xl sm:top-6 sm:w-[calc(100%-3rem)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-2 -inset-y-1 rounded-full border border-cyan-100/35 bg-slate-100/[0.12] shadow-[0_0_24px_rgba(80,190,255,0.28),0_0_60px_rgba(139,92,246,0.2)] backdrop-blur-xl"
      />
      <nav
        aria-label="Main navigation"
        className="relative z-10 flex min-h-12 items-center justify-between rounded-full bg-[#15151f] px-4 text-sm text-slate-300 shadow-lg shadow-black/20 sm:px-5"
      >
        <BrandMark />

        <div className="hidden items-center gap-6 md:flex">
          <div className="relative">
            <button
              type="button"
              aria-expanded={featuresOpen}
              onClick={() => setFeaturesOpen((open) => !open)}
              className="flex items-center gap-1 font-semibold transition hover:text-white"
            >
              Features
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className={`h-3 w-3 transition-transform ${featuresOpen ? "rotate-180" : ""}`}
                fill="none"
              >
                <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            {featuresOpen && (
              <div className="absolute left-0 top-10 z-30 w-80 rounded-2xl border border-white/10 bg-[#15151f] p-3 shadow-2xl">
                <FeatureCards onSelect={() => setFeaturesOpen(false)} />
              </div>
            )}
          </div>
          <Link className="font-semibold transition hover:text-white" href="/payments">
            Pricing
          </Link>
          <Link className="font-semibold transition hover:text-white" href="#blog">
            Blog
          </Link>
          <Link className="font-semibold transition hover:text-white" href="#docs">
            Docs
          </Link>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <Link className="font-semibold transition hover:text-white" href="/settings/security">
            Login
          </Link>
          <Link
            className="rounded-full bg-violet-500 px-4 py-2 font-semibold text-white transition hover:bg-violet-400"
            href="/settings/security"
          >
            Register
          </Link>
        </div>

        <div className="flex items-center gap-3 md:hidden">
          {mobileOpen && (
            <>
              <Link className="font-semibold text-slate-300" href="/settings/security">
                Login
              </Link>
              <Link
                className="rounded-full bg-violet-500 px-3 py-1.5 font-semibold text-white"
                href="/settings/security"
              >
                Register
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            {mobileOpen ? (
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" fill="none">
                <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" fill="none">
                <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="absolute inset-x-0 top-0 -z-10 min-h-[calc(100dvh-0.5rem)] rounded-[24px] bg-[#15151f] px-2 pb-3 pt-16 shadow-2xl md:hidden">
          <p className="mb-3 px-3 text-sm font-medium text-slate-400">Features</p>
          <FeatureCards onSelect={() => setMobileOpen(false)} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href="/payments"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl bg-white/5 px-3 py-3 text-center font-semibold text-slate-200"
            >
              Pricing
            </Link>
            <Link
              href="#docs"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl bg-white/5 px-3 py-3 text-center font-semibold text-slate-200"
            >
              Docs
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
