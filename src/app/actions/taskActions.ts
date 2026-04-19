"use server";

import connectToDatabase from "@/lib/mongodb";
import Task from "@/models/Task";
import { revalidatePath } from "next/cache";

export async function addTask(userId: string, title: string, description: string, priority: string = 'Low') {
  if (!title) return { error: "Title is required" };
  
  await connectToDatabase();
  await Task.create({ title, description, userId, priority });
  revalidatePath("/dashboard");
  return { success: true };
}

export async function toggleTask(taskId: string, completed: boolean) {
  await connectToDatabase();
  await Task.findByIdAndUpdate(taskId, { completed });
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteTask(taskId: string) {
  await connectToDatabase();
  await Task.findByIdAndDelete(taskId);
  revalidatePath("/dashboard");
  return { success: true };
}
