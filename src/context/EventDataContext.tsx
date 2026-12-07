import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicEventPayload } from '../types/cloudx';

interface EventDataContextValue {
  data: PublicEventPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const EventDataContext = createContext<EventDataContextValue | undefined>(undefined);

export function EventDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicEventPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvent = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/event', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Unable to load CLOUDX 2026 event information.');
      }
      const payload = (await res.json()) as PublicEventPayload;
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load event data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchEvent();
  }, [fetchEvent]);

  return (
    <EventDataContext.Provider value={{ data, loading, error, refresh: fetchEvent }}>
      {children}
    </EventDataContext.Provider>
  );
}

export function useEventData() {
  const ctx = useContext(EventDataContext);
  if (!ctx) {
    throw new Error('useEventData must be used within EventDataProvider');
  }
  return ctx;
}
