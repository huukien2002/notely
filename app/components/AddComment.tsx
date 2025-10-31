import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import React, { useState } from "react";

export default function AddComment({
  taskId,
  userId,
}: {
  taskId: string;
  userId: string;
}) {
  const [text, setText] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    await addDoc(collection(db, "tasks", taskId, "comments"), {
      text,
      userId,
      createdAt: serverTimestamp(),
    });

    setText("");
  };

  return (
    <form onSubmit={handleAdd} className="flex gap-2 mt-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Nhập bình luận..."
        className="flex-1 border border-gray-300 rounded p-2 text-sm"
      />
      <button className="bg-gray-800 text-white px-3 py-2 rounded text-sm">
        Gửi
      </button>
    </form>
  );
}
