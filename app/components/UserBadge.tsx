"use client";

import React, { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Avatar, Box, Skeleton, Tooltip, Typography } from "@mui/material";

interface UserBadgeProps {
  userId: string;
}

interface UserData {
  name: string;
  avatar?: string;
}

export default function UserBadge({ userId }: UserBadgeProps) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const fetchUser = async () => {
      try {
        const ref = doc(db, "users", userId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setUser(snap.data() as UserData);
        }
      } catch (error) {
        console.error("❌ Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId]);

  if (loading)
    return (
      <Box className="flex items-center gap-2 mt-1">
        <Skeleton variant="circular" width={20} height={20} />
        <Skeleton variant="text" width={60} sx={{ bgcolor: "grey.700" }} />
      </Box>
    );

  if (!user)
    return (
      <Typography variant="caption" color="text.secondary">
        👤 Không tìm thấy
      </Typography>
    );

  return (
    <Tooltip title={user.name} arrow>
      <Box className="flex items-center gap-2 mt-1">
        <Avatar
          src={user.avatar || ""}
          alt={user.name}
          sx={{
            width: 22,
            height: 22,
            border: "1px solid rgba(255,255,255,0.1)",
            boxShadow: "0 0 4px rgba(255,255,255,0.15)",
            bgcolor: "grey.800",
            fontSize: "0.7rem",
          }}
        >
          {user.name?.[0]?.toUpperCase() || "?"}
        </Avatar>
        <Typography
          variant="caption"
          color="grey.300"
          sx={{
            maxWidth: 100,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {user.name}
        </Typography>
      </Box>
    </Tooltip>
  );
}
