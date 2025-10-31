"use client";
import React from "react";
import { Droppable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard";

interface Task {
  id: string;
  title: string;
  status: string;
  position: number;
  description?: string;
  assigneeName?: string;
}

interface TaskColumnProps {
  status: string;
  tasks: Task[];
}

export default function TaskColumn({ status, tasks }: TaskColumnProps) {
  return (
    <Droppable droppableId={status}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className="bg-neutral-800 rounded-xl p-4 w-72 min-h-[400px]"
        >
          <h2 className="text-lg font-semibold mb-3">{status.toUpperCase()}</h2>

          {tasks
            .sort((a, b) => a.position - b.position)
            .map((task, index) => (
              <TaskCard key={task.id} task={task} index={index} />
            ))}

          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
}
