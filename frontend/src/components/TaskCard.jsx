import React from 'react';
import { Calendar, Edit3, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';

const STATUS_ORDER = ['todo', 'in_progress', 'in_review', 'completed'];

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const isOverdue =
    task.due_date &&
    new Date(task.due_date).toISOString().split('T')[0] < new Date().toISOString().split('T')[0] &&
    task.status !== 'completed';

  const currentIndex = STATUS_ORDER.indexOf(task.status);
  const canMoveLeft = currentIndex > 0;
  const canMoveRight = currentIndex < STATUS_ORDER.length - 1;

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ taskId: task.id, currentStatus: task.status }));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className="task-card"
      draggable
      onDragStart={handleDragStart}
    >
      <div className="task-card-top">
        <span className={`badge-priority badge-${task.priority}`}>
          {task.priority}
        </span>
        <div className="task-actions">
          <button
            className="btn-icon"
            onClick={() => onEdit(task)}
            title="Edit Task"
          >
            <Edit3 size={13} />
          </button>
          <button
            className="btn-icon"
            onClick={() => onDelete(task.id)}
            title="Delete Task"
            style={{ color: '#f87171' }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <h4 className="task-title">{task.title}</h4>
      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-footer">
        <div className={`task-due ${isOverdue ? 'overdue' : ''}`}>
          <Calendar size={13} />
          <span>
            {task.due_date
              ? new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
              : 'No due date'}
            {isOverdue && ' (Overdue)'}
          </span>
        </div>

        {/* Quick move buttons */}
        <div style={{ display: 'flex', gap: '3px' }}>
          {canMoveLeft && (
            <button
              className="btn-icon"
              style={{ width: '22px', height: '22px' }}
              title={`Move to ${STATUS_ORDER[currentIndex - 1].replace('_', ' ')}`}
              onClick={() => onStatusChange(task.id, STATUS_ORDER[currentIndex - 1])}
            >
              <ArrowLeft size={11} />
            </button>
          )}
          {canMoveRight && (
            <button
              className="btn-icon"
              style={{ width: '22px', height: '22px' }}
              title={`Move to ${STATUS_ORDER[currentIndex + 1].replace('_', ' ')}`}
              onClick={() => onStatusChange(task.id, STATUS_ORDER[currentIndex + 1])}
            >
              <ArrowRight size={11} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
