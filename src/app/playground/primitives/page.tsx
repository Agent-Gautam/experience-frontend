"use client";

import * as React from "react";
import Link from "next/link";
import { RiArrowLeftLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DurationPicker from "@/components/duration-picker.component";
import ThemeToggle from "@/components/ui/theme-toggle";
import { Duration } from "@/lib/shared-types";

// ---------------------------------------------------------------------------
// Section wrapper
// ---------------------------------------------------------------------------

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-[11px] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
        {title}
      </h2>
      <div className="flex flex-wrap gap-3 items-start">{children}</div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function PrimitivesPage() {
  const [duration, setDuration] = React.useState<Duration>({
    hours: 1,
    minutes: 30,
  });

  return (
    <div className="min-h-[calc(100svh-3rem)] bg-background px-6 py-10 text-foreground">
      <div className="mx-auto max-w-3xl space-y-12">
        {/* Back nav */}
        <Link
          href="/playground"
          className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <RiArrowLeftLine className="size-4" />
          Playground
        </Link>

        {/* Header */}
        <header className="space-y-1">
          <h1
            className="text-3xl font-bold text-foreground"
            style={{ letterSpacing: "-0.025em" }}
          >
            Primitives
          </h1>
          <p className="text-[14px] text-muted-foreground">
            Core UI building blocks. No live API data required.
          </p>
        </header>

        <Section title="Theme">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
            <ThemeToggle />
            <span className="text-sm text-muted-foreground">Switch the shared app theme</span>
          </div>
        </Section>

        {/* ── Button ─────────────────────────────── */}
        <Section title="Button — variants">
          <Button variant="default">Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </Section>

        <Section title="Button — sizes">
          <Button size="xs">XSmall</Button>
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" variant="outline" aria-label="Icon button">
            <span>★</span>
          </Button>
        </Section>

        <Section title="Button — states">
          <Button disabled>Disabled</Button>
          <Button variant="outline" disabled>
            Disabled outline
          </Button>
        </Section>

        {/* ── Input & Label ───────────────────────── */}
        <Section title="Input & Label">
          <div className="flex flex-col gap-1.5 w-60">
            <Label htmlFor="demo-input">Task name</Label>
            <Input id="demo-input" placeholder="e.g. Write unit tests" />
          </div>
          <div className="flex flex-col gap-1.5 w-60">
            <Label htmlFor="demo-disabled">Disabled</Label>
            <Input id="demo-disabled" placeholder="Disabled" disabled />
          </div>
          <div className="flex flex-col gap-1.5 w-60">
            <Label htmlFor="demo-error" aria-invalid>
              With error state
            </Label>
            <Input
              id="demo-error"
              placeholder="Something went wrong"
              aria-invalid="true"
            />
          </div>
        </Section>

        {/* ── Select ─────────────────────────────── */}
        <Section title="Select">
          <Select>
            <SelectTrigger className="w-52">
              <SelectValue placeholder="Pick a goal" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Goals</SelectLabel>
                <SelectItem value="goal-1">🚀 Ship v1</SelectItem>
                <SelectItem value="goal-2">📈 Improve onboarding</SelectItem>
                <SelectItem value="goal-3">💡 Reduce churn</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Section>

        {/* ── DurationPicker ──────────────────────── */}
        <Section title="DurationPicker">
          <div className="flex flex-col gap-2">
            <DurationPicker duration={duration} setDuration={setDuration} />
            <span className="text-xs text-muted-foreground">
              {duration.hours}h {duration.minutes}m
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <DurationPicker duration={{ hours: 0, minutes: 0 }} disabled />
            <span className="text-xs text-muted-foreground">disabled</span>
          </div>
        </Section>

        {/* ── Card ───────────────────────────────── */}
        <Section title="Card — default">
          <Card className="w-72">
            <CardHeader>
              <CardTitle>Card title</CardTitle>
              <CardDescription>Supporting description text.</CardDescription>
              <CardAction>
                <Button size="xs" variant="outline">
                  Action
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              Body content goes here. Cards are capped at 500 px by default.
            </CardContent>
            <CardFooter>
              <Button size="sm" className="w-full">
                Confirm
              </Button>
            </CardFooter>
          </Card>
        </Section>

        <Section title="Card — sm">
          <Card className="w-72" size="sm">
            <CardHeader>
              <CardTitle>Small card</CardTitle>
              <CardDescription>Reduced spacing variant.</CardDescription>
            </CardHeader>
            <CardContent>Uses smaller card-spacing token.</CardContent>
            <CardFooter>
              <Button size="xs" variant="outline" className="w-full">
                OK
              </Button>
            </CardFooter>
          </Card>
        </Section>
      </div>
    </div>
  );
}
