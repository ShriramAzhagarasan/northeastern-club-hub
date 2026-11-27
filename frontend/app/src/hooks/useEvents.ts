import { useCallback, useEffect, useRef, useState } from "react";
import { describeError, searchEvents, type ClubEvent, type EventFilters } from "../api";

export interface EventsState {
  events: ClubEvent[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

// Fetches events for the given filters. Name searches are debounced so typing doesn't
// fire a request per keystroke; out-of-order responses are ignored.
export const useEvents = (filters: EventFilters, debounceMs = 250): EventsState => {
  const [events, setEvents] = useState<ClubEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const latest = useRef(0);

  const { name, category, startDate, endDate } = filters;

  useEffect(() => {
    const requestId = ++latest.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await searchEvents({ name, category, startDate, endDate });
        if (requestId === latest.current) {
          setEvents(data);
          setError(null);
        }
      } catch (err) {
        if (requestId === latest.current) setError(describeError(err));
      } finally {
        if (requestId === latest.current) setLoading(false);
      }
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [name, category, startDate, endDate, nonce, debounceMs]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return { events, loading, error, reload };
};
