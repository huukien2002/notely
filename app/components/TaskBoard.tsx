"use client";
import React, { useEffect, useState } from "react";
import {
  collection,
  query,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { db } from "@/firebaseConfig";
import TaskColumn from "./TaskColumn";

const STATUSES = ["todo", "in-progress", "done", "close"];

interface Task {
  id: string;
  title: string;
  status: string;
  position: number;
  description?: string;
  assigneeName?: string;
}

export default function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const q = query(collection(db, "tasks"));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Task, "id">),
      }));
      setTasks(list);
    });
    return unsub;
  }, []);

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    const newStatus = destination.droppableId;
    const newPosition = destination.index;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === draggableId
          ? { ...t, status: newStatus, position: newPosition }
          : t
      )
    );

    const ref = doc(db, "tasks", draggableId);
    await updateDoc(ref, { status: newStatus, position: newPosition });
  };

  return (
    <div className="p-6 bg-neutral-900 text-white min-h-screen">
      <h1 className="text-2xl font-bold mb-6">🔥 Notely Board</h1>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4">
          {STATUSES.map((status) => (
            <TaskColumn
              key={status}
              status={status}
              tasks={tasks.filter((t) => t.status === status)}
            />
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
