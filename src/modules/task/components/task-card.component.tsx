"use client";

import { motion, AnimatePresence } from "framer-motion";
import { RiCheckLine, RiTimeLine } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { TaskWithGoalResponse } from "../generated/types";
import { TaskStatus } from "../generated/enums";
import { useGoalDetails } from "@/modules/goal/components/goal-details-provider.component";

type TaskCardProps = {
  task: TaskWithGoalResponse;
  onComplete?: (id: number) => void;
};

// Status dot color + label
const STATUS_CONFIG: Record<
  string,
  { dot: string; label: string; pill: string }
> = {
  [TaskStatus.completed]: {
    dot: "bg-status-success-foreground",
    label: "Completed",
    pill: "bg-status-success text-status-success-foreground",
  },
  [TaskStatus.missed]: {
    dot: "bg-status-danger-foreground",
    label: "Missed",
    pill: "bg-status-danger text-status-danger-foreground",
  },
  [TaskStatus.pending]: {
    dot: "bg-status-warning-foreground",
    label: "Pending",
    pill: "bg-status-warning text-status-warning-foreground",
  },
  [TaskStatus.scheduled]: {
    dot: "bg-status-info-foreground",
    label: "Scheduled",
    pill: "bg-status-info text-status-info-foreground",
  },
  [TaskStatus.open]: {
    dot: "bg-status-neutral-foreground",
    label: "Open",
    pill: "bg-status-neutral text-status-neutral-foreground",
  },
};

function formatDuration(minutes: number): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

export default function TaskCard({ task, onComplete }: TaskCardProps) {
  const goalDetails = useGoalDetails();
  const isCompleted = task.status === TaskStatus.completed;
  const cfg =
    STATUS_CONFIG[task.status ?? TaskStatus.open] ??
    STATUS_CONFIG[TaskStatus.open];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: isCompleted ? 0.55 : 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.97 }}
      transition={{ type: "spring", bounce: 0, duration: 0.4 }}
      whileTap={{ scale: 0.985, transition: { duration: 0.1 } }}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl",
        "bg-card text-card-foreground border border-border shadow-md",
        "cursor-default select-none",
      )}
    >
      <div className="px-4 py-3.5 space-y-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          {/* Task name */}
          <p
            className={cn(
              "flex-1 text-[14px] font-medium leading-snug tracking-[-0.01em]",
              isCompleted
                ? "line-through text-muted-foreground"
                : "text-foreground",
            )}
          >
            {task.name}
          </p>

          {/* Status pill */}
          {task.status && (
            <span
              className={cn(
                "shrink-0 flex items-center gap-1.5 rounded-full px-2 py-0.5",
                "text-[11px] font-medium tracking-[0.02em]",
                cfg.pill,
              )}
            >
              <span className={cn("size-1.5 rounded-full", cfg.dot)} />
              {cfg.label}
            </span>
          )}
        </div>

        {/* Meta row: duration + goal */}
        {(!!task.duration || task.goal) && (
          <div className="flex items-center gap-3">
            {task.duration != null && task.duration > 0 && (
              <span className="flex items-center gap-1 text-[12px] text-muted-foreground font-medium">
                <RiTimeLine className="size-3.5 shrink-0" />
                {formatDuration(task.duration)}
              </span>
            )}
            {task.goal && (
              <button
                type="button"
                onClick={() => goalDetails?.openGoal(task.goal!.id)}
                aria-label={`Open ${task.goal.name} goal details`}
                className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="text-[13px] leading-none">
                  {task.goal.icon}
                </span>
                <span className="truncate">{task.goal.name}</span>
              </button>
            )}
          </div>
        )}

        {/* Complete button — only shown when not completed */}
        <AnimatePresence initial={false}>
          {!isCompleted && (
            <motion.div
              key="complete-btn"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              className="overflow-hidden"
            >
              <motion.button
                whileTap={{ scale: 0.96, transition: { duration: 0.08 } }}
                onClick={() => onComplete?.(task.id)}
                className={cn(
                  "mt-0.5 w-full flex items-center justify-center gap-1.5",
                  "rounded-xl py-2 text-[13px] font-medium tracking-[-0.005em]",
                  "bg-secondary text-secondary-foreground",
                  "border border-border",
                  "transition-colors duration-150",
                  "hover:bg-accent hover:text-accent-foreground",
                  "active:bg-muted",
                  "@media (prefers-reduced-motion: reduce) { transition: opacity 150ms ease }",
                )}
              >
                <RiCheckLine className="size-3.5 shrink-0" />
                Mark complete
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
