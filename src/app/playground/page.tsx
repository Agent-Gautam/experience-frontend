import Link from "next/link";
import { RiCopperCoinLine, RiLayoutMasonryLine, RiArrowRightLine } from "@remixicon/react";

const SECTIONS = [
  {
    href: "/playground/primitives",
    icon: RiCopperCoinLine,
    title: "Primitives",
    description:
      "Core UI building blocks — Button, Card, Input, Select, Label, DurationPicker.",
    accent: "from-blue-500/20 to-indigo-500/10",
    border: "border-blue-500/20",
    iconColor: "text-blue-400",
  },
  {
    href: "/playground/custom",
    icon: RiLayoutMasonryLine,
    title: "Custom",
    description:
      "Feature components wired with domain logic — TaskCard, GoalInput.",
    accent: "from-amber-500/20 to-orange-500/10",
    border: "border-amber-500/20",
    iconColor: "text-amber-400",
  },
];

export default function PlaygroundIndexPage() {
  return (
    <div className="flex min-h-[calc(100svh-3rem)] flex-col items-center justify-center bg-background px-6 py-16 text-foreground">
      <div className="text-center mb-14 space-y-3">
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Development only
        </p>
        <h1
          className="text-5xl font-bold text-foreground"
          style={{ letterSpacing: "-0.03em", lineHeight: 1.05 }}
        >
          Playground
        </h1>
        <p className="mx-auto max-w-sm text-[15px] leading-relaxed text-muted-foreground">
          Inspect every component in isolation before wiring it to real data.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl">
        {SECTIONS.map(({ href, icon: Icon, title, description, accent, border, iconColor }) => (
          <Link
            key={href}
            href={href}
            className={[
              "group relative flex flex-col gap-4 rounded-3xl p-6",
              "border bg-card text-card-foreground",
              "transition-all duration-200",
              "hover:bg-muted hover:scale-[1.02] hover:shadow-lg",
              "active:scale-[0.99]",
              accent,
              border,
            ].join(" ")}
          >
            <div
              className={[
                "w-10 h-10 rounded-2xl flex items-center justify-center",
                "bg-secondary border border-border",
                iconColor,
              ].join(" ")}
            >
              <Icon className="size-5" />
            </div>

            <div className="space-y-1.5">
              <h2
                className="text-base font-semibold text-foreground"
                style={{ letterSpacing: "-0.02em" }}
              >
                {title}
              </h2>
              <p className="text-[13px] leading-relaxed text-muted-foreground">{description}</p>
            </div>

            <RiArrowRightLine
              className={[
                "size-4 self-end mt-auto",
                "text-muted-foreground transition-all duration-200",
                "group-hover:text-foreground group-hover:translate-x-0.5",
              ].join(" ")}
            />
          </Link>
        ))}
      </div>

      <p className="mt-12 text-[11px] tracking-wide text-muted-foreground">
        /playground · /playground/primitives · /playground/custom
      </p>
    </div>
  );
}

