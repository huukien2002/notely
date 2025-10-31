import { Timestamp } from "firebase/firestore";

/**
 * 🔧 Format Firestore Timestamp hoặc Date về dạng đọc được (theo vi-VN)
 * @param value - Firestore Timestamp | Date | number (ms)
 * @returns string | null
 */
export function formatDate(
  value?: Timestamp | Date | number | null
): string | null {
  if (!value) return null;

  let date: Date;

  if (value instanceof Timestamp) {
    date = value.toDate();
  } else if (value instanceof Date) {
    date = value;
  } else if (typeof value === "number") {
    date = new Date(value);
  } else {
    return null;
  }

  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
