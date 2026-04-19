import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import connectToDatabase from "@/lib/mongodb";
import Task from "@/models/Task";
import TaskList from "@/app/dashboard/TaskList";
import Navbar from "@/app/dashboard/Navbar";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  await connectToDatabase();

  // Fetch tasks for the current user
  const tasks = await Task.find({ userId: (session.user as any).id }).sort({ createdAt: -1 });

  return (
    <>
      <Navbar user={session.user} />
      <main className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 className="title" style={{ marginBottom: 0, fontSize: '2rem' }}>My Tasks</h1>
        </div>
        <TaskList initialTasks={JSON.parse(JSON.stringify(tasks))} userId={(session.user as any).id} />
      </main>
    </>
  );
}
