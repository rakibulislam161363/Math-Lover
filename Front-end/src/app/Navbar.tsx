"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Info,
  LogIn,
  UserPlus,
} from "lucide-react";
import AccountMenu from "@/components/ui/account-menu";
import LanguageToggle from "@/components/ui/language-toggle";
import { useLanguage } from "@/providers/language.provider";
import { useGetMe } from "@/hooks/auth.hook";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";

const featureLinks = [
  {
    href: "/courses",
    label: "Courses",
    description: "Explore lessons by class",
    icon: BookOpen,
    tone: "bg-emerald-950/80 text-emerald-300",
  },
  {
    href: "/batches",
    label: "Batches",
    description: "See schedules and open seats",
    icon: CalendarDays,
    tone: "bg-indigo-950/80 text-violet-300",
  },
];

const mobileLinks = [
  ...featureLinks,
  {
    href: "/about",
    label: "About",
    description: "Learn about Math Lover",
    icon: Info,
    tone: "bg-cyan-950/80 text-cyan-300",
  },
  {
    href: "/login",
    label: "Login",
    description: "Continue learning",
    icon: LogIn,
    tone: "bg-slate-800 text-slate-200",
  },
  {
    href: "/register",
    label: "Register",
    description: "Create a student account",
    icon: UserPlus,
    tone: "bg-violet-600 text-white",
  },
];

function isActivePath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

function BrandMark({ label }: { label: string }) {
  return (
    <Link
      href="/"
      aria-label={label}
      className="relative block h-[31px] w-[124px] shrink-0 sm:h-9 sm:w-[144px]"
    >
      <Image
        src="/math-lover-logo.png"
        alt="Math Lover"
        fill
        priority
        sizes="(max-width: 640px) 124px, 144px"
        unoptimized
        className="object-contain"
      />
    </Link>
  );
}

function FeatureCard({
  href,
  label,
  description,
  icon: Icon,
  tone,
  onSelect,
  active = false,
}: (typeof mobileLinks)[number] & {
  onSelect?: () => void;
  active?: boolean;
}) {
  const className = `group relative flex min-h-24 flex-col items-center justify-center rounded-2xl border border-white/[0.04] px-3 py-3 text-center transition duration-200 hover:-translate-y-0.5 hover:border-cyan-200/30 hover:!bg-cyan-300/10 hover:!text-cyan-100 hover:brightness-110 focus:!bg-cyan-300/10 focus:!text-cyan-100 data-[active=true]:border-cyan-200/30 data-[active=true]:bg-cyan-300/10 data-[active=true]:text-cyan-100 ${tone}`;
  const content = (
    <>
      <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
        <Icon aria-hidden="true" className="h-4 w-4" />
      </span>
      <span className="text-sm font-semibold text-white">{label}</span>
      <span className="mt-0.5 text-[11px] leading-4 text-slate-300">
        {description}
      </span>
    </>
  );

  return (
    <Link
      href={href}
      onClick={onSelect}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : undefined}
      className={className}
    >
      {content}
    </Link>
  );
}

function MenuLink({
  href,
  children,
  className,
  active = false,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}) {
  return (
    <NavigationMenuLink
      href={href}
      render={<Link href={href} />}
      active={active}
      className={`relative rounded-full px-3 py-2 font-semibold text-slate-300 transition-colors hover:bg-cyan-300/10 hover:text-cyan-100 focus:bg-cyan-300/10 focus:text-cyan-100 data-[active=true]:bg-cyan-300/10 data-[active=true]:text-cyan-100 after:absolute after:bottom-1 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:rounded-full after:bg-cyan-300 after:transition-all after:duration-200 data-[active=true]:after:w-5 ${className ?? ""}`}
    >
      {children}
    </NavigationMenuLink>
  );
}

export default function Navbar() {
  const { t } = useLanguage();
  const { data: currentUserData, isPending: isUserPending } = useGetMe();
  const user = currentUserData?.data.user;
  const showGuestActions = !isUserPending && !user;
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const visibleMobileLinks = mobileLinks.filter(
    (link) =>
      showGuestActions ||
      (link.href !== "/login" && link.href !== "/register"),
  );
  const localizedMobileLinks = visibleMobileLinks.map((link) => ({
    ...link,
    label: t(link.label),
    description: t(link.description),
  }));

  return (
    <header className="sticky top-0 z-30 mx-auto w-full px-3 pt-3 sm:px-6 sm:pt-4">
      <Collapsible
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        className={`relative mx-auto max-w-5xl border border-cyan-100/15 shadow-[0_8px_32px_rgba(0,0,0,0.28),0_0_24px_rgba(80,190,255,0.08)] transition-[border-radius,background-color] duration-300 ${
          mobileOpen
            ? "rounded-[28px] bg-[#15151f] backdrop-blur-xl"
            : "rounded-full border-white/20 bg-[#061b22]/25 backdrop-blur-md"
        }`}
      >
        <div className="flex min-h-12 items-center justify-between gap-3 rounded-full px-4 text-sm text-slate-300 sm:px-5">
          <BrandMark label={t("Math Lover home")} />

          <NavigationMenu
            aria-label={t("Main navigation")}
            className="hidden md:flex"
          >
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <MenuLink href="/courses" active={isActivePath(pathname, "/courses")}>
                  {t("Courses")}
                </MenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <MenuLink href="/batches" active={isActivePath(pathname, "/batches")}>
                  {t("Batches")}
                </MenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <MenuLink href="/about" active={isActivePath(pathname, "/about")}>
                  {t("About")}
                </MenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <MenuLink href="/contact" active={isActivePath(pathname, "/contact")}>
                  {t("Contact")}
                </MenuLink>
              </NavigationMenuItem>
              {showGuestActions && (
                <>
                  <NavigationMenuItem>
                    <MenuLink href="/login" active={isActivePath(pathname, "/login")}>
                      {t("Login")}
                    </MenuLink>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <MenuLink
                      href="/register"
                      active={isActivePath(pathname, "/register")}
                      className="bg-violet-500 px-4 text-white hover:bg-violet-400 focus:bg-violet-400 data-[active=true]:bg-violet-400 data-[active=true]:text-white"
                    >
                      {t("Register")}
                    </MenuLink>
                  </NavigationMenuItem>
                </>
              )}
            </NavigationMenuList>
          </NavigationMenu>

          <LanguageToggle />
          {user ? (
            <AccountMenu user={user} />
          ) : isUserPending ? (
            <span
              aria-hidden="true"
              className="h-9 w-9 animate-pulse rounded-full bg-white/10"
            />
          ) : null}

          <CollapsibleTrigger
            aria-label={t(mobileOpen ? "Close navigation" : "Open navigation")}
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 md:hidden"
          >
            <span
              aria-hidden="true"
              className={`absolute h-[2px] w-[18px] rounded-full bg-slate-200 transition-transform duration-300 ease-in-out ${mobileOpen ? "translate-y-0 rotate-45" : "-translate-y-[6px]"}`}
            />
            <span
              aria-hidden="true"
              className={`absolute h-[2px] w-[18px] rounded-full bg-slate-200 transition-all duration-200 ease-in-out ${mobileOpen ? "scale-x-0 opacity-0" : "opacity-100"}`}
            />
            <span
              aria-hidden="true"
              className={`absolute h-[2px] w-[18px] rounded-full bg-slate-200 transition-transform duration-300 ease-in-out ${mobileOpen ? "translate-y-0 -rotate-45" : "translate-y-[6px]"}`}
            />
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent
          keepMounted
          className="overflow-hidden transition-all duration-300 ease-in-out data-[open]:animate-in data-[open]:fade-in-0 data-[open]:slide-in-from-top-2 data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:slide-out-to-top-2 md:hidden"
        >
          <nav
            aria-label={t("Mobile navigation")}
            className="border-t border-white/10 px-2 pb-3 pt-3 sm:px-3"
          >
            <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              {t("Explore Math Lover")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {localizedMobileLinks.map((link) => (
                <FeatureCard
                  key={link.href}
                  {...link}
                  active={isActivePath(pathname, link.href)}
                  onSelect={() => setMobileOpen(false)}
                />
              ))}
            </div>
          </nav>
        </CollapsibleContent>
      </Collapsible>
    </header>
  );
}
