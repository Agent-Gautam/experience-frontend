"use client";

import * as React from "react";
import { RiHourglassLine } from "@remixicon/react";
import { Input } from "@/components/ui/input";
import { Duration } from "@/lib/shared-types";
import { cn } from "@/lib/utils";

export interface DurationPickerProps {
  duration: Duration;
  setDuration?:
    | React.Dispatch<React.SetStateAction<Duration>>
    | ((duration: Duration) => void);
  onDurationChange?: (duration: Duration) => void;
  className?: string;
  disabled?: boolean;
}

export default function DurationPicker({
  duration,
  setDuration,
  onDurationChange,
  className,
  disabled = false,
}: DurationPickerProps) {
  const updateDuration = React.useCallback(
    (next: Partial<Duration>) => {
      const updated: Duration = {
        hours: Math.max(0, next.hours ?? duration.hours ?? 0),
        minutes: Math.max(
          0,
          Math.min(59, next.minutes ?? duration.minutes ?? 0),
        ),
      };

      if (setDuration) {
        if (typeof setDuration === "function") {
          setDuration(updated);
        }
      }
      onDurationChange?.(updated);
    },
    [duration, setDuration, onDurationChange],
  );

  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const parsed = rawVal === "" ? 0 : parseInt(rawVal, 10);
    if (!isNaN(parsed)) {
      updateDuration({ hours: Math.max(0, parsed) });
    }
  };

  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const parsed = rawVal === "" ? 0 : parseInt(rawVal, 10);
    if (!isNaN(parsed)) {
      updateDuration({ minutes: Math.max(0, Math.min(59, parsed)) });
    }
  };

  return (
    <div
      className={cn(
        "inline-flex justify-between items-center gap-1 h-8 rounded-3xl border border-border/40 bg-transparent px-2.5 py-1 text-xs text-foreground transition-[color,box-shadow,background-color] hover:bg-muted/50 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30",
        disabled && "opacity-50 pointer-events-none",
        className,
      )}
    >
      <RiHourglassLine className="size-3.5 text-muted-foreground shrink-0" />

      <div className="flex">
        {/* Hours input */}
        <div className="flex items-center gap-0.5">
          <Input
            type="number"
            min={0}
            max={99}
            placeholder="0"
            value={duration.hours === 0 ? "" : duration.hours}
            onChange={handleHoursChange}
            disabled={disabled}
            aria-label="Hours"
            className="h-auto w-5 text-center bg-transparent border-0 p-0 text-xs font-medium text-foreground placeholder:text-muted-foreground/60 shadow-none focus-visible:ring-0 focus-visible:border-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="text-[11px] text-muted-foreground select-none">
            h
          </span>
        </div>

        <span className="text-muted-foreground/40 select-none">:</span>

        {/* Minutes input */}
        <div className="flex items-center gap-0.5">
          <Input
            type="number"
            min={0}
            max={59}
            placeholder="0"
            value={duration.minutes === 0 ? "" : duration.minutes}
            onChange={handleMinutesChange}
            disabled={disabled}
            aria-label="Minutes"
            className="h-auto w-5 text-center bg-transparent border-0 p-0 text-xs font-medium text-foreground placeholder:text-muted-foreground/60 shadow-none focus-visible:ring-0 focus-visible:border-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="text-[11px] text-muted-foreground select-none">
            m
          </span>
        </div>
      </div>
    </div>
  );
}
