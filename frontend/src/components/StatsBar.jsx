import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, Layers, Flame } from 'lucide-react';

export default function StatsBar({ stats }) {
  if (!stats) return null;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon-wrapper" style={{ background: '#f1f5f9', color: '#0f172a' }}>
          <Layers size={22} />
        </div>
        <div>
          <div className="stat-val">{stats.total || 0}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-wrapper" style={{ background: '#eff6ff', color: '#2563eb' }}>
          <Clock size={22} />
        </div>
        <div>
          <div className="stat-val">{stats.in_progress || 0}</div>
          <div className="stat-label">In Progress</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-wrapper" style={{ background: '#f0fdf4', color: '#16a34a' }}>
          <CheckCircle2 size={22} />
        </div>
        <div>
          <div className="stat-val">{stats.completed || 0}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-wrapper" style={{ background: '#fef2f2', color: '#dc2626' }}>
          <Flame size={22} />
        </div>
        <div>
          <div className="stat-val">{stats.urgent || 0}</div>
          <div className="stat-label">Urgent Priority</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon-wrapper" style={{ background: '#fff7ed', color: '#ea580c' }}>
          <AlertTriangle size={22} />
        </div>
        <div>
          <div className="stat-val">{stats.overdue || 0}</div>
          <div className="stat-label">Overdue Tasks</div>
        </div>
      </div>
    </div>
  );
}
