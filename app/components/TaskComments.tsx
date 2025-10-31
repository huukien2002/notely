"use client";
import React, { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import {
  Box,
  TextField,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

interface Comment {
  id: string;
  text: string;
  userId: string;
  createdAt?: any;
}

interface Props {
  taskId: string;
  currentUserId: string;
}

export default function TaskComments({ taskId, currentUserId }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");

  // 🔄 Realtime listen
  useEffect(() => {
    const q = query(
      collection(db, "tasks", taskId, "comments"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as any)));
    });
    return () => unsub();
  }, [taskId]);

  // ➕ Thêm comment
  const handleAdd = async () => {
    if (!newComment.trim()) return;
    await addDoc(collection(db, "tasks", taskId, "comments"), {
      text: newComment.trim(),
      userId: currentUserId,
      createdAt: serverTimestamp(),
    });
    setNewComment("");
  };

  // 🗑️ Xóa comment
  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa câu hỏi này?")) return;
    await deleteDoc(doc(db, "tasks", taskId, "comments", id));
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="subtitle1" sx={{ mb: 1 }}>
        💬 Question
      </Typography>

      <List dense sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: 1 }}>
        {comments.length === 0 && (
          <Typography variant="body2" sx={{ color: "gray", p: 2 }}>
            Chưa có câu hỏi nào.
          </Typography>
        )}
        {comments.map((c) => (
          <ListItem
            key={c.id}
            secondaryAction={
              c.userId === currentUserId && (
                <IconButton edge="end" onClick={() => handleDelete(c.id)}>
                  <DeleteIcon sx={{ color: "#888" }} />
                </IconButton>
              )
            }
          >
            <ListItemText
              primary={
                <Typography variant="body2" sx={{ color: "#fff" }}>
                  {c.text}
                </Typography>
              }
            //   secondary={
            //     <Typography variant="caption" sx={{ color: "gray" }}>
            //       Người dùng: {c.userId}
            //     </Typography>
            //   }
            />
          </ListItem>
        ))}
      </List>

      <Box sx={{ display: "flex", mt: 2, gap: 1 }}>
        <TextField
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Nhập câu hỏi..."
          fullWidth
          size="small"
          sx={{
            "& .MuiOutlinedInput-root": { color: "#fff" },
          }}
        />
        <Button variant="contained" onClick={handleAdd}>
          Gửi
        </Button>
      </Box>
    </Box>
  );
}
