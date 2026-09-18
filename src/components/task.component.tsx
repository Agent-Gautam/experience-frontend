"use client";

import { useEffect, useState } from "react";
import { TaskWithGoalResponse } from "../generated/models";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type TaskCardProps = {
  task: TaskWithGoalResponse;
};

export default function TaskCard({ task }: TaskCardProps) {
  const [state, setState] = useState(null);

  useEffect(() => {}, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{task.name}</CardTitle>
        <CardAction>{task.id}</CardAction>
      </CardHeader>
      {/* <CardContent></CardContent> */}
      <CardFooter>{task.duration}</CardFooter>
    </Card>
  );
}
