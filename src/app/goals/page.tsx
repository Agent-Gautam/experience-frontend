"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { RiAddLine, RiFlagLine, RiSearchLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import GoalCard from "@/modules/goal/components/goal-card.component";
import { useGoalDetails } from "@/modules/goal/components/goal-details-provider.component";
import GoalInput from "@/modules/goal/components/goal-input.component";
import { useGoalControllerFindAll } from "@/modules/goal/generated";
import type { GoalResponse } from "@/modules/goal/generated/types";
import { GoalState } from "@/modules/goal/generated/enums";
import { cn } from "@/lib/utils";

type GoalFilter = "all" | GoalState;

const FILTERS: { value: GoalFilter; label: string }[] = [
  { value: "all", label: "All goals" },
  { value: GoalState.active, label: "Active" },
  { value: GoalState.planned, label: "Planned" },
  { value: GoalState.paused, label: "Paused" },
];
const EMPTY_GOALS: GoalResponse[] = [];

function FilterButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-9 items-center gap-2 border-b-2 px-2.5 text-sm transition-colors",
        active
          ? "border-primary font-semibold text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
      <span className="text-xs tabular-nums text-muted-foreground">
        {count}
      </span>
    </button>
  );
}

export default function GoalsPage() {
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<GoalFilter>("all");
  const [isCreating, setIsCreating] = React.useState(false);
  const goalDetails = useGoalDetails();
  const selectedGoalId = goalDetails?.selectedGoalId ?? null;
  const goalsQuery = useGoalControllerFindAll();
  const goals: GoalResponse[] = goalsQuery.data?.data ?? EMPTY_GOALS;

  const stateCounts = React.useMemo(
    () => ({
      all: goals.length,
      [GoalState.active]: goals.filter(
        (goal) => goal.state === GoalState.active,
      ).length,
      [GoalState.planned]: goals.filter(
        (goal) => goal.state === GoalState.planned,
      ).length,
      [GoalState.paused]: goals.filter(
        (goal) => goal.state === GoalState.paused,
      ).length,
    }),
    [goals],
  );

  const filteredGoals = React.useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return [...goals]
      .filter((goal) => filter === "all" || goal.state === filter)
      .filter(
        (goal) =>
          !normalizedSearch ||
          goal.name.toLocaleLowerCase().includes(normalizedSearch),
      )
      .sort((first, second) => first.priority - second.priority);
  }, [filter, goals, search]);

  return (
    <main className="min-h-[calc(100svh-3rem)] bg-background px-4 py-6 text-foreground sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">
              Your work
            </p>
            <h1 className="text-3xl font-semibold leading-tight">Goals</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {goals.length} {goals.length === 1 ? "goal" : "goals"} in your
              collection
            </p>
          </div>
          <Button type="button" onClick={() => setIsCreating(true)}>
            <RiAddLine aria-hidden="true" />
            New goal
          </Button>
        </header>

        <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-md">
            <RiSearchLine
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                goalDetails?.closeGoal();
              }}
              placeholder="Search goals"
              aria-label="Search goals"
              className="pl-9"
            />
          </div>
          <div
            className="-mx-1 flex overflow-x-auto border-b border-border"
            role="group"
            aria-label="Filter goals by state"
          >
            {FILTERS.map(({ value, label }) => (
              <FilterButton
                key={value}
                label={label}
                count={stateCounts[value]}
                active={filter === value}
                onClick={() => {
                  setFilter(value);
                  goalDetails?.closeGoal();
                }}
              />
            ))}
          </div>
        </div>

        {goalsQuery.isLoading ? (
          <div className="mt-10 text-sm text-muted-foreground" role="status">
            Loading goals...
          </div>
        ) : goalsQuery.isError ? (
          <div className="mt-10 space-y-3" role="alert">
            <p className="text-sm text-destructive">
              Could not load goals. Check your connection and try again.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void goalsQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : goals.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center text-center">
            <RiFlagLine
              aria-hidden="true"
              className="mb-3 size-8 text-muted-foreground"
            />
            <h2 className="text-lg font-semibold">No goals yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Create your first goal to give your tasks a direction.
            </p>
            <Button
              type="button"
              className="mt-4"
              onClick={() => setIsCreating(true)}
            >
              <RiAddLine aria-hidden="true" />
              Create a goal
            </Button>
          </div>
        ) : filteredGoals.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <h2 className="font-semibold">No matching goals</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try another name or state filter.
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className={cn("mt-5 grid grid-cols-1 items-start")}>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredGoals.map((goal) => (
                <li key={goal.id}>
                  <GoalCard goal={goal} selected={selectedGoalId === goal.id} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <Dialog.Root open={isCreating} onOpenChange={setIsCreating}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup className="fixed inset-x-0 bottom-0 z-50 max-h-[92svh] overflow-y-auto rounded-t-2xl border border-border bg-background p-4 shadow-2xl outline-none data-ending-style:translate-y-8 data-starting-style:translate-y-8 md:inset-auto md:left-1/2 md:top-1/2 md:w-[min(36rem,calc(100vw-2rem))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:p-6 motion-reduce:transition-none">
            <Dialog.Title className="sr-only">Create a goal</Dialog.Title>
            <GoalInput
              onSuccess={() => setIsCreating(false)}
              className="max-w-none rounded-xl border-0 bg-transparent p-0 shadow-none"
            />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}
