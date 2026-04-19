"use client";

import { useState, useTransition } from "react";
import { addTask, toggleTask, deleteTask } from "@/app/actions/taskActions";
import { toast } from "react-hot-toast";

export default function TaskList({ initialTasks, userId }: { initialTasks: any[], userId: string }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Low");
  const [filter, setFilter] = useState("All");
  const [isPending, startTransition] = useTransition();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    
    // Optimistic execution without complex server tracking to keep it snappy
    startTransition(async () => {
      const res = await addTask(userId, title, description, priority);
      if (res && res.error) {
        toast.error(res.error);
      } else {
        toast.success("Task added successfully");
        setTitle("");
        setDescription("");
        setPriority("Low");
      }
      // NextJS automatically re-fetches server component due to revalidatePath
    });
  };

  const handleToggle = async (taskId: string, currentStatus: boolean) => {
    // Optimistic UI updates
    setTasks(tasks.map(t => t._id === taskId ? { ...t, completed: !currentStatus } : t));
    await toggleTask(taskId, !currentStatus);
    toast.success(currentStatus ? "Task marked active" : "Task completed");
  };

  const handleDelete = async (taskId: string) => {
    setTasks(tasks.filter(t => t._id !== taskId));
    await deleteTask(taskId);
    toast.success("Task deleted");
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'Active') return !task.completed;
    if (filter === 'Completed') return task.completed;
    return true;
  });

  return (
    <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr', alignItems: 'start' }} className="grid-cols-md">
      
      <div className="glass-panel animate-fade-in" style={{ position: 'sticky', top: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Create New Task</h2>
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label htmlFor="title">Task Title</label>
            <input 
              type="text" 
              id="title" 
              className="input-field" 
              placeholder="E.g., Complete UI assignment"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required 
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description (optional)</label>
            <textarea 
              id="description" 
              className="input-field" 
              placeholder="Add some details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select 
              id="priority" 
              className="input-field" 
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              style={{ appearance: 'none', background: 'rgba(15, 23, 42, 0.6) url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.4-12.8z%22%2F%3E%3C%2Fsvg%3E") no-repeat right 1rem top 50%', backgroundSize: '0.65rem auto' }}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isPending}>
            {isPending ? "Adding..." : "Add Task"}
          </button>
        </form>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          {['All', 'Active', 'Completed'].map(f => (
            <button 
              key={f} 
              type="button"
              onClick={() => setFilter(f)}
              className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
            >
              {f}
            </button>
          ))}
        </div>

        {filteredTasks.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-muted)' }}>
            No tasks found. Create one to get started!
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task._id} className="glass-panel animate-fade-in" style={{ padding: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '1rem', background: task.completed ? 'rgba(30, 41, 59, 0.4)' : 'var(--glass-bg)', transition: 'all 0.3s' }}>
              <div 
                onClick={() => handleToggle(task._id, task.completed)}
                style={{
                  width: '24px', height: '24px', borderRadius: '50%', border: `2px solid ${task.completed ? 'var(--success)' : 'var(--glass-border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
                  backgroundColor: task.completed ? 'rgba(16, 185, 129, 0.2)' : 'transparent'
                }}
              >
                {task.completed && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--text-muted)' : 'var(--text-color)' }}>
                    {task.title}
                  </h3>
                  <span style={{ 
                    fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: '12px',
                    backgroundColor: task.priority === 'High' ? 'rgba(239, 68, 68, 0.2)' : task.priority === 'Medium' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                    color: task.priority === 'High' ? '#ef4444' : task.priority === 'Medium' ? '#f59e0b' : '#3b82f6',
                    fontWeight: 600
                  }}>
                    {task.priority || 'Low'}
                  </span>
                </div>
                {task.description && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>{task.description}</p>
                )}
              </div>

              <button 
                onClick={() => handleDelete(task._id)}
                style={{ background: 'transparent', border: 'none', color: 'var(--error)', cursor: 'pointer', padding: '0.25rem', opacity: 0.7 }}
                onMouseOver={(e: any) => e.currentTarget.style.opacity = '1'}
                onMouseOut={(e: any) => e.currentTarget.style.opacity = '0.7'}
                title="Delete Task"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          ))
        )}
      </div>

      <style jsx global>{`
        @media (min-width: 768px) {
          .grid-cols-md { grid-template-columns: 1fr 2fr !important; }
        }
      `}</style>
    </div>
  );
}
