import React from 'react';
import { Calendar, Edit3, Trash2, Layers } from 'lucide-react';

const STATUS_LABELS = {
  todo: 'To Do',
  in_progress: 'In Progress',
  in_review: 'In Review',
  completed: 'Completed'
};

export default function TaskList({ tasks, onEdit, onDelete, onStatusChange }) {
  if (tasks.length === 0) {
    return (
      <div className="table-container empty-state">
        <Layers size={40} className="empty-state-icon" />
        <p>No tasks match the selected filters.</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="task-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Due Date</th>
            <th>Created</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const isOverdue =
              task.due_date &&
              new Date(task.due_date).toISOString().split('T')[0] < new Date().toISOString().split('T')[0] &&
              task.status !== 'completed';

            return (
              <tr key={task.id}>
                <td style={{ maxWidth: '300px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                    {task.title}
                  </div>
                  {task.description && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {task.description}
                    </div>
                  )}
                </td>
                <td>
                  <select
                    className="filter-select"
                    value={task.status}
                    onChange={(e) => onStatusChange(task.id, e.target.value)}
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="in_review">In Review</option>
                    <option value="completed">Completed</option>
                  </select>
                </td>
                <td>
                  <span className={`badge-priority badge-${task.priority}`}>
                    {task.priority}
                  </span>
                </td>
                <td>
                  <div className={`task-due ${isOverdue ? 'overdue' : ''}`}>
                    <Calendar size={13} />
                    <span>
                      {task.due_date
                        ? new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                        : 'None'}
                      {isOverdue && ' (Overdue)'}
                    </span>
                  </div>
                </td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  {new Date(task.created_at).toLocaleDateString()}
                </td>
                <td>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                    <button
                      className="btn-icon"
                      onClick={() => onEdit(task)}
                      title="Edit"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      className="btn-icon"
                      onClick={() => onDelete(task.id)}
                      title="Delete"
                      style={{ color: '#f87171' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
