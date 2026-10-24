"use client";

import Link from "next/link";
import { RiArrowLeftLine } from "@remixicon/react";
import TaskCard from "@/modules/task/components/task-card.component";
import TaskInput from "@/modules/task/components/task-input.component";
import GoalCard from "@/modules/goal/components/goal-card.component";
import GoalInput from "@/modules/goal/components/goal-input.component";
import { TaskStatus } from "@/modules/task/generated/enums";
import { GoalState } from "@/modules/goal/generated/enums";

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const GOAL = { id: 1, name: "Ship v1", icon: "🚀" };

const MOCK_TASKS = [
  {
    id: 1,
    name: "Design system review",
    duration: 90,
    status: TaskStatus.pending,
    goal: GOAL,
  },
  {
    id: 2,
    name: "Write unit tests for auth module",
    duration: 45,
    status: TaskStatus.open,
    goal: GOAL,
  },
  {
    id: 3,
    name: "Deploy staging environment",
    duration: 20,
    status: TaskStatus.scheduled,
    goal: null,
  },
  {
    id: 4,
    name: "Refactor onboarding flow",
    duration: 120,
    status: TaskStatus.completed,
    goal: GOAL,
  },
  {
    id: 5,
    name: "Fix production crash on Safari",
    duration: 30,
    status: TaskStatus.missed,
    goal: null,
  },
  { id: 6, name: "No duration, no goal", status: TaskStatus.open, goal: null },
];

const MOCK_GOALS = [
  {
    id: 11,
    name: "Ship v1 to production",
    state: GoalState.active,
    priority: 4,
    icon: "🚀",
    defaultDurationPerTask: 45,
    sessionsPerWeek: 5,
    endDate: "2027-01-03T00:00:00.000Z",
    progressTracking: true,
    createdAt: "2026-09-01T00:00:00.000Z",
    updatedAt: "2026-10-19T00:00:00.000Z",
  },
  {
    id: 12,
    name: "Learn Rust",
    state: GoalState.planned,
    priority: 2,
    icon: "🦀",
    createdAt: "2026-10-10T00:00:00.000Z",
    updatedAt: "2026-10-10T00:00:00.000Z",
  },
  {
    id: 13,
    name: "Daily meditation practice",
    state: GoalState.paused,
    priority: 3,
    icon: "🧘",
    sessionsPerWeek: 7,
    defaultDurationPerTask: 15,
    progressTracking: true,
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-10-15T00:00:00.000Z",
  },
  {
    id: 14,
    name: "Read 24 books this year",
    state: GoalState.active,
    priority: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-18T00:00:00.000Z",
  },
];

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
      <h2 className="text-[11px] font-semibold tracking-[0.15em] text-white/30 uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function CustomPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] px-6 py-10">
      <div className="mx-auto max-w-3xl space-y-16">
        {/* Back nav */}
        <Link
          href="/playground"
          className="inline-flex items-center gap-1.5 text-[13px] text-white/40 transition-colors hover:text-white/70"
        >
          <RiArrowLeftLine className="size-4" />
          Playground
        </Link>

        {/* Header */}
        <header className="space-y-1">
          <h1
            className="text-3xl font-bold text-white"
            style={{ letterSpacing: "-0.025em" }}
          >
            Custom
          </h1>
          <p className="text-[14px] text-white/35">
            Feature components with domain logic. Uses mock data — no live API
            required.
          </p>
        </header>

        {/* ── TaskCard ─────────────────────────────────────── */}
        <Section title="TaskCard — all statuses">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
            {MOCK_TASKS.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </Section>

        {/* ── GoalCard ─────────────────────────────────────── */}
        <Section title="GoalCard — all states and metadata combinations">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
            {MOCK_GOALS.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        </Section>

        {/* ── TaskInput ────────────────────────────────────── */}
        <Section title="TaskInput">
          <div className="rounded-3xl bg-linear-to-br from-[#111] to-[#0d0d0d] p-4 sm:p-6">
            <TaskInput />
          </div>
        </Section>

        {/* ── GoalInput ────────────────────────────────────── */}
        <Section title="GoalInput">
          {/* Dark canvas so the glass form reads correctly */}
          <div className="rounded-3xl bg-linear-to-br from-[#111] to-[#0d0d0d] p-8 flex justify-center">
            <GoalInput />
          </div>
        </Section>
      </div>
    </div>
  );
}
