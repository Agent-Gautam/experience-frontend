"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  RiAddLine,
  RiCloseLine,
  RiArrowRightLine,
  RiCheckLine,
} from "@remixicon/react";
import { cn } from "@/lib/utils";
import { Duration } from "@/lib/shared-types";
import DurationPicker from "@/components/duration-picker.component";
import { GoalState } from "../generated/enums";
import {
  getGoalControllerFindAllQueryKey,
  useGoalControllerCreate,
  useGoalControllerUpdate,
} from "../generated";
import type { GoalResponse } from "../generated/types";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface GoalInputProps {
  onSuccess?: () => void;
  className?: string;
  initialGoal?: GoalResponse;
}

// ---------------------------------------------------------------------------
// Small sub-components
// ---------------------------------------------------------------------------

function Field({
  label,
  helper,
  children,
}: {
  label: string;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <label className="text-[13px] font-medium tracking-tight text-foreground">
          {label}
        </label>
        {helper && (
          <span className="text-[11px] tracking-wide text-muted-foreground">
            {helper}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function GlassInput(props: React.ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-2xl border border-border bg-input/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground",
        "outline-none transition-[color,box-shadow,background-color] duration-200",
        "focus:border-ring focus:bg-input focus:shadow-[0_0_0_3px_var(--ring)]",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        "motion-reduce:transition-none",
        props.className,
      )}
    />
  );
}

function Pill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="group/pill inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-1 text-xs text-secondary-foreground transition-colors hover:bg-accent">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="ml-0.5 rounded-full p-0.5 text-muted-foreground transition-colors hover:text-foreground active:scale-95"
        aria-label={`Remove ${label}`}
      >
        <RiCloseLine className="size-3" />
      </button>
    </span>
  );
}

function StateTab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex-1 rounded-xl py-2 text-xs font-medium transition-all duration-150 active:scale-[0.97]",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function GoalInput({
  onSuccess,
  className,
  initialGoal,
}: GoalInputProps) {
  // — core fields
  const [name, setName] = React.useState(initialGoal?.name ?? "");
  const [icon, setIcon] = React.useState(initialGoal?.icon ?? "");
  const [state, setState] = React.useState<GoalState>(
    initialGoal?.state ?? GoalState.active,
  );
  const [priority, setPriority] = React.useState<number | "">(
    initialGoal?.priority ?? "",
  );
  const [endDate, setEndDate] = React.useState(
    initialGoal?.endDate?.slice(0, 10) ?? "",
  );

  // — schedule
  const [sessionsPerWeek, setSessionsPerWeek] = React.useState<number | "">(
    initialGoal?.sessionsPerWeek ?? "",
  );
  const [duration, setDuration] = React.useState<Duration>(() => {
    const minutes = initialGoal?.defaultDurationPerTask ?? 30;
    return { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
  });

  // — purposes tag input
  const [purposes, setPurposes] = React.useState<string[]>(
    initialGoal?.purposes ?? [],
  );
  const [purposeInput, setPurposeInput] = React.useState("");

  // — extras
  const [progressTracking, setProgressTracking] = React.useState(
    initialGoal?.progressTracking ?? false,
  );
  const [bannerUrl, setBannerUrl] = React.useState(
    initialGoal?.bannerUrl ?? "",
  );
  const [showExtras, setShowExtras] = React.useState(false);

  // — submission
  const [submitted, setSubmitted] = React.useState(false);
  const queryClient = useQueryClient();

  const createGoalMutation = useGoalControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getGoalControllerFindAllQueryKey(),
        });
        resetForm();
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 2000);
        onSuccess?.();
      },
    },
  });
  const updateGoalMutation = useGoalControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getGoalControllerFindAllQueryKey(),
        });
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 2000);
        onSuccess?.();
      },
    },
  });

  function resetForm() {
    setName("");
    setIcon("");
    setState(GoalState.active);
    setPriority("");
    setEndDate("");
    setSessionsPerWeek("");
    setDuration({ hours: 0, minutes: 30 });
    setPurposes([]);
    setPurposeInput("");
    setProgressTracking(false);
    setBannerUrl("");
    setShowExtras(false);
  }

  function addPurpose() {
    const trimmed = purposeInput.trim();
    if (trimmed && !purposes.includes(trimmed)) {
      setPurposes((prev) => [...prev, trimmed]);
    }
    setPurposeInput("");
  }

  function handlePurposeKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addPurpose();
    } else if (
      e.key === "Backspace" &&
      purposeInput === "" &&
      purposes.length > 0
    ) {
      setPurposes((prev) => prev.slice(0, -1));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || priority === "") return;

    const durationMinutes = duration.hours * 60 + duration.minutes;

    const data = {
      name: name.trim(),
      icon: icon.trim() || undefined,
      state,
      priority: Number(priority),
      endDate: endDate || undefined,
      sessionsPerWeek:
        sessionsPerWeek !== "" ? Number(sessionsPerWeek) : undefined,
      defaultDurationPerTask: durationMinutes > 0 ? durationMinutes : undefined,
      purposes: purposes.length > 0 ? purposes : undefined,
      progressTracking,
      bannerUrl: bannerUrl.trim() || undefined,
    };

    if (initialGoal) {
      updateGoalMutation.mutate({ id: String(initialGoal.id), data });
    } else {
      createGoalMutation.mutate({ data });
    }
  }

  const isValid = name.trim().length > 0 && priority !== "";
  const isPending =
    createGoalMutation.isPending || updateGoalMutation.isPending;

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "relative w-full max-w-md rounded-[2rem] overflow-hidden",
        "border border-border bg-card text-card-foreground shadow-xl",
        className,
      )}
    >
      {/* Subtle gradient behind the form */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[2rem]"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, color-mix(in oklch, var(--primary) 16%, transparent) 0%, transparent 70%)",
        }}
      />

      <div className="relative flex flex-col gap-6 p-7">
        {/* ── Header ─────────────────────────────────────────── */}
        <div>
          <h2
            className="text-[22px] font-semibold text-card-foreground leading-tight"
            style={{ letterSpacing: "-0.025em" }}
          >
            {initialGoal ? "Edit Goal" : "New Goal"}
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Define what you are working toward.
          </p>
        </div>

        {/* ── Identity ───────────────────────────────────────── */}
        <div className="flex items-end gap-3">
          {/* Icon glyph */}
          <div className="shrink-0">
            <label className="mb-1.5 block text-[13px] font-medium tracking-tight text-foreground">
              Icon
            </label>
            <GlassInput
              type="text"
              maxLength={2}
              placeholder="🎯"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="w-14 text-center text-xl px-2"
              aria-label="Goal icon emoji"
            />
          </div>

          {/* Name */}
          <Field label="Goal name" helper="required">
            <GlassInput
              type="text"
              placeholder="e.g. Ship v1 by Q4"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              required
              aria-label="Goal name"
            />
          </Field>
        </div>

        {/* ── State segmented control ────────────────────────── */}
        <Field label="State">
          <div className="flex gap-1 rounded-2xl border border-border bg-muted p-1">
            {(
              [
                [GoalState.active, "Active"],
                [GoalState.planned, "Planned"],
                [GoalState.paused, "Paused"],
              ] as [GoalState, string][]
            ).map(([v, l]) => (
              <StateTab
                key={v}
                label={l}
                active={state === v}
                onClick={() => setState(v)}
              />
            ))}
          </div>
        </Field>

        {/* ── Priority + End date ────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority" helper="1 = most important">
            <GlassInput
              type="number"
              min={1}
              placeholder="e.g. 1"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value === "" ? "" : Number(e.target.value))
              }
              required
              aria-label="Goal priority"
            />
          </Field>

          <Field label="End date" helper="optional">
            <GlassInput
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="Goal end date"
            />
          </Field>
        </div>

        {/* ── Schedule ──────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Sessions / week" helper="optional">
            <GlassInput
              type="number"
              min={1}
              max={7}
              placeholder="e.g. 3"
              value={sessionsPerWeek}
              onChange={(e) =>
                setSessionsPerWeek(
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
              aria-label="Sessions per week"
            />
          </Field>

          <Field label="Default task duration" helper="optional">
            <DurationPicker
              duration={duration}
              setDuration={setDuration}
              className="w-full justify-start border-border bg-input/50 text-foreground hover:bg-muted focus-within:border-ring"
            />
          </Field>
        </div>

        {/* ── Purposes tag input ─────────────────────────────── */}
        <Field label="Purposes" helper="press Enter to add">
          <div
            className={cn(
              "flex flex-wrap gap-2 rounded-2xl border border-border bg-input/50 px-3 py-2.5",
              "transition-shadow duration-200 focus-within:border-ring focus-within:shadow-[0_0_0_3px_var(--ring)]",
            )}
          >
            {purposes.map((p) => (
              <Pill
                key={p}
                label={p}
                onRemove={() =>
                  setPurposes((prev) => prev.filter((x) => x !== p))
                }
              />
            ))}
            <input
              type="text"
              className="min-w-25 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              placeholder={
                purposes.length === 0 ? "Why does this matter?" : "Add another…"
              }
              value={purposeInput}
              onChange={(e) => setPurposeInput(e.target.value)}
              onKeyDown={handlePurposeKeyDown}
              onBlur={addPurpose}
              aria-label="Add a purpose"
            />
          </div>
        </Field>

        {/* ── Extras toggle ─────────────────────────────────── */}
        <div>
          <button
            type="button"
            onClick={() => setShowExtras((v) => !v)}
            className="flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground active:scale-[0.97]"
          >
            <RiAddLine
              className={cn(
                "size-3.5 transition-transform duration-200",
                showExtras && "rotate-45",
              )}
            />
            {showExtras ? "Hide extras" : "More options"}
          </button>

          {/* Extras panel */}
          <div
            className={cn(
              "overflow-hidden transition-all duration-300",
              showExtras ? "max-h-48 mt-4 opacity-100" : "max-h-0 opacity-0",
            )}
            style={
              {
                // respect reduced-motion — swap transition for instant reveal via JS class
              }
            }
          >
            <div className="space-y-4">
              {/* Progress tracking toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-foreground">
                    Progress tracking
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Track completion rate over time
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={progressTracking}
                  onClick={() => setProgressTracking((v) => !v)}
                  className={cn(
                    "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200",
                    progressTracking
                      ? "border-primary bg-primary/20"
                      : "border-border bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 left-0.5 size-5 rounded-full bg-background shadow-sm transition-transform duration-250 motion-reduce:transition-none",
                      progressTracking && "translate-x-5",
                    )}
                    style={{ willChange: "transform" }}
                  />
                </button>
              </div>

              {/* Banner URL */}
              <Field label="Banner image URL" helper="optional">
                <GlassInput
                  type="url"
                  placeholder="https://…"
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  aria-label="Banner image URL"
                />
              </Field>
            </div>
          </div>
        </div>

        {/* ── Submit ────────────────────────────────────────── */}
        <button
          type="submit"
          disabled={!isValid || isPending}
          className={cn(
            "group relative flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold",
            "transition-all duration-200 active:scale-[0.98]",
            // material
            "bg-primary text-primary-foreground shadow-md",
            "hover:bg-primary/85",
            "disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none",
            submitted && "bg-status-success text-status-success-foreground",
          )}
        >
          {submitted ? (
            <>
              <RiCheckLine className="size-4" />
              Goal created
            </>
          ) : isPending ? (
            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
          ) : (
            <>
              {initialGoal ? "Save changes" : "Create goal"}
              <RiArrowRightLine className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </>
          )}
        </button>

        {(createGoalMutation.isError || updateGoalMutation.isError) && (
          <p className="text-center text-xs text-destructive" role="alert">
            Something went wrong. Please try again.
          </p>
        )}
      </div>
    </form>
  );
}
