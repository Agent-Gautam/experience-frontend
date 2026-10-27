"use client";

import TaskCard from "@/modules/task/components/task-card.component";
import { useTaskControllerFindAll } from "@/modules/task/generated";

export default function TasksPage() {
  const { data: response, isLoading } = useTaskControllerFindAll({
    include: "goal",
  });
  const tasks = response?.data;

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View and manage all your tasks
        </p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading tasks...</p>}

      {!isLoading && tasks && tasks.length === 0 && (
        <p className="text-sm text-muted-foreground">No tasks found.</p>
      )}

      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks?.map((task) => (
          <li key={task.id}>
            <TaskCard task={task} />
          </li>
        ))}
      </ul>
    </div>
  );
}
