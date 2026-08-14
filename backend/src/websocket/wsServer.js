const WebSocket = require('ws');

let wss = null;
const clients = new Set();

function initWebSocket(server) {
  wss = new WebSocket.Server({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    ws.isAlive = true;

    // Send connection confirmation
    ws.send(JSON.stringify({
      type: 'CONNECTED',
      payload: {
        timestamp: new Date().toISOString()
      }
    }));

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (message) => {
      try {
        const parsed = JSON.parse(message.toString());
        if (parsed.type === 'PING') {
          ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
        } else if (parsed.type === 'USER_ACTIVE') {
          ws.userId = parsed.userId;
          ws.userName = parsed.userName;
        }
      } catch (err) {
        console.error('⚠️ [WebSocket] Error parsing message:', err.message);
      }
    });

    ws.on('close', () => {
      // closed cleanly
    });

    ws.on('error', () => {
      try {
        ws.terminate();
      } catch (e) {}
    });
  });

  // Heartbeat check every 15 seconds to drop zombie connections
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) {
        return ws.terminate();
      }
      ws.isAlive = false;
      ws.ping();
    });
  }, 15000);

  wss.on('close', () => {
    clearInterval(interval);
  });

  return wss;
}

/**
 * Broadcast an event to all connected clients (or all except sender)
 * @param {string} event - Event name e.g. 'TASK_CREATED', 'TASK_UPDATED', 'TASK_DELETED'
 * @param {object} payload - Data payload to broadcast
 * @param {WebSocket} [excludeWs] - Optional client to exclude from broadcast
 */
function broadcast(event, payload, excludeWs = null) {
  if (!wss) return;

  const message = JSON.stringify({
    type: event,
    payload,
    timestamp: new Date().toISOString()
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client !== excludeWs) {
      client.send(message);
    }
  });
}

module.exports = {
  initWebSocket,
  broadcast
};
