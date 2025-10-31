"use client";
import React, { useEffect, useState } from "react";
import { Draggable } from "@hello-pangea/dnd";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import {
  Timestamp,
  doc,
  updateDoc,
  collection,
  query,
  onSnapshot,
  getFirestore,
} from "firebase/firestore";
import UserBadge from "./UserBadge";
import { formatDate } from "@/utils/formatDate";
import { db } from "@/firebaseConfig";
import TaskComments from "./TaskComments";

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    description?: string;
    assignee?: string;
    updatedAt?: Timestamp;
    createdAt?: Timestamp;
    position: number;
  };
  index: number;
}

// 🎨 MUI Dark theme
const darkTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      paper: "#1f1f1f",
      default: "#121212",
    },
    primary: { main: "#2196f3" },
    text: { primary: "#fff", secondary: "#aaa" },
  },
  shape: { borderRadius: 10 },
});

export default function TaskCard({ task, index }: TaskCardProps) {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);

  const [form, setForm] = useState({
    title: task.title || "",
    description: task.description || "",
    assignee: task.assignee || "",
  });

  // 🔄 Lấy danh sách user từ Firestore
  useEffect(() => {
    const q2 = query(collection(db, "users"));
    const unsub2 = onSnapshot(q2, (snapshot) => {
      setUsers(snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
    });
    return () => unsub2();
  }, []);

  const handleUpdate = async () => {
    try {
      const ref = doc(db, "tasks", task.id);
      await updateDoc(ref, {
        title: form.title,
        description: form.description,
        assignee: form.assignee,
        updatedAt: new Date(),
      });
      setIsEditing(false);
      setOpen(false);
    } catch (err) {
      console.error("Lỗi cập nhật task:", err);
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <>
        <Draggable draggableId={task.id} index={index}>
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.draggableProps}
              {...provided.dragHandleProps}
              onClick={() => setOpen(true)}
              className="bg-neutral-800 border border-neutral-700 mb-3 p-3 rounded-xl shadow hover:border-blue-500 hover:bg-neutral-700 transition-all cursor-pointer select-none"
              style={provided.draggableProps.style}
            >
              {/* Tiêu đề task */}
              <div className="flex justify-between items-start">
                <p className="font-semibold text-gray-100 leading-snug">
                  {task.title}
                </p>
              </div>

              {/* Mô tả */}
              {task.description && (
                <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                  {task.description}
                </p>
              )}

              {/* Assignee */}
              {task.assignee && (
                <div className="mt-2">
                  <UserBadge userId={task.assignee} />
                </div>
              )}

              {/* Ngày cập nhật */}
              {task.createdAt && (
                <p className="text-[11px] text-gray-500 mt-2 italic">
                  🕒 Ngày tạo: {formatDate(task.createdAt)}
                </p>
              )}
            </div>
          )}
        </Draggable>

        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          fullWidth
          maxWidth="sm"
          PaperProps={{
            sx: {
              bgcolor: "#1f1f1f",
              color: "#fff",
              borderRadius: 2,
            },
          }}
        >
          <DialogTitle sx={{ borderBottom: "1px solid #333" }}>
            {isEditing ? "✏️ Chỉnh sửa Task" : "📋 Chi tiết Task"}
          </DialogTitle>

          <DialogContent sx={{ mt: 2 }}>
            {isEditing ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <TextField
                  label="Tiêu đề"
                  fullWidth
                  variant="outlined"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  sx={{
                    marginTop: 1,
                    "& .MuiOutlinedInput-root": { color: "#fff" },
                  }}
                />
                <TextField
                  label="Mô tả"
                  multiline
                  rows={3}
                  fullWidth
                  variant="outlined"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": { color: "#fff" },
                  }}
                />

                <FormControl fullWidth>
                  <InputLabel sx={{ color: "#ccc" }}>
                    Người thực hiện
                  </InputLabel>
                  <Select
                    value={form.assignee}
                    label="Người thực hiện"
                    onChange={(e) =>
                      setForm({ ...form, assignee: e.target.value })
                    }
                    sx={{
                      color: "#fff",
                      ".MuiOutlinedInput-notchedOutline": {
                        borderColor: "#555",
                      },
                    }}
                  >
                    <MenuItem value="">-- Chưa chọn --</MenuItem>
                    {users.map((u) => (
                      <MenuItem key={u.id} value={u.id}>
                        {u.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            ) : (
              <>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="h6" gutterBottom>
                    {task.title}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {task.assignee ? <UserBadge userId={task.assignee} /> : "—"}
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ mb: 2, color: "#ccc" }}>
                  {task.description || "—"}
                </Typography>
                <Typography variant="body2" sx={{ color: "gray" }}>
                  🕒 Ngày tạo: {formatDate(task.createdAt)}
                </Typography>
                {task.updatedAt && (
                  <Typography variant="body2" sx={{ color: "gray" }}>
                    🔄 Cập nhật: {formatDate(task.updatedAt)}
                  </Typography>
                )}
                <TaskComments taskId={task.id} currentUserId="user123" />
              </>
            )}
          </DialogContent>

          <DialogActions sx={{ borderTop: "1px solid #333", p: 2 }}>
            {isEditing ? (
              <>
                <Button color="inherit" onClick={() => setIsEditing(false)}>
                  Hủy
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleUpdate}
                >
                  Lưu
                </Button>
              </>
            ) : (
              <>
                <Button color="inherit" onClick={() => setOpen(false)}>
                  Đóng
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => setIsEditing(true)}
                >
                  Sửa
                </Button>
              </>
            )}
          </DialogActions>
        </Dialog>
      </>
    </ThemeProvider>
  );
}
