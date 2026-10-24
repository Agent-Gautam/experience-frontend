"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import GoalDetailPanel from "./goal-detail-panel.component";
import GoalInput from "./goal-input.component";
import {
  getGoalControllerFindAllQueryKey,
  getGoalControllerFindOneQueryKey,
  useGoalControllerFindOne,
  useGoalControllerFindTasks,
  useGoalControllerRemove,
} from "../generated";
import { getTaskControllerFindAllQueryKey } from "@/modules/task/generated";
import type { GoalResponse } from "../generated/types";

type GoalDetailsContextValue = {
  openGoal: (goalId: number) => void;
  closeGoal: () => void;
  selectedGoalId: number | null;
};

const GoalDetailsContext = React.createContext<GoalDetailsContextValue | null>(
  null,
);

export function useGoalDetails() {
  return React.useContext(GoalDetailsContext);
}

function useIsMobile() {
  return React.useSyncExternalStore(
    React.useCallback((listener) => {
      const query = window.matchMedia("(max-width: 767px)");
      query.addEventListener("change", listener);
      return () => query.removeEventListener("change", listener);
    }, []),
    () => window.matchMedia("(max-width: 767px)").matches,
    () => false,
  );
}

export default function GoalDetailsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedGoalId, setSelectedGoalId] = React.useState<number | null>(
    null,
  );
  const [isEditing, setIsEditing] = React.useState(false);
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const goalId = selectedGoalId === null ? "" : String(selectedGoalId);
  const goalQuery = useGoalControllerFindOne(goalId, {
    query: { enabled: selectedGoalId !== null },
  });
  const tasksQuery = useGoalControllerFindTasks(goalId, {
    query: { enabled: selectedGoalId !== null },
  });
  const goal = goalQuery.data?.data as GoalResponse | undefined;

  const closeGoal = React.useCallback(() => {
    setSelectedGoalId(null);
    setIsEditing(false);
  }, []);

  const deleteMutation = useGoalControllerRemove({
    mutation: {
      onSuccess: async () => {
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: getGoalControllerFindAllQueryKey(),
          }),
          queryClient.invalidateQueries({
            queryKey: getTaskControllerFindAllQueryKey(),
          }),
        ]);
        closeGoal();
      },
    },
  });

  function handleDelete(selectedGoal: GoalResponse) {
    const warning =
      `Deleting "${selectedGoal.name}" will permanently delete its associated tasks as well. ` +
      "This action cannot be undone. Continue?";
    if (window.confirm(warning)) {
      deleteMutation.mutate({ id: String(selectedGoal.id) });
    }
  }

  function handleEditSuccess() {
    if (selectedGoalId !== null) {
      void queryClient.invalidateQueries({
        queryKey: getGoalControllerFindOneQueryKey(String(selectedGoalId)),
      });
    }
    setIsEditing(false);
  }

  const detail = goal ? (
    <GoalDetailPanel
      goal={goal}
      tasks={tasksQuery.data?.data ?? []}
      isLoadingTasks={tasksQuery.isLoading}
      hasTasksError={tasksQuery.isError}
      isDeleting={deleteMutation.isPending}
      deleteError={deleteMutation.isError}
      onClose={isMobile ? closeGoal : undefined}
      onEdit={() => setIsEditing(true)}
      onDelete={() => handleDelete(goal)}
    />
  ) : goalQuery.isError ? (
    <div className="p-6" role="alert">
      <p className="text-sm text-destructive">Could not load this goal.</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-3"
        onClick={() => void goalQuery.refetch()}
      >
        Try again
      </Button>
    </div>
  ) : (
    <p className="p-6 text-sm text-muted-foreground" role="status">
      Loading goal...
    </p>
  );

  const editForm = goal ? (
    <div className="min-h-0 flex-1 overflow-y-auto p-5">
      <div className="mb-3 flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setIsEditing(false)}
        >
          Cancel
        </Button>
      </div>
      <GoalInput
        key={`edit-${goal.id}`}
        initialGoal={goal}
        onSuccess={handleEditSuccess}
        className="max-w-none rounded-xl border-0 bg-transparent p-0 shadow-none"
      />
    </div>
  ) : null;

  const contextValue = React.useMemo(
    () => ({
      openGoal: (id: number) => {
        setSelectedGoalId(id);
        setIsEditing(false);
      },
      closeGoal,
      selectedGoalId,
    }),
    [closeGoal, selectedGoalId],
  );

  return (
    <GoalDetailsContext.Provider value={contextValue}>
      {children}

      <Sheet
        open={!isMobile && selectedGoalId !== null}
        onOpenChange={(open) => {
          if (!open) closeGoal();
        }}
      >
        <SheetContent
          side="right"
          className="gap-0 overflow-hidden border-l border-border bg-card p-0"
        >
          <SheetTitle className="sr-only">Goal details</SheetTitle>
          {isEditing ? editForm : detail}
        </SheetContent>
      </Sheet>

      <Dialog.Root
        open={isMobile && selectedGoalId !== null}
        onOpenChange={(open) => {
          if (!open) closeGoal();
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/35 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88svh] flex-col overflow-hidden rounded-t-2xl border border-border bg-background pb-[env(safe-area-inset-bottom)] shadow-2xl outline-none data-ending-style:translate-y-8 data-starting-style:translate-y-8 motion-reduce:transition-none">
            <div className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-muted-foreground/35" />
            <Dialog.Title className="sr-only">Goal details</Dialog.Title>
            {isEditing ? editForm : detail}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </GoalDetailsContext.Provider>
  );
}
