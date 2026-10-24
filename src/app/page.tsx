"use client";

import TaskInput from "../modules/task/components/task-input.component";
import TaskCard from "../modules/task/components/task-card.component";
import { useTaskControllerFindAll } from "../modules/task/generated";
import Link from "next/link";

export default function Home() {
  const { data: response, isLoading } = useTaskControllerFindAll({
    include: "goal",
  });
  const tasks = response?.data;

  return (
    <div className="container mx-auto min-h-[calc(100svh-3rem)] bg-background p-4 text-foreground">
      <TaskInput />
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Tasks</h1>
        <Link
          href="/goals"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Browse goals
        </Link>
      </div>
      {isLoading && <p>Loading tasks...</p>}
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
