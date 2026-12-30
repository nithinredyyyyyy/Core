import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, CalendarDays, RefreshCw } from "lucide-react";
import type { Tournament } from "../../data";
import {
  indiaDateKey,
  matchCenterEvents,
  type MatchCenterFilter,
} from "../../utils/matchCenter";

const filters = [
  { value: "today", label: "Today" },
  { value: "live", label: "Live" },
  { value: "upcoming", label: "Upcoming" },
] as const;

export function MatchCenter({
  events,
  verified,
  loading,
  lastChecked,
  onRefresh,
}: {
  events: Tournament[];
  verified: boolean;
  loading: boolean;
  lastChecked: number | null;
  onRefresh: () => void;
}) {
  const [filter, setFilter] = useState<MatchCenterFilter>("today");
  const today = indiaDateKey();
  const entries = matchCenterEvents(events, filter, today, verified);
  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeZone: "Asia/Kolkata",
    }).format(new Date(date + "T12:00:00+05:30"));

  return (
    <section
      className="card home-match-center"
      aria-labelledby="match-center-title"
    >
      <div className="match-center-heading">
        <div>
          <h2 id="match-center-title">Match center</h2>
          <p>Event schedules · IST</p>
        </div>
        <div className="match-center-actions">
          <button
            type="button"
            className="match-center-refresh"
            aria-label="Refresh event status"
            disabled={loading}
            onClick={onRefresh}
          >
            <RefreshCw size={16} aria-hidden="true" />
            Refresh
          </button>
          <Link to="/calendar" className="match-center-calendar">
            <CalendarDays size={16} aria-hidden="true" /> All dates
          </Link>
        </div>
      </div>
      <div
        className="match-center-filters"
        role="group"
        aria-label="Filter events"
      >
        {filters.map(({ value, label }) => (
          <button
            type="button"
            key={value}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="match-center-note" aria-live="polite">
        {loading
          ? "Checking event status…"
          : lastChecked !== null
            ? "Last checked " +
              new Intl.DateTimeFormat("en-IN", {
                dateStyle: "short",
                timeStyle: "short",
                timeZone: "Asia/Kolkata",
              }).format(lastChecked) +
              " IST"
            : "Not checked yet"}
      </p>
      {!verified && (
        <p className="match-center-note" role="status">
          {loading
            ? "Checking live status…"
            : "Live status unavailable. Showing available event schedules."}
        </p>
      )}
      {entries.length ? (
        <ul className="match-center-list">
          {entries.slice(0, 3).map(({ tournament, stage, start, end }) => {
            const live =
              verified &&
              tournament.feedStatusVerified &&
              tournament.status === "Live now" &&
              (filter === "live" || filter === "today");
            return (
              <li key={JSON.stringify([tournament.id, stage, start])}>
                <Link
                  className="match-center-event"
                  to={`/tournaments/${tournament.id}${live ? "#results" : ""}`}
                >
                  <div className="match-center-copy">
                    <b>{tournament.name}</b>
                    {stage && <span>{stage}</span>}
                    {start && (
                      <small>
                        {formatDate(start)}
                        {end && end !== start ? " – " + formatDate(end) : ""}
                      </small>
                    )}
                  </div>
                  <div className="match-center-meta">
                    <span className={live ? "match-center-live" : ""}>
                      {live
                        ? "Live event"
                        : tournament.status === "Completed"
                          ? "Completed"
                          : "Scheduled"}
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="match-center-note">
          {filter === "live" && !verified
            ? "Live events cannot be verified right now."
            : filter === "live"
              ? "No live events are listed."
              : filter === "today"
                ? "No events scheduled today."
                : "No upcoming events are listed."}
        </p>
      )}
    </section>
  );
}
