"use client";
import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebaseConfig";

export default function AddUser() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    await addDoc(collection(db, "users"), {
      name,
      email,
      avatar: "",
      createdAt: serverTimestamp(),
    });

    setName("");
    setEmail("");
  };

  return (
    <form onSubmit={handleAddUser} className="flex flex-col gap-2 mb-4">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Tên người dùng..."
        className="border border-gray-300 rounded p-2 text-sm"
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email..."
        className="border border-gray-300 rounded p-2 text-sm"
      />
      <button
        type="submit"
        className="bg-green-600 text-white px-4 py-2 rounded text-sm"
      >
        Thêm user
      </button>
    </form>
  );
}
