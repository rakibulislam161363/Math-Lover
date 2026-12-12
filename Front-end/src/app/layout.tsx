import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Providers from "@/providers";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Math Lover | Learn Math with Confidence · আত্মবিশ্বাসের সঙ্গে গণিত শিখুন",
  description:
    "Browse math courses and batches, compare admission fees, and learn with clear lessons and focused practice. গণিতের কোর্স ও ব্যাচ দেখুন, ভর্তি ফি তুলনা করুন এবং সহজ পাঠে শিখুন।",
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col bg-[#02090e]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
