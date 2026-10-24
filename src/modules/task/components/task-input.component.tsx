"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import DurationPicker from "@/components/duration-picker.component";
import { Duration } from "@/lib/shared-types";

import { TaskTimedness } from "../generated/enums";
import {
  RiSearchLine,
  RiAddLine,
  RiFlagLine,
  RiTimeLine,
} from "@remixicon/react";
import { cn } from "@/lib/utils";
import { useGoalControllerFindAll } from "../../goal/generated";
import type { TaskContentDto } from "../generated/types";
import TaskContentsInput from "./task-contents-input.component";
import {
  getTaskControllerFindAllQueryKey,
  useTaskControllerCreate,
} from "../generated";

interface TaskInputProps {
  onSuccess?: () => void;
  className?: string;
}

export default function TaskInput({ onSuccess, className }: TaskInputProps) {
  const [name, setName] = React.useState("");
  const [goalId, setGoalId] = React.useState<string | null>(null);
  const [goalSearch, setGoalSearch] = React.useState("");
  const [timedness, setTimedness] = React.useState<TaskTimedness>(
    TaskTimedness.none,
  );
  const [timednessTime, setTimednessTime] = React.useState("");
  const [duration, setDuration] = React.useState<Duration>({
    hours: 0,
    minutes: 0,
  });
  const [contents, setContents] = React.useState<TaskContentDto[]>([]);
  const [isContentBusy, setIsContentBusy] = React.useState(false);

  const queryClient = useQueryClient();

  // Fetch available goals
  const { data: goalsResponse, isLoading: isLoadingGoals } =
    useGoalControllerFindAll();

  // Filter goals based on search query
  const filteredGoals = React.useMemo(() => {
    const goals = goalsResponse?.data ?? [];
    if (!goalSearch.trim()) return goals;
    return goals.filter((g) =>
      g.name.toLowerCase().includes(goalSearch.toLowerCase().trim()),
    );
  }, [goalsResponse?.data, goalSearch]);

  // Hook to create task
  const createTaskMutation = useTaskControllerCreate({
    mutation: {
      onSuccess: () => {
        // Reset form state
        setName("");
        setGoalId(null);
        setGoalSearch("");
        setTimedness(TaskTimedness.none);
        setTimednessTime("");
        setDuration({ hours: 0, minutes: 0 });
        setContents([]);

        // Invalidate task queries to refresh list
        queryClient.invalidateQueries({
          queryKey: getTaskControllerFindAllQueryKey(),
        });

        onSuccess?.();
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || createTaskMutation.isPending || isContentBusy) return;

    const totalMinutes = duration.hours * 60 + duration.minutes;

    let timednessValue: string | undefined = undefined;
    if (timedness !== TaskTimedness.none && timednessTime) {
      const [h, m] = timednessTime.split(":").map(Number);
      if (!isNaN(h) && !isNaN(m)) {
        const d = new Date();
        d.setHours(h, m, 0, 0);
        timednessValue = d.toISOString();
      }
    }

    createTaskMutation.mutate({
      data: {
        name: name.trim(),
        goalId: goalId ? Number(goalId) : undefined,
        timedness,
        timednessValue:
          timedness !== TaskTimedness.none ? timednessValue : undefined,
        duration: totalMinutes > 0 ? totalMinutes : undefined,
        contents: contents.filter((item) => item.content.trim().length > 0),
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "relative w-full max-w-xl overflow-hidden rounded-3xl",
        "border border-border bg-card text-card-foreground shadow-lg",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent"
      />

      <div className="relative flex flex-col gap-3 p-4">
        <Input
          id="task-name-input"
          type="text"
          placeholder="Add a task..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={createTaskMutation.isPending}
          aria-label="Task name"
          autoComplete="off"
          className="h-auto w-full rounded-xl border border-transparent bg-transparent px-3 py-2.5 text-base font-medium text-foreground shadow-none transition-colors placeholder:text-muted-foreground hover:border-border focus-visible:border-ring focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/30"
        />

        <TaskContentsInput
          contents={contents}
          onChange={setContents}
          onBusyChange={setIsContentBusy}
          disabled={createTaskMutation.isPending}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={goalId}
            onValueChange={(value) => setGoalId(value)}
            disabled={createTaskMutation.isPending}
          >
            <SelectTrigger
              size="sm"
              aria-label="Goal"
              className="h-9 max-w-full rounded-xl border border-border bg-input/50 text-[12px] text-foreground hover:bg-muted focus-visible:border-ring focus-visible:ring-ring/30 [&_svg]:text-muted-foreground"
            >
              <RiFlagLine className="size-3.5 text-muted-foreground" />
              <SelectValue placeholder="Choose a goal" />
            </SelectTrigger>
            <SelectContent className="min-w-56 rounded-2xl">
              <div
                className="sticky top-0 z-10 bg-popover p-1.5 pb-2"
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <div className="relative flex items-center">
                  <RiSearchLine className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search goals..."
                    value={goalSearch}
                    onChange={(e) => setGoalSearch(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    aria-label="Search goals"
                    className="h-8 rounded-xl bg-input/40 pl-8 pr-2 text-xs"
                  />
                </div>
              </div>

              <SelectGroup>
                <SelectLabel>Goals</SelectLabel>
                <SelectItem value={null}>
                  <span className="text-muted-foreground">No goal</span>
                </SelectItem>
                {isLoadingGoals ? (
                  <div className="px-3 py-2 text-xs text-muted-foreground">
                    Loading goals...
                  </div>
                ) : filteredGoals.length > 0 ? (
                  filteredGoals.map((goal) => (
                    <SelectItem key={goal.id} value={goal.id.toString()}>
                      {goal.name}
                    </SelectItem>
                  ))
                ) : (
                  <div className="px-3 py-2 text-xs text-muted-foreground">
                    No goals found
                  </div>
                )}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select
            value={timedness === TaskTimedness.none ? null : timedness}
            onValueChange={(value) => {
              if (value) {
                setTimedness(value as TaskTimedness);
                if (value === TaskTimedness.none) setTimednessTime("");
              }
            }}
            disabled={createTaskMutation.isPending}
          >
            <SelectTrigger
              size="sm"
              aria-label="Task timing"
              className="h-9 rounded-xl border border-border bg-input/50 text-[12px] text-foreground hover:bg-muted focus-visible:border-ring focus-visible:ring-ring/30 [&_svg]:text-muted-foreground"
            >
              <RiTimeLine className="size-3.5 text-muted-foreground" />
              <SelectValue placeholder="No timing" />
            </SelectTrigger>
            <SelectContent className="min-w-36 rounded-2xl">
              <SelectGroup>
                <SelectItem value={TaskTimedness.none}>No timing</SelectItem>
                <SelectItem value={TaskTimedness.deadline}>Deadline</SelectItem>
                <SelectItem value={TaskTimedness.scheduled}>
                  Scheduled
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          {timedness !== TaskTimedness.none && (
            <Input
              type="time"
              value={timednessTime}
              onChange={(e) => setTimednessTime(e.target.value)}
              disabled={createTaskMutation.isPending}
              aria-label={
                timedness === TaskTimedness.deadline
                  ? "Deadline time"
                  : "Scheduled time"
              }
              className="h-9 w-fit rounded-xl border border-border bg-input/50 px-3 text-xs text-foreground focus-visible:border-ring focus-visible:ring-ring/30"
            />
          )}

          <DurationPicker
            duration={duration}
            setDuration={setDuration}
            disabled={createTaskMutation.isPending}
            className="h-9 rounded-xl border-border bg-input/50 text-foreground hover:bg-muted focus-within:border-ring focus-within:ring-ring/30 [&_input]:text-foreground [&_span]:text-muted-foreground"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-3">
          {createTaskMutation.isError ? (
            <p
              className="mr-auto min-w-0 text-xs text-destructive"
              role="alert"
            >
              Could not add task. Try again.
            </p>
          ) : null}
          <Button
            type="submit"
            disabled={
              !name.trim() || createTaskMutation.isPending || isContentBusy
            }
            className="h-9 shrink-0 gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/85 active:scale-[0.97] disabled:shadow-none motion-reduce:transition-none motion-reduce:active:transform-none"
          >
            <RiAddLine className="size-4" />
            <span>
              {createTaskMutation.isPending ? "Adding..." : "Add task"}
            </span>
          </Button>
        </div>
      </div>
    </form>
  );
}
