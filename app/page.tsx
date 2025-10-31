import TaskBoard from "./components/TaskBoard";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="p-6 max-w-6xl mx-auto">
        <TaskBoard />
      </main>
    </div>
  );
}
