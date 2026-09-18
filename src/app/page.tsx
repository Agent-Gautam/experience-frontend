"use client"

import { useTaskControllerFindAll } from "../generated";
import TaskCard from "../components/task.component";

export default function Home() {
  const { data: response, isLoading } = useTaskControllerFindAll();
  const tasks = response?.data;

  return (
    <div className="container mx-auto p-4 min-h-screen bg-gray-200">
      <h1 className="text-2xl font-bold mb-4">Tasks</h1>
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
