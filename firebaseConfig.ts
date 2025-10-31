// firebaseConfig.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// ⚙️ Cấu hình Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAs1LEj2WXO-6MvS7v2uWg5nPzVsqjbVf0",
  authDomain: "crud-3fd86.firebaseapp.com",
  projectId: "crud-3fd86",
  storageBucket: "crud-3fd86.appspot.com", // ⚠️ sửa lại cho đúng domain storage
  messagingSenderId: "663063195093",
  appId: "1:663063195093:web:5d892cb09a9d2016c7e15c",
};

// 🚀 Chống lỗi hot-reload trong Next.js dev mode
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
