"use client";

import type { ComponentType, KeyboardEvent, ReactNode } from "react";
import { motion } from "framer-motion";
import {
  RiCalendarLine,
  RiPulseLine,
  RiRepeatLine,
  RiTimeLine,
} from "@remixicon/react";
import { cn } from "@/lib/utils";
import { GoalResponse } from "../generated/types";
import { GoalState } from "../generated/enums";
import { useGoalDetails } from "./goal-details-provider.component";

type GoalCardProps = {
  goal: GoalResponse;
  selected?: boolean;
};

const STATE_CONFIG: Record<
  string,
  { dot: string; label: string; pill: string }
> = {
  [GoalState.active]: {
    dot: "bg-status-success-foreground",
    label: "Active",
    pill: "bg-status-success text-status-success-foreground",
  },
  [GoalState.paused]: {
    dot: "bg-status-warning-foreground",
    label: "Paused",
    pill: "bg-status-warning text-status-warning-foreground",
  },
  [GoalState.planned]: {
    dot: "bg-status-info-foreground",
    label: "Planned",
    pill: "bg-status-info text-status-info-foreground",
  },
};

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours && remainder) return `${hours}h ${remainder}m`;
  if (hours) return `${hours}h`;
  return `${remainder} min`;
}

function formatEndDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return `ends ${date.getDate()} ${date.toLocaleString("en-US", { month: "short" })}`;
}

function PriorityDots({ level }: { level: number }) {
  const clampedLevel = Math.max(0, Math.min(5, Math.floor(level)));

  return (
    <span
      role="img"
      aria-label={`Priority ${clampedLevel} of 5`}
      className="inline-flex shrink-0 items-center gap-0.5"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={cn(
            "size-1.5 rounded-full",
            index < clampedLevel ? "bg-primary" : "bg-muted-foreground/30",
          )}
        />
      ))}
    </span>
  );
}

function MetaChip({
  icon: Icon,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  children: ReactNode;
}) {
  return (
    <span className="flex items-center gap-1 text-[12px] font-medium text-muted-foreground">
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {children}
    </span>
  );
}

export default function GoalCard({ goal, selected }: GoalCardProps) {
  const goalDetails = useGoalDetails();
  const isSelected = selected ?? goalDetails?.selectedGoalId === goal.id;
  const state = STATE_CONFIG[goal.state] ?? STATE_CONFIG[GoalState.planned];
  const endDate = goal.endDate ? formatEndDate(goal.endDate) : "";
  const hasMeta = Boolean(
    (goal.defaultDurationPerTask != null && goal.defaultDurationPerTask > 0) ||
    (goal.sessionsPerWeek != null && goal.sessionsPerWeek > 0) ||
    endDate ||
    goal.progressTracking,
  );

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    goalDetails?.openGoal(goal.id);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.97 }}
      transition={{ type: "spring", bounce: 0, duration: 0.4 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => goalDetails?.openGoal(goal.id)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-md",
        isSelected && "border-primary ring-2 ring-primary/20",
        "cursor-pointer focus-visible:outline-2 focus-visible:outline-ring",
      )}
    >
      <div className="space-y-3 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {goal.icon && (
            <span
              aria-hidden="true"
              className="shrink-0 text-[18px] leading-none"
            >
              {goal.icon}
            </span>
          )}
          <h3 className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-[-0.015em] text-card-foreground">
            {goal.name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2 py-0.5",
              "text-[11px] font-medium tracking-[0.02em]",
              state.pill,
            )}
          >
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", state.dot)}
            />
            {state.label}
          </span>
          <PriorityDots level={goal.priority} />
        </div>

        {hasMeta && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {goal.defaultDurationPerTask != null &&
              goal.defaultDurationPerTask > 0 && (
                <MetaChip icon={RiTimeLine}>
                  {formatDuration(goal.defaultDurationPerTask)}
                </MetaChip>
              )}
            {goal.sessionsPerWeek != null && goal.sessionsPerWeek > 0 && (
              <MetaChip icon={RiRepeatLine}>
                {goal.sessionsPerWeek}×/wk
              </MetaChip>
            )}
            {endDate && <MetaChip icon={RiCalendarLine}>{endDate}</MetaChip>}
            {goal.progressTracking && (
              <MetaChip icon={RiPulseLine}>tracking</MetaChip>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
