import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export function useAlerts(userId) {
  const ws = useRef(null);
  const qc = useQueryClient();

  useEffect(() => {
    // Only connect if we have a user
    if (!userId) return;

    const token = localStorage.getItem('access_token') || window.__token;
    if (!token) return;

    ws.current = new WebSocket(`ws://localhost:8001/ws/alerts/${token}`);
    
    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'ZOMBIE_ALERT') {
          qc.invalidateQueries({ queryKey: ['subscriptions'] });
        }
      } catch (e) {
        console.error('WS parse error:', e);
      }
    };

    ws.current.onclose = () => {
      console.log('WS connection closed');
    };

    ws.current.onerror = () => {
      ws.current?.close();
    };

    return () => {
      // PATCH: Cleanly close the connection without dangling references
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [userId]); // PATCH: Strict dependency on userId only, omitting qc
}
