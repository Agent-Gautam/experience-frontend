"use client";

import { motion, AnimatePresence } from "framer-motion";
import { RiCheckLine, RiTimeLine } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { TaskWithGoalResponse } from "../generated/types";
import { TaskStatus } from "../generated/enums";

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
    dot: "bg-emerald-400",
    label: "Completed",
    pill: "bg-emerald-500/15 text-emerald-300",
  },
  [TaskStatus.missed]: {
    dot: "bg-red-400",
    label: "Missed",
    pill: "bg-red-500/15 text-red-300",
  },
  [TaskStatus.pending]: {
    dot: "bg-amber-400",
    label: "Pending",
    pill: "bg-amber-500/15 text-amber-300",
  },
  [TaskStatus.scheduled]: {
    dot: "bg-blue-400",
    label: "Scheduled",
    pill: "bg-blue-500/15 text-blue-300",
  },
  [TaskStatus.open]: {
    dot: "bg-white/25",
    label: "Open",
    pill: "bg-white/8 text-white/40",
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
        // Glass card — translucent material with backdrop blur
        "relative w-full overflow-hidden rounded-2xl",
        "bg-white/6 backdrop-blur-xl",
        "border border-white/9",
        // Soft shadow for depth
        "shadow-[0_2px_16px_rgba(0,0,0,0.35),0_1px_0_rgba(255,255,255,0.06)_inset]",
        "cursor-default select-none",
      )}
    >
      {/* Subtle top-edge specular highlight — conveys material depth */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />

      <div className="px-4 py-3.5 space-y-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          {/* Task name */}
          <p
            className={cn(
              "flex-1 text-[14px] font-medium leading-snug tracking-[-0.01em]",
              isCompleted ? "line-through text-white/30" : "text-white/90",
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
              <span className="flex items-center gap-1 text-[12px] text-white/35 font-medium">
                <RiTimeLine className="size-3.5 shrink-0" />
                {formatDuration(task.duration)}
              </span>
            )}
            {task.goal && (
              <span className="flex items-center gap-1.5 text-[12px] text-white/35 font-medium min-w-0">
                <span className="text-[13px] leading-none">
                  {task.goal.icon}
                </span>
                <span className="truncate">{task.goal.name}</span>
              </span>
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
                  // Translucent secondary surface — lighter than card
                  "bg-white/7 text-white/60",
                  "border border-white/8",
                  "transition-colors duration-150",
                  "hover:bg-white/11 hover:text-white/80",
                  "active:bg-white/5",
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
