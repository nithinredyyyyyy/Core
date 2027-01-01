import {
  championshipId,
  entrantLabel,
  entrantTeam,
} from "../../data/skyesports2026";
import { useApiResource } from "../../hooks/useApiResource";
import { fetchTournaments } from "../../utils/api";
import { dateKey } from "../../utils/eventSchedule";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Target,
  Trophy,
  CheckCircle2,
  CircleHelp,
  ArrowRight,
} from "lucide-react";
import { tournaments, teams, tournamentParticipants } from "../../data";
import {
  PageHeader,
  SectionHeading,
  Card,
  TeamLogoBadge,
  EmptyPage,
} from "../ui";
import { normalizedName } from "../../utils/teamLookup";
import {
  getPickemState,
  savePickemState,
  clearPickemEvent,
} from "../../pickems-storage";

export function PickemsPage() {
  const { data } = useApiResource(fetchTournaments, tournaments);
  const today = dateKey(new Date());
  const availableTournaments = data
    .filter(
      (item) =>
        item.status !== "Completed" &&
        (!item.endDate || item.endDate.slice(0, 10) >= today) &&
        tournamentParticipants[item.id]?.length,
    )
    .sort(
      (a, b) =>
        Number(b.status === "Live now") - Number(a.status === "Live now") ||
        (a.startDate ?? "").localeCompare(b.startDate ?? ""),
    );
  const [eventId, setEventId] = useState(
    () => availableTournaments[0]?.id ?? "",
  );
  const [storedState, setStoredState] = useState(getPickemState);
  const { picks, submittedEvents } = storedState;
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const event =
    availableTournaments.find((item) => item.id === eventId) ??
    availableTournaments[0];
  const participants = event ? (tournamentParticipants[event.id] ?? []) : [];
  // Transferred Skyesports teams appear in more than one stage, but a
  // tournament-wide prediction must offer each team only once. Keep the
  // first tag so previously saved picks remain valid.
  const seenTeams = new Set<string>();
  const tournamentOptions =
    event?.id === championshipId
      ? participants.filter((participant) => {
          const key = normalizedName(
            entrantTeam(championshipId, participant.name),
          );
          if (seenTeams.has(key)) return false;
          seenTeams.add(key);
          return true;
        })
      : participants;
  const groupLabels = [
    ...new Set(
      participants
        .map((participant) => participant.route)
        .filter((route): route is string =>
          Boolean(route && /^Group\s/i.test(route)),
        ),
    ),
  ];
  const questions = [
    ...(tournamentOptions.length > 1
      ? [
          {
            id: "champion",
            title: `Who will win ${event?.name ?? "this tournament"}?`,
            group: "All participants",
            options: tournamentOptions,
          },
          {
            id: "runner-up",
            title: "Who will finish as runner-up?",
            group: "All participants",
            options: tournamentOptions,
          },
        ]
      : []),
    ...groupLabels.map((group) => ({
      id: `leader-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      title: `Which team will lead ${group.split("·")[0].trim()}?`,
      group,
      options: participants.filter(
        (participant) => participant.route === group,
      ),
    })),
  ];
  const eventPicks = event ? (picks[event.id] ?? {}) : {};
  const submitted = event ? submittedEvents.includes(event.id) : false;
  const changeEvent = (nextId: string) => {
    setEventId(nextId);
    setMessage("");
    setError("");
  };
  const savePicks = () => {
    if (Object.keys(eventPicks).length !== questions.length) {
      setError(
        "Choose a team for every question before locking in your picks.",
      );
      setMessage("");
      return;
    }
    if (!event) return;
    const nextPicks = { ...picks, [event.id]: eventPicks };
    const nextSubmitted = [...new Set([...submittedEvents, event.id])];
    try {
      const nextState = { picks: nextPicks, submittedEvents: nextSubmitted };
      savePickemState(nextState);
      setStoredState(nextState);
      setError("");
      setMessage("Your tournament picks are saved on this device.");
    } catch {
      setError("Could not save picks on this device. Please try again.");
      setMessage("");
    }
  };
  const clearPicks = () => {
    if (!event) return;
    const nextState = clearPickemEvent(storedState, event.id);
    setMessage("");
    setError("");
    try {
      savePickemState(nextState);
      setStoredState(nextState);
    } catch {
      setError(
        "Picks were cleared for this view but could not be updated in storage.",
      );
    }
  };
  if (!event)
    return (
      <div className="page-content">
        <EmptyPage
          title="No eligible tournament"
          description="Picks open when an upcoming or tournament has confirmed participants."
        />
      </div>
    );
  return (
    <div className="page-content pickems-page">
      <PageHeader
        eyebrow="TOURNAMENT PREDICTIONS"
        title="Pick'ems"
        description={event.name + " / " + event.status}
        action={
          <Link
            className="button button-secondary"
            to={`/tournaments/${event.id}`}
          >
            <Trophy size={16} />
            Event details
          </Link>
        }
      />
      <div className="pickems-note">
        <Target size={16} />
        <span>
          Picks are saved only in this device and browser. They are not synced
          to an account and are not part of an official leaderboard, scoring, or
          prizes.
        </span>
      </div>
      <div className="pickems-layout">
        <div className="pickems-main">
          <Card className="pickems-event-select">
            <label htmlFor="pickems-event">Tournament</label>
            <select
              id="pickems-event"
              value={event.id}
              onChange={(e) => changeEvent(e.target.value)}
            >
              {availableTournaments.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <span
              className={`status-label status-${event.status.toLowerCase().replaceAll(" ", "-")}`}
            >
              <i />
              {event.status}
            </span>
          </Card>
          {questions.length ? (
            <>
              <SectionHeading
                title="Your predictions"
                action={
                  <span className="result-count">
                    {Object.keys(eventPicks).length} of {questions.length}{" "}
                    picked
                  </span>
                }
              />
              <div className="pickem-questions">
                {questions.map((question, index) => (
                  <Card className="pickem-question" key={question.id}>
                    <div className="pickem-question-head">
                      <span>PICK {String(index + 1).padStart(2, "0")}</span>
                      <span>{question.group}</span>
                    </div>
                    <h3>{question.title}</h3>
                    <div className="pickem-answer-list">
                      {question.options.map((option) => {
                        const selected =
                          eventPicks[question.id] === option.name;
                        const matchedTeam = teams.find(
                          (team) =>
                            normalizedName(team.name) ===
                            normalizedName(option.name),
                        );
                        const initials = option.name
                          .split(/\s+/)
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2);
                        return (
                          <button
                            type="button"
                            key={option.name}
                            className={`pickem-answer${selected ? " selected" : ""}`}
                            aria-pressed={selected}
                            onClick={() => {
                              const nextPicks = {
                                ...picks,
                                [event.id]: {
                                  ...eventPicks,
                                  [question.id]: option.name,
                                },
                              };
                              setStoredState({
                                picks: nextPicks,
                                submittedEvents: submittedEvents.filter(
                                  (id) => id !== event.id,
                                ),
                              });
                              setMessage("");
                              setError("");
                            }}
                          >
                            <TeamLogoBadge
                              name={entrantTeam(event.id, option.name)}
                              logoUrl={option.logoUrl ?? matchedTeam?.logoUrl}
                              initials={initials}
                              country={matchedTeam?.country}
                              size="small"
                              teams={teams}
                            />
                            <span>{entrantLabel(event.id, option.name)}</span>
                            {selected && <CheckCircle2 size={16} />}
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                ))}
              </div>
              <div className="pickems-actions">
                <button className="button button-primary" onClick={savePicks}>
                  <CheckCircle2 size={16} />
                  {submitted ? "Update picks" : "Lock in picks"}
                </button>
                <button
                  className="button button-secondary"
                  onClick={clearPicks}
                >
                  Clear picks
                </button>
              </div>
              {message && (
                <div className="pickems-feedback success" role="status">
                  <CheckCircle2 size={16} />
                  {message}
                </div>
              )}
              {error && (
                <div className="pickems-feedback error" role="alert">
                  <CircleHelp size={16} />
                  {error}
                </div>
              )}
            </>
          ) : (
            <Card className="empty-state">
              <b>Event participant data is unavailable</b>
              <p>Open the tournament page for its current event information.</p>
              <Link className="text-link" to={`/tournaments/${event.id}`}>
                View event details <ArrowRight size={14} />
              </Link>
            </Card>
          )}
        </div>
        <aside className="pickems-aside">
          <Card className="pickems-summary">
            <span className="card-overline">YOUR PICKS</span>
            <b className="pickems-score">
              {Object.keys(eventPicks).length}
              <small> / {questions.length}</small>
            </b>
            <p>
              {submitted
                ? "Your predictions are locked in on this device."
                : "Complete each tournament pick and lock them in."}
            </p>
            <div className="pickems-progress">
              <i
                style={{
                  width: `${questions.length ? (Object.keys(eventPicks).length / questions.length) * 100 : 0}%`,
                }}
              />
            </div>
            <div className="pickems-summary-foot">
              <span>Status</span>
              <b>{submitted ? "Locked" : "Draft"}</b>
            </div>
          </Card>
          <Card className="pickems-how">
            <span className="card-overline">HOW TO PLAY</span>
            <ol>
              <li>Choose the tournament question.</li>
              <li>Pick a team from that event's participant list.</li>
              <li>Lock in your predictions on this device.</li>
            </ol>
            <p>Predictions do not affect official standings or prizes.</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
