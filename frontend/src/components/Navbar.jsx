import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../context/WebSocketContext';
import { CheckSquare, Wifi, WifiOff, Users, Database, LogOut, Plus, UserCheck } from 'lucide-react';

export default function Navbar({ onOpenCreateTask, onOpenAuthModal }) {
  const { user, logout } = useAuth();
  const { isConnected, connectedClients } = useWebSocket();

  return (
    <header className="navbar">
      <div className="nav-brand">
        <div className="nav-logo-icon">
          <CheckSquare size={20} />
        </div>
        <span>TaskFlow <span style={{ color: 'var(--primary)', fontWeight: 800 }}>Pro</span></span>
      </div>

      <div className="nav-badges">
        {/* User Info / Auth Button */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button className="btn btn-primary btn-sm" onClick={onOpenCreateTask}>
              <Plus size={15} />
              <span>New Task</span>
            </button>
            <div className="user-profile-badge">
              <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
              <span>{user.name}</span>
              <button
                className="btn-icon"
                onClick={logout}
                title="Log out"
                style={{ marginLeft: '0.3rem', width: '24px', height: '24px' }}
              >
                <LogOut size={13} />
              </button>
            </div>
          </div>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={onOpenAuthModal}>
            <UserCheck size={14} />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
