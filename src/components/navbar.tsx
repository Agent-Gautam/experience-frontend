"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  RiHomeLine,
  RiCheckboxLine,
  RiFlag2Line,
  RiSparklingFill,
} from "@remixicon/react";
import type { RemixiconComponentType } from "@remixicon/react";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ui/theme-toggle";

interface NavItem {
  href: string;
  label: string;
  icon: RemixiconComponentType;
  exact?: boolean;
}

const NAV_TABS: NavItem[] = [
  { href: "/", label: "Home", icon: RiHomeLine, exact: true },
  { href: "/tasks", label: "Tasks", icon: RiCheckboxLine },
  { href: "/goals", label: "Goals", icon: RiFlag2Line },
];

function LogoMark() {
  return (
    <Link
      href="/"
      className="group flex items-center gap-2 select-none outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg px-1.5 py-1"
      aria-label="Experience Home"
    >
      <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-foreground/10 text-foreground transition-transform duration-200 group-hover:scale-105 active:scale-95">
        <RiSparklingFill size={15} aria-hidden="true" />
      </div>
      <span className="text-sm font-semibold tracking-tight text-foreground">
        experience
      </span>
    </Link>
  );
}

function NavTab({
  href,
  label,
  icon: Icon,
  exact,
  shouldReduceMotion,
}: NavItem & { shouldReduceMotion: boolean | null }) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

  return (
    <motion.div
      whileTap={{ scale: shouldReduceMotion ? 1 : 0.93 }}
      transition={{ type: "spring", bounce: 0, duration: 0.2 }}
      className="relative"
    >
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-4 py-1.5 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isActive
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        {isActive && (
          <motion.span
            layoutId="navbar-active-pill"
            className="absolute inset-0 rounded-xl bg-foreground/[0.08] dark:bg-foreground/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", bounce: 0, duration: 0.35 }
            }
          />
        )}

        <Icon size={18} aria-hidden="true" className="relative z-10" />
        <span className="relative z-10 text-[10px] font-medium leading-none tracking-wide">
          {label}
        </span>
      </Link>
    </motion.div>
  );
}

export default function Navbar() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.header
      role="banner"
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -16, scale: 0.98, filter: "blur(12px)" }
      }
      animate={
        shouldReduceMotion
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0.15 }
          : { type: "spring", bounce: 0, duration: 0.5 }
      }
      className={cn(
        "navbar-glass",
        "fixed left-1/2 top-4 z-50 -translate-x-1/2",
        "flex h-14 w-[calc(100%-2rem)] max-w-2xl items-center justify-between gap-2 px-3 sm:px-4",
        "rounded-2xl",
        "will-change-transform",
      )}
    >
      {/* Left: Experience logo */}
      <div className="flex shrink-0 items-center">
        <LogoMark />
      </div>

      {/* Center: Floating tab pills (icon top, text bottom) */}
      <nav aria-label="Main navigation" className="flex items-center gap-1">
        {NAV_TABS.map((tab) => (
          <NavTab key={tab.href} {...tab} shouldReduceMotion={shouldReduceMotion} />
        ))}
      </nav>

      {/* Right: Theme switcher */}
      <div className="flex shrink-0 items-center">
        <ThemeToggle />
      </div>
    </motion.header>
  );
}
