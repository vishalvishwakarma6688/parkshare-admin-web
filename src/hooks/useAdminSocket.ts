import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { APP_CONFIG, QUERY_KEYS } from '@/constants';
import { useAuthStore } from '@/store';

export interface LiveAlert {
  id: string;
  type: string;
  title: string;
  body: string;
  createdAt: string;
}

export function useAdminSocket() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);

  useEffect(() => {
    if (!accessToken) {
      setConnected(false);
      return;
    }

    const socket: Socket = io(APP_CONFIG.WS_URL, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
    });

    const handleIncoming = (payload: { type?: string; title?: string; body?: string }) => {
      const alert: LiveAlert = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: payload.type ?? 'ALERT',
        title: payload.title ?? 'Live Operations Alert',
        body: payload.body ?? '',
        createdAt: new Date().toISOString(),
      };
      setAlerts((prev) => [alert, ...prev].slice(0, 5));

      // Keep counters & queues live without manual refresh
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.DASHBOARD });
      queryClient.invalidateQueries({ queryKey: ['admin', 'listings'] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.KYC_PENDING });
      queryClient.invalidateQueries({ queryKey: ['admin', 'disputes'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'payouts'] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN.CLAIMS });
    };

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('admin:alert', handleIncoming);
    socket.on('notification:new', handleIncoming);

    return () => {
      socket.disconnect();
      setConnected(false);
    };
  }, [accessToken, queryClient]);

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return { connected, alerts, dismissAlert };
}
