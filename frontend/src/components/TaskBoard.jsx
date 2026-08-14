import React from 'react';
import TaskCard from './TaskCard';
import { CircleDot, Clock, AlertCircle, CheckCircle, Plus } from 'lucide-react';

const COLUMNS = [
  {
    id: 'todo',
    title: 'To Do',
    icon: CircleDot,
    color: '#f87171',
    glow: 'rgba(248, 113, 113, 0.15)'
  },
  {
    id: 'in_progress',
    title: 'In Progress',
    icon: Clock,
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.2)'
  },
  {
    id: 'in_review',
    title: 'In Review',
    icon: AlertCircle,
    color: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.15)'
  },
  {
    id: 'completed',
    title: 'Completed',
    icon: CheckCircle,
    color: '#4ade80',
    glow: 'rgba(74, 222, 128, 0.15)'
  }
];

export default function TaskBoard({ tasks, onEdit, onDelete, onStatusChange, onOpenCreateTask }) {
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    try {
      const dataStr = e.dataTransfer.getData('text/plain');
      if (dataStr) {
        const { taskId, currentStatus } = JSON.parse(dataStr);
        if (taskId && currentStatus !== targetStatus) {
          onStatusChange(taskId, targetStatus);
        }
      }
    } catch (err) {
      console.error('Drop error:', err);
    }
  };

  return (
    <div className="kanban-grid">
      {COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.id);
        const IconComponent = col.icon;

        return (
          <div
            key={col.id}
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="column-header">
              <div className="column-title" style={{ color: col.color }}>
                <IconComponent size={16} />
                <span>{col.title}</span>
              </div>
              <span className="column-count">{columnTasks.length}</span>
            </div>

            <div className="task-stack">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onStatusChange={onStatusChange}
                />
              ))}

              {columnTasks.length === 0 && (
                <div
                  style={{
                    padding: '2.5rem 1rem',
                    textAlign: 'center',
                    color: 'var(--text-dim)',
                    fontSize: '0.82rem',
                    border: '1px dashed var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <span>No tasks here</span>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                    onClick={() => onOpenCreateTask(col.id)}
                  >
                    <Plus size={12} /> Add Task
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
