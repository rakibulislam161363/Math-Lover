"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "../Navbar";
import FooterSection from "./_component/home/footerSection";
import ScrollReveal from "./_component/ScrollReveal";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Suspense
        fallback={
          <header className="sticky top-0 z-30 mx-auto w-full px-3 pt-3 sm:px-6 sm:pt-4">
            <div className="mx-auto h-12 max-w-5xl rounded-full border border-cyan-100/15 bg-[#061b22]/25 backdrop-blur-md" />
          </header>
        }
      >
        <Navbar />
      </Suspense>
      {children}
      <Suspense fallback={<ScrollReveal><FooterSection /></ScrollReveal>}>
        <PublicFooter />
      </Suspense>
    </>
  );
}

function PublicFooter() {
  const pathname = usePathname();

  return (
    <ScrollReveal key={pathname}>
      <FooterSection
        compactSpacing={
          pathname === "/about" ||
          pathname === "/contact" ||
          pathname === "/courses" ||
          pathname === "/batches"
        }
      />
    </ScrollReveal>
  );
}
