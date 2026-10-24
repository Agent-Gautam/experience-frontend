"use client";

import {
  RiCalendarLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiEditLine,
  RiPulseLine,
  RiRepeatLine,
  RiTimeLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { GoalResponse, TaskResponse } from "../generated/types";

type GoalDetailPanelProps = {
  goal: GoalResponse;
  tasks: TaskResponse[];
  isLoadingTasks?: boolean;
  hasTasksError?: boolean;
  isDeleting?: boolean;
  deleteError?: boolean;
  onClose?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours && remainder) return `${hours}h ${remainder}m`;
  if (hours) return `${hours}h`;
  return `${remainder} min`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatLabel(value?: string): string {
  if (!value) return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function GoalDetailPanel({
  goal,
  tasks,
  isLoadingTasks = false,
  hasTasksError = false,
  isDeleting = false,
  deleteError = false,
  onClose,
  onEdit,
  onDelete,
}: GoalDetailPanelProps) {
  return (
    <section
      className="flex min-h-0 flex-col"
      aria-labelledby="goal-detail-title"
    >
      {goal.bannerUrl ? (
        <div
          aria-hidden="true"
          className="h-32 shrink-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${JSON.stringify(goal.bannerUrl)})` }}
        />
      ) : null}

      <div className="flex items-start gap-3 px-5 pb-4 pt-5">
        {goal.icon ? (
          <span aria-hidden="true" className="pt-0.5 text-2xl leading-none">
            {goal.icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Priority {goal.priority}
            </span>
            <span className="size-1 rounded-full bg-border" />
            <span className="text-xs font-medium text-muted-foreground">
              {formatLabel(goal.state)}
            </span>
          </div>
          <h2
            id="goal-detail-title"
            className="mt-1 wrap-break-word text-xl font-semibold leading-tight text-foreground"
          >
            {goal.name}
          </h2>
        </div>
        {onClose ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close goal details"
            onClick={onClose}
            className="shrink-0"
          >
            <RiCloseLine aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2 px-5 pb-5">
        {onEdit ? (
          <Button type="button" variant="outline" size="sm" onClick={onEdit}>
            <RiEditLine aria-hidden="true" />
            Edit goal
          </Button>
        ) : null}
        {onDelete ? (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isDeleting}
            onClick={onDelete}
            aria-label="Delete goal and its tasks"
          >
            <RiDeleteBinLine aria-hidden="true" />
            {isDeleting ? "Deleting" : "Delete"}
          </Button>
        ) : null}
      </div>

      {deleteError ? (
        <p className="px-5 pb-4 text-sm text-destructive" role="alert">
          Could not delete this goal. Please try again.
        </p>
      ) : null}

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto border-t border-border px-5 py-5">
        <section aria-labelledby="goal-details-heading" className="space-y-3">
          <h3
            id="goal-details-heading"
            className="text-xs font-semibold uppercase text-muted-foreground"
          >
            Details
          </h3>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            {goal.endDate ? (
              <div className="col-span-2 flex items-center gap-2 text-sm">
                <RiCalendarLine className="size-4 shrink-0 text-muted-foreground" />
                <dt className="text-muted-foreground">Target date</dt>
                <dd className="ml-auto text-right text-foreground">
                  {formatDate(goal.endDate)}
                </dd>
              </div>
            ) : null}
            {goal.defaultDurationPerTask != null ? (
              <div className="flex items-center gap-2 text-sm">
                <RiTimeLine className="size-4 shrink-0 text-muted-foreground" />
                <dt className="text-muted-foreground">Task duration</dt>
                <dd className="ml-auto text-right text-foreground">
                  {formatDuration(goal.defaultDurationPerTask)}
                </dd>
              </div>
            ) : null}
            {goal.sessionsPerWeek != null ? (
              <div className="flex items-center gap-2 text-sm">
                <RiRepeatLine className="size-4 shrink-0 text-muted-foreground" />
                <dt className="text-muted-foreground">Sessions</dt>
                <dd className="ml-auto text-right text-foreground">
                  {goal.sessionsPerWeek} / week
                </dd>
              </div>
            ) : null}
            <div className="col-span-2 flex items-center gap-2 text-sm">
              <RiPulseLine className="size-4 shrink-0 text-muted-foreground" />
              <dt className="text-muted-foreground">Progress tracking</dt>
              <dd className="ml-auto text-right text-foreground">
                {goal.progressTracking ? "On" : "Off"}
              </dd>
            </div>
          </dl>
          {goal.purposes?.length ? (
            <ul className="flex flex-wrap gap-2 pt-1" aria-label="Purposes">
              {goal.purposes.map((purpose) => (
                <li
                  key={purpose}
                  className="rounded-full border border-border bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
                >
                  {purpose}
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section aria-labelledby="goal-tasks-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3
              id="goal-tasks-heading"
              className="text-xs font-semibold uppercase text-muted-foreground"
            >
              Tasks
            </h3>
            {!isLoadingTasks && !hasTasksError ? (
              <span className="text-xs tabular-nums text-muted-foreground">
                {tasks.length}
              </span>
            ) : null}
          </div>
          {isLoadingTasks ? (
            <p className="text-sm text-muted-foreground" role="status">
              Loading tasks...
            </p>
          ) : hasTasksError ? (
            <p className="text-sm text-destructive" role="alert">
              Could not load tasks for this goal.
            </p>
          ) : tasks.length ? (
            <ul className="divide-y divide-border">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="min-w-0 wrap-break-word text-sm text-foreground">
                    {task.name}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-xs text-muted-foreground",
                      task.status === "completed" &&
                        "text-status-success-foreground",
                    )}
                  >
                    {formatLabel(task.status)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No tasks are linked to this goal yet.
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
