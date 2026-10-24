"use client";

import * as React from "react";
import Link from "next/link";
import { RiArrowLeftLine } from "@remixicon/react";
import TaskCard from "@/modules/task/components/task-card.component";
import TaskInput from "@/modules/task/components/task-input.component";
import GoalCard from "@/modules/goal/components/goal-card.component";
import GoalDetailPanel from "@/modules/goal/components/goal-detail-panel.component";
import GoalInput from "@/modules/goal/components/goal-input.component";
import TaskContentsInput from "@/modules/task/components/task-contents-input.component";
import MicrophoneRecorder from "@/modules/task/components/microphone-recorder.component";
import type { TaskContentDto } from "@/modules/task/generated/types";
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
      <h2 className="text-[11px] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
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
  const [playgroundContents, setPlaygroundContents] = React.useState<
    TaskContentDto[]
  >([]);
  const [recordingName, setRecordingName] = React.useState("");

  return (
    <div className="min-h-[calc(100svh-3rem)] bg-background px-6 py-10 text-foreground">
      <div className="mx-auto max-w-3xl space-y-16">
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
            Custom
          </h1>
          <p className="text-[14px] text-muted-foreground">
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

        <Section title="GoalDetailPanel">
          <div className="w-full max-w-xl overflow-hidden border border-border bg-card text-card-foreground">
            <GoalDetailPanel
              goal={MOCK_GOALS[0]}
              tasks={[
                {
                  id: 101,
                  name: "Review the release checklist",
                  status: "open",
                  timedness: "none",
                },
                {
                  id: 102,
                  name: "Publish the first production build",
                  status: "completed",
                  timedness: "none",
                  completedAt: "2026-10-20T12:00:00.000Z",
                },
              ]}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          </div>
        </Section>

        {/* ── TaskInput ────────────────────────────────────── */}
        <Section title="TaskInput">
          <div className="rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-md sm:p-6">
            <TaskInput />
          </div>
        </Section>

        <Section title="Task contents input">
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-md sm:p-6">
            <TaskContentsInput
              contents={playgroundContents}
              onChange={setPlaygroundContents}
            />
          </div>
        </Section>

        <Section title="Microphone recorder">
          <div className="flex w-full max-w-2xl flex-wrap items-center gap-3 rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-md sm:p-6">
            <MicrophoneRecorder
              onRecorded={(file) => setRecordingName(file.name)}
            />
            {recordingName ? (
              <span className="min-w-0 truncate text-sm text-muted-foreground">
                {recordingName}
              </span>
            ) : null}
          </div>
        </Section>

        {/* ── GoalInput ────────────────────────────────────── */}
        <Section title="GoalInput">
          <div className="flex justify-center rounded-3xl border border-border bg-card p-8 text-card-foreground shadow-md">
            <GoalInput />
          </div>
        </Section>
      </div>
    </div>
  );
}
