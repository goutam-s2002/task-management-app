import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';

const WebSocketContext = createContext(null);

export function WebSocketProvider({ children }) {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [connectedClients, setConnectedClients] = useState(1);
  const [toasts, setToasts] = useState([]);
  const wsRef = useRef(null);
  const listenersRef = useRef(new Set());

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const subscribe = useCallback((callback) => {
    listenersRef.current.add(callback);
    return () => listenersRef.current.delete(callback);
  }, []);

  useEffect(() => {
    let reconnectTimeout = null;

    function connect() {
      let wsUrl = 'ws://localhost:5000/ws';

      if (import.meta.env.VITE_WS_URL) {
        wsUrl = import.meta.env.VITE_WS_URL;
      } else if (import.meta.env.VITE_API_URL) {
        const base = import.meta.env.VITE_API_URL.replace(/^http/, 'ws').replace(/\/$/, '');
        wsUrl = `${base}/ws`;
      }

      console.log('🔄 Connecting to WebSocket:', wsUrl);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('⚡ [WebSocket] Connected successfully');
        setIsConnected(true);

        if (user) {
          ws.send(JSON.stringify({
            type: 'USER_ACTIVE',
            userId: user.id,
            userName: user.name
          }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'CONNECTED') {
            setConnectedClients(data.payload.connectedClients || 1);
          } else if (data.type === 'CLIENT_COUNT') {
            setConnectedClients(data.payload.count || 1);
          }

          // Notify all registered listeners silently for instant UI sync
          listenersRef.current.forEach((cb) => {
            try {
              cb(data);
            } catch (err) {
              console.error('Error in WS subscriber callback:', err);
            }
          });
        } catch (err) {
          console.error('Error parsing WS message:', err);
        }
      };

      ws.onclose = () => {
        console.log('🔌 [WebSocket] Disconnected. Attempting reconnect in 3s...');
        setIsConnected(false);
        reconnectTimeout = setTimeout(connect, 3000);
      };

      ws.onerror = (err) => {
        console.error('⚠️ [WebSocket] Connection error');
        ws.close();
      };
    }

    connect();

    return () => {
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (wsRef.current) wsRef.current.close();
    };
  }, [user, addToast]);

  return (
    <WebSocketContext.Provider value={{ isConnected, connectedClients, subscribe, addToast, toasts }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export const useWebSocket = () => useContext(WebSocketContext);
