import React from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import { Radio } from 'lucide-react';

export default function LiveActivityToast() {
  const { toasts } = useWebSocket();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          <Radio size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
