"use client";
import React, { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({
    id: "",
    title: "",
    description: "",
    assignee: "",
  });
  const [loading, setLoading] = useState(false);

  // Load tasks & users
  useEffect(() => {
    const q1 = query(collection(db, "tasks"));
    const unsub1 = onSnapshot(q1, (snapshot) => {
      setTasks(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const q2 = query(collection(db, "users"));
    const unsub2 = onSnapshot(q2, (snapshot) => {
      setUsers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as any);
    });

    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const resetForm = () =>
    setForm({ id: "", title: "", description: "", assignee: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    setLoading(true);
    try {
      if (form.id) {
        await updateDoc(doc(db, "tasks", form.id), {
          title: form.title,
          description: form.description,
          assignee: form.assignee || null,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "tasks"), {
          title: form.title,
          description: form.description,
          assignee: form.assignee || null,
          status: "todo",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      resetForm();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (task: any) => {
    setForm({
      id: task.id,
      title: task.title,
      description: task.description,
      assignee: task.assignee || "",
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa task này?")) return;
    await deleteDoc(doc(db, "tasks", id));
  };

  const formatDate = (ts: any) => {
    if (!ts) return "";
    const d = new Date(ts.toDate());
    return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, "0")}/${d.getFullYear()} ${d
      .getHours()
      .toString()
      .padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-gray-100 p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-center">🧱 Quản lý Task</h1>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="bg-neutral-900 p-5 rounded-2xl shadow-xl border border-neutral-800 flex flex-col gap-3 mb-8"
        >
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Tiêu đề..."
            className="bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Mô tả..."
            className="bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <select
            value={form.assignee}
            onChange={(e) => setForm({ ...form, assignee: e.target.value })}
            className="bg-neutral-800 border border-neutral-700 text-sm rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Người phụ trách --</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>

          <div className="flex justify-end gap-3">
            {form.id && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-neutral-700 hover:bg-neutral-600 px-4 py-2 rounded-lg text-sm"
              >
                Hủy
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium"
            >
              {loading
                ? "Đang lưu..."
                : form.id
                ? "Cập nhật Task"
                : "Thêm Task mới"}
            </button>
          </div>
        </form>

        {/* TASK LIST */}
        <div className="space-y-3">
          {tasks.length === 0 && (
            <p className="text-center text-gray-400">Chưa có task nào.</p>
          )}
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 hover:border-blue-500 transition-all"
            >
              <div className="flex justify-between items-center">
                <h2 className="font-semibold text-lg">{task.title}</h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(task)}
                    className="cursor-pointer text-blue-400 hover:text-blue-300 text-sm"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className=" cursor-pointer text-red-400 hover:text-red-300 text-sm"
                  >
                    🗑️
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-400 mt-1">
                {task.description || "Không có mô tả."}
              </p>
              {task.assignee && (
                <p className="text-xs text-gray-400 mt-1">
                  👤{" "}
                  {users.find((u) => u.id === task.assignee)?.name ||
                    "Người không xác định"}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                🕓 {formatDate(task.updatedAt)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
