import { useCallback, useEffect, useState } from "react";
import { fetchTournamentResults, type TournamentResults } from "../utils/api";

// The bundle supplies a reference fallback; this hook retains the last
// successful network snapshot only for the requested tournament.
export function useTournamentStandings(id: string, isLive: boolean) {
  const [snapshot, setSnapshot] = useState<
    { id: string } & TournamentResults
  >();
  const [standingsErrorFor, setStandingsErrorFor] = useState<string>();
  const [standingsRetry, setStandingsRetry] = useState(0);
  const standingsError = standingsErrorFor === id;
  useEffect(() => {
    let active = true;
    let pending = false;
    let reconnectQueued = false;
    let failed = false;
    let attempted = false;
    let timer: number | undefined;
    let delay = 60_000;
    const clearTimer = () => window.clearTimeout(timer);
    const schedule = () => {
      clearTimer();
      if (active && isLive && !document.hidden)
        timer = window.setTimeout(() => void refresh(), delay);
    };
    const refresh = async () => {
      if (!active || pending || document.hidden) return;
      pending = true;
      attempted = true;
      try {
        const latest = await fetchTournamentResults(id);
        failed = false;
        if (active) {
          setSnapshot({ id, ...latest });
          setStandingsErrorFor(undefined);
        }
        delay = 60_000;
      } catch {
        failed = true;
        if (active) setStandingsErrorFor(id);
        // Keep bundled or previously loaded standings visible on an API failure.
        delay = Math.min(delay * 2, 300_000);
      } finally {
        pending = false;
        // The connection may return before a native HTTP timeout settles.
        // Consume at most one hint, and only retry a failed visible read.
        const shouldRetry =
          reconnectQueued && failed && active && !document.hidden;
        reconnectQueued = false;
        if (shouldRetry) {
          clearTimer();
          void refresh();
        } else {
          schedule();
        }
      }
    };
    const onVisibility = () => {
      clearTimer();
      // Refresh once after returning to a live event or an unsuccessful read.
      if (!document.hidden && (!attempted || isLive || failed)) void refresh();
    };
    const onOnline = () => {
      // A recovered connection should not wait for the exponential backoff.
      // Completed events are retried only after a failed read, not polled.
      if (pending) {
        reconnectQueued = true;
        return;
      }
      if (!attempted || failed) {
        clearTimer();
        void refresh();
      }
    };
    void refresh();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", onOnline);
    return () => {
      active = false;
      clearTimer();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", onOnline);
    };
  }, [id, isLive, standingsRetry]);
  const retryStandings = useCallback(() => {
    setStandingsRetry((attempt) => attempt + 1);
  }, []);
  return {
    snapshot: snapshot?.id === id ? snapshot : undefined,
    standingsError,
    retryStandings,
  };
}
