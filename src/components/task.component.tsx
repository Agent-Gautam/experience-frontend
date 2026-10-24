"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TaskWithGoalResponse } from "../modules/task/generated/types";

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
