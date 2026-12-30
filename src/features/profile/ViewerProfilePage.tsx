import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  ArrowRight,
  Bell,
  Camera,
  Check,
  ChevronRight,
  CircleUserRound,
  Gamepad2,
  Heart,
  MapPin,
  LogOut,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { articles, teams, tournaments } from "../../data";
import { fetchTeams, fetchTournaments } from "../../utils/api";
import { TeamLogo } from "../ui/TeamLogo";
import { getTournamentLogoUrl } from "../../utils/tournamentLogo";
import {
  clearViewerLocalData,
  viewerStorageKeys,
} from "../../utils/viewerStorage";

const profileStorageKey = viewerStorageKeys.profile;
const profilePrefsKey = viewerStorageKeys.preferences;
const profileAlertSnapshotKey = viewerStorageKeys.alerts;
type ViewerAlert = {
  id: string;
  category: "teams" | "tournaments";
  text: string;
  at: string;
};
type AlertSnapshot = {
  teams: Record<string, number>;
  tournaments: Record<string, string>;
  history: ViewerAlert[];
};
function readAlertSnapshot(): AlertSnapshot {
  try {
    const snapshot = JSON.parse(
      localStorage.getItem(profileAlertSnapshotKey) || "{}",
    ) as Partial<AlertSnapshot>;
    return {
      teams: snapshot.teams ?? {},
      tournaments: snapshot.tournaments ?? {},
      history: Array.isArray(snapshot.history)
        ? snapshot.history
            .filter(
              (a) =>
                a &&
                typeof a.id === "string" &&
                typeof a.text === "string" &&
                typeof a.at === "string",
            )
            .slice(0, 12)
        : [],
    };
  } catch {
    return { teams: {}, tournaments: {}, history: [] };
  }
}

const games = ["BGMI", "PUBG Mobile", "Free Fire MAX", "Other"];
const regions = [
  "India",
  "South Asia",
  "Southeast Asia",
  "MENA",
  "East Asia",
  "Europe",
  "Americas",
  "Other",
];
const defaultProfile = {
  displayName: "Esports fan",
  bio: "",
  region: "India",
  favoriteGame: "BGMI",
  avatar: "",
};
type ViewerProfile = typeof defaultProfile;
type ViewerPreferences = {
  showProfileDetails: boolean;
  showSavedItems: boolean;
  teamAlerts: boolean;
  tournamentAlerts: boolean;
};
const defaultPreferences: ViewerPreferences = {
  showProfileDetails: true,
  showSavedItems: true,
  teamAlerts: false,
  tournamentAlerts: false,
};

function readPreferences(): ViewerPreferences {
  try {
    const raw: unknown = JSON.parse(
      localStorage.getItem(profilePrefsKey) ?? "{}",
    );
    if (!raw || typeof raw !== "object") return defaultPreferences;
    const values = raw as Partial<ViewerPreferences>;
    return {
      showProfileDetails: values.showProfileDetails !== false,
      showSavedItems: values.showSavedItems !== false,
      teamAlerts: values.teamAlerts === true,
      tournamentAlerts: values.tournamentAlerts === true,
    };
  } catch {
    return defaultPreferences;
  }
}

function readProfile(): ViewerProfile {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(profileStorageKey) ?? "{}",
    );
    if (!value || typeof value !== "object") return defaultProfile;
    const data = value as Partial<ViewerProfile>;
    return {
      displayName:
        typeof data.displayName === "string"
          ? data.displayName.slice(0, 32)
          : defaultProfile.displayName,
      bio: typeof data.bio === "string" ? data.bio.slice(0, 140) : "",
      region: regions.includes(data.region ?? "")
        ? data.region!
        : defaultProfile.region,
      favoriteGame: games.includes(data.favoriteGame ?? "")
        ? data.favoriteGame!
        : defaultProfile.favoriteGame,
      avatar:
        typeof data.avatar === "string" && data.avatar.startsWith("data:image/")
          ? data.avatar
          : "",
    };
  } catch {
    return defaultProfile;
  }
}

function initialsFor(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "EF"
  );
}

export function ViewerProfilePage({
  favorites,
  toggleFavorite,
  clearFavorites,
}: {
  favorites: string[];
  toggleFavorite: (id: string) => void;
  clearFavorites: () => void;
}) {
  const [profile, setProfile] = useState(readProfile);
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [preferences, setPreferences] = useState(readPreferences);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >(
    typeof Notification === "undefined"
      ? "unsupported"
      : Notification.permission,
  );
  const [teamQuery, setTeamQuery] = useState("");
  const [alertHistory, setAlertHistory] = useState(
    () => readAlertSnapshot().history,
  );
  const [alertCheck, setAlertCheck] = useState("");
  const [alertRefresh, setAlertRefresh] = useState(0);
  const alertEpoch = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const savedTournaments = tournaments.filter((item) =>
    favorites.includes(item.id),
  );
  const followedTeams = teams.filter((item) => favorites.includes(item.id));
  const savedArticles = articles.filter((item) => favorites.includes(item.id));
  const totalSaved =
    savedTournaments.length + followedTeams.length + savedArticles.length;
  const teamMatches = teamQuery.trim()
    ? teams
        .filter((team) =>
          `${team.name} ${team.region}`
            .toLowerCase()
            .includes(teamQuery.toLowerCase()),
        )
        .slice(0, 5)
    : [];

  useEffect(() => {
    try {
      if (
        Object.keys(defaultPreferences).every(
          (key) =>
            preferences[key as keyof ViewerPreferences] ===
            defaultPreferences[key as keyof ViewerPreferences],
        )
      ) {
        localStorage.removeItem(profilePrefsKey);
      } else {
        localStorage.setItem(profilePrefsKey, JSON.stringify(preferences));
      }
    } catch {
      // Persisting preferences can fail in private/constrained storage.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessage("Could not save profile preferences on this device.");
    }
  }, [preferences]);

  useEffect(() => {
    if (
      (!preferences.teamAlerts && !preferences.tournamentAlerts) ||
      !favorites.length
    )
      return;
    let active = true;
    const epoch = alertEpoch.current;
    async function checkFollowedUpdates() {
      const previous = readAlertSnapshot();
      const next: AlertSnapshot = {
        ...previous,
        teams: { ...previous.teams },
        tournaments: { ...previous.tournaments },
      };
      const changes: ViewerAlert[] = [];
      const at = new Date().toISOString();
      const [teamResult, eventResult] = await Promise.allSettled([
        preferences.teamAlerts ? fetchTeams() : Promise.resolve([]),
        preferences.tournamentAlerts ? fetchTournaments() : Promise.resolve([]),
      ]);
      if (!active || alertEpoch.current !== epoch) return;
      if (preferences.teamAlerts && teamResult.status === "fulfilled") {
        for (const team of teamResult.value.filter(
          (t) => t.kieRanked && favorites.includes(t.id),
        )) {
          const old = previous.teams[team.id];
          if (old !== undefined && old !== team.points)
            changes.push({
              id: team.id,
              category: "teams",
              text: `${team.name}: KIE points ${old} → ${team.points}`,
              at,
            });
          next.teams[team.id] = team.points;
        }
      }
      if (preferences.tournamentAlerts && eventResult.status === "fulfilled") {
        for (const event of eventResult.value.filter(
          (t) => t.feedStatusVerified && favorites.includes(t.id),
        )) {
          const old = previous.tournaments[event.id];
          if (old !== undefined && old !== event.status)
            changes.push({
              id: event.id,
              category: "tournaments",
              text: `${event.name}: ${event.status}`,
              at,
            });
          next.tournaments[event.id] = event.status;
        }
      }
      next.history = [...changes, ...previous.history]
        .filter((a) => favorites.includes(a.id))
        .slice(0, 12);
      try {
        localStorage.setItem(profileAlertSnapshotKey, JSON.stringify(next));
      } catch {
        /* in-app session remains usable */
      }
      setAlertHistory(next.history);
      setAlertCheck(
        teamResult.status === "rejected" || eventResult.status === "rejected"
          ? "Some updates unavailable. Last checked activity is retained."
          : changes.length
            ? `${changes.length} new followed update(s).`
            : "No new followed updates found.",
      );
      // Browser alerts are optional; native WebViews can always display the local inbox.
      if (
        changes.length &&
        notificationPermission === "granted" &&
        typeof Notification !== "undefined"
      ) {
        try {
          new Notification("CORE Esports updates", {
            body: changes
              .slice(0, 3)
              .map((a) => a.text)
              .join("; "),
            icon: "/favicon.png",
          });
        } catch {
          /* local inbox works without OS notifications */
        }
      }
    }
    void checkFollowedUpdates();
    return () => {
      active = false;
    };
  }, [
    favorites,
    notificationPermission,
    preferences.teamAlerts,
    preferences.tournamentAlerts,
    alertRefresh,
  ]);

  async function enableAlerts(
    key: "teamAlerts" | "tournamentAlerts",
    enabled: boolean,
  ) {
    // The user can opt into foreground updates without granting OS permission.
    setPreferences((current) => ({ ...current, [key]: enabled }));
    if (
      enabled &&
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      try {
        setNotificationPermission(await Notification.requestPermission());
      } catch {
        setMessage(
          "Device notifications unavailable; in-app updates remain enabled.",
        );
      }
    }
  }

  function update<K extends keyof ViewerProfile>(
    key: K,
    value: ViewerProfile[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setMessage("");
  }

  function handleAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 750_000) {
      setMessage("Choose a PNG, JPG, or WebP image under 750 KB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      update("avatar", typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () =>
      setMessage("Could not read that image. Try another file.");
    reader.readAsDataURL(file);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = {
      ...draft,
      displayName: draft.displayName.trim().slice(0, 32) || "Esports fan",
      bio: draft.bio.trim().slice(0, 140),
    };
    try {
      localStorage.setItem(profileStorageKey, JSON.stringify(clean));
      setProfile(clean);
      setDraft(clean);
      setSaved(true);
      setMessage("Your profile is saved on this device.");
    } catch {
      setSaved(false);
      setMessage(
        "Could not save. Remove the avatar image or use a smaller file and try again.",
      );
    }
  }

  function signOutOnDevice() {
    alertEpoch.current++;
    try {
      clearViewerLocalData();
      clearFavorites();
      setProfile(defaultProfile);
      setDraft(defaultProfile);
      setSaved(false);
      setMessage(
        "Signed out on this device. Your profile, saved items, preferences and picks were cleared.",
      );
      setConfirmSignOut(false);
      setTeamQuery("");
      setPreferences(defaultPreferences);
      setAlertHistory([]);
      setAlertCheck("");
      if (fileInput.current) fileInput.current.value = "";
    } catch {
      setMessage("Could not clear all local viewer data. Please try again.");
      setConfirmSignOut(false);
    }
  }

  return (
    <div className="page-content viewer-profile-page">
      <header className="vp-hero">
        <div className="vp-cover" aria-hidden="true">
          <span>CORE / COMMUNITY</span>
          <i />
        </div>
        <div className="vp-hero-content">
          <div className="vp-avatar-wrap">
            <div className="vp-avatar">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={`${profile.displayName} avatar`}
                />
              ) : (
                initialsFor(profile.displayName)
              )}
            </div>
            <button
              type="button"
              className="vp-avatar-edit"
              aria-label="Change profile picture"
              onClick={() => fileInput.current?.click()}
            >
              <Camera size={15} />
            </button>
            <input
              ref={fileInput}
              className="vp-file-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatar}
            />
          </div>
          <div className="vp-identity">
            <span className="vp-kicker">
              <Sparkles size={13} /> PLAYER PROFILE
            </span>
            <h1>{profile.displayName}</h1>
            <p>
              {preferences.showProfileDetails
                ? profile.bio ||
                  "Your home for the teams and tournaments you follow."
                : "Profile details are hidden on this device."}
            </p>
            <div className="vp-tags">
              {preferences.showProfileDetails && (
                <>
                  <span>
                    <MapPin size={12} /> {profile.region}
                  </span>
                  <span>
                    <Gamepad2 size={12} /> {profile.favoriteGame}
                  </span>
                </>
              )}
              <span>
                <ShieldCheck size={12} /> Saved on this device
              </span>
            </div>
          </div>
          <a href="#profile-settings" className="vp-edit-profile">
            Edit profile <ChevronRight size={15} />
          </a>
        </div>
      </header>

      <div className="vp-stats" aria-label="Profile summary">
        <div>
          <span className="vp-stat-icon">
            <Heart size={16} />
          </span>
          <b>{preferences.showSavedItems ? totalSaved : "—"}</b>
          <small>SAVED ITEMS</small>
        </div>
        <div>
          <span className="vp-stat-icon vp-green">
            <Users size={16} />
          </span>
          <b>{preferences.showSavedItems ? followedTeams.length : "—"}</b>
          <small>FOLLOWED TEAMS</small>
        </div>
        <div>
          <span className="vp-stat-icon vp-gold">
            <Trophy size={16} />
          </span>
          <b>{preferences.showSavedItems ? savedTournaments.length : "—"}</b>
          <small>TRACKED EVENTS</small>
        </div>
        <div>
          <span className="vp-stat-icon vp-blue">
            <Bell size={16} />
          </span>
          <b>{preferences.showProfileDetails ? profile.favoriteGame : "—"}</b>
          <small>MAIN GAME</small>
        </div>
      </div>

      <div className="vp-layout">
        <main className="vp-content">
          <section className="vp-panel" id="profile-settings">
            <div className="vp-panel-head">
              <div className="vp-panel-icon">
                <CircleUserRound size={17} />
              </div>
              <div>
                <span>ACCOUNT DETAILS</span>
                <h2>Profile settings</h2>
              </div>
              <span className="vp-private">
                <ShieldCheck size={13} /> Private to this device
              </span>
            </div>
            <form onSubmit={saveProfile}>
              <div className="vp-form-grid">
                <label>
                  Display name
                  <input
                    value={draft.displayName}
                    maxLength={32}
                    onChange={(event) =>
                      update("displayName", event.target.value)
                    }
                    placeholder="Your name"
                  />
                </label>
                <label>
                  Home region
                  <select
                    value={draft.region}
                    onChange={(event) => update("region", event.target.value)}
                  >
                    {regions.map((region) => (
                      <option key={region}>{region}</option>
                    ))}
                  </select>
                </label>
                <label className="vp-bio-field">
                  About you
                  <textarea
                    value={draft.bio}
                    maxLength={140}
                    onChange={(event) => update("bio", event.target.value)}
                    placeholder="Tell the community what you follow…"
                    rows={3}
                  />
                  <small>{draft.bio.length}/140</small>
                </label>
                <label>
                  Favorite game
                  <select
                    value={draft.favoriteGame}
                    onChange={(event) =>
                      update("favoriteGame", event.target.value)
                    }
                  >
                    {games.map((game) => (
                      <option key={game}>{game}</option>
                    ))}
                  </select>
                </label>
              </div>
              {message && (
                <div
                  className={`vp-feedback${saved ? " is-success" : ""}`}
                  role="status"
                >
                  {saved && <Check size={14} />}
                  {message}
                </div>
              )}
              <div className="vp-form-actions">
                <button className="button button-primary" type="submit">
                  {saved ? (
                    <>
                      <Check size={15} /> Saved
                    </>
                  ) : (
                    "Save changes"
                  )}
                </button>
                {profile.avatar && (
                  <button
                    className="vp-clear-avatar"
                    type="button"
                    onClick={() => update("avatar", "")}
                  >
                    <X size={14} /> Remove photo
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="vp-panel vp-preferences-panel">
            <div className="vp-panel-head">
              <div className="vp-panel-icon">
                <LockKeyhole size={17} />
              </div>
              <div>
                <span>PERSONAL CONTROLS</span>
                <h2>Privacy & alerts</h2>
              </div>
            </div>
            <p className="vp-preferences-note">
              These controls apply to this browser. Profile details and saved
              items aren’t public in the current app.
            </p>
            <Link className="text-link" to="/privacy">
              Privacy Policy <ArrowRight size={14} />
            </Link>
            <label className="vp-preference-row">
              <span>
                <b>Show profile details</b>
                <small>Display your bio, region, and favorite game here</small>
              </span>
              <input
                type="checkbox"
                checked={preferences.showProfileDetails}
                onChange={(event) =>
                  setPreferences((current) => ({
                    ...current,
                    showProfileDetails: event.target.checked,
                  }))
                }
              />
            </label>
            <label className="vp-preference-row">
              <span>
                <b>Show saved items</b>
                <small>Display followed teams and saved events here</small>
              </span>
              <input
                type="checkbox"
                checked={preferences.showSavedItems}
                onChange={(event) =>
                  setPreferences((current) => ({
                    ...current,
                    showSavedItems: event.target.checked,
                  }))
                }
              />
            </label>
            <label className="vp-preference-row">
              <span>
                <b>Followed team alerts</b>
                <small>
                  Show updates to followed teams’ available KIE ranking points
                </small>
              </span>
              <input
                type="checkbox"
                checked={preferences.teamAlerts}
                onChange={(event) =>
                  void enableAlerts("teamAlerts", event.target.checked)
                }
              />
            </label>
            <label className="vp-preference-row">
              <span>
                <b>Tournament alerts</b>
                <small>Show verified status changes for followed events</small>
              </span>
              <input
                type="checkbox"
                checked={preferences.tournamentAlerts}
                onChange={(event) =>
                  void enableAlerts("tournamentAlerts", event.target.checked)
                }
              />
            </label>
            {(notificationPermission === "denied" ||
              notificationPermission === "unsupported") && (
              <small className="vp-alert-note">
                Device notifications are unavailable or blocked. In-app updates
                still work.
              </small>
            )}
            {(preferences.teamAlerts || preferences.tournamentAlerts) && (
              <small className="vp-alert-note">
                Updates are checked here when you open your profile or refresh.
                Background push alerts are not enabled.
              </small>
            )}
            {(preferences.teamAlerts || preferences.tournamentAlerts) && (
              <div className="vp-local-alerts">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setAlertCheck("Checking followed updates…");
                    setAlertRefresh((n) => n + 1);
                  }}
                >
                  Check followed updates
                </button>
                <small role="status">
                  {favorites.length
                    ? alertCheck
                    : "Follow a team or save an event first."}
                </small>
                <ul aria-label="Recent followed updates">
                  {alertHistory
                    .filter(
                      (a) =>
                        favorites.includes(a.id) &&
                        (a.category === "teams"
                          ? preferences.teamAlerts
                          : preferences.tournamentAlerts),
                    )
                    .map((a, i) => (
                      <li key={a.id + a.at + i}>
                        <b>{a.text}</b>
                        <small>{new Date(a.at).toLocaleString("en-IN")}</small>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </section>

          <section className="vp-panel">
            <div className="vp-panel-head">
              <div className="vp-panel-icon">
                <Users size={17} />
              </div>
              <div>
                <span>YOUR TEAMS</span>
                <h2>Follow teams</h2>
              </div>
              <span className="vp-count">
                {preferences.showSavedItems
                  ? `${followedTeams.length} followed`
                  : "Hidden"}
              </span>
            </div>
            <label className="vp-team-search">
              <Users size={15} />
              <input
                value={teamQuery}
                onChange={(event) => setTeamQuery(event.target.value)}
                placeholder="Find a team to follow"
                aria-label="Find a team to follow"
              />
            </label>
            {teamMatches.length > 0 && (
              <div className="vp-team-results">
                {teamMatches.map((team) => (
                  <div key={team.id}>
                    <TeamLogo team={team} size="small" teams={teams} />
                    <b>{team.name}</b>
                    <button
                      type="button"
                      className={
                        favorites.includes(team.id) ? "is-following" : ""
                      }
                      onClick={() => toggleFavorite(team.id)}
                    >
                      {favorites.includes(team.id) ? "Following" : "Follow"}
                    </button>
                  </div>
                ))}
              </div>
            )}
            {!preferences.showSavedItems ? (
              <div className="vp-empty">
                <LockKeyhole size={19} />
                <span>Followed teams are hidden on this profile.</span>
              </div>
            ) : followedTeams.length > 0 ? (
              <div className="vp-followed-grid">
                {followedTeams.slice(0, 8).map((team) => (
                  <article key={team.id} className="vp-followed-team">
                    <Link to={`/teams/${team.id}`}>
                      <TeamLogo team={team} size="normal" teams={teams} />
                      <span>
                        <b>{team.name}</b>
                        <small>
                          {team.region} ·{" "}
                          {team.kieRanked
                            ? `#${team.rank} KIE`
                            : "Not KIE ranked"}
                        </small>
                      </span>
                    </Link>
                    <button
                      aria-label={`Unfollow ${team.name}`}
                      onClick={() => toggleFavorite(team.id)}
                    >
                      <Heart size={15} fill="currentColor" />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="vp-empty">
                <Users size={19} />
                <span>You haven’t followed any teams yet.</span>
                <small>Search above to add your first team.</small>
              </div>
            )}
          </section>

          {preferences.showSavedItems && (
            <section className="vp-panel">
              <div className="vp-panel-head">
                <div className="vp-panel-icon vp-icon-gold">
                  <Trophy size={17} />
                </div>
                <div>
                  <span>YOUR WATCHLIST</span>
                  <h2>Saved tournaments</h2>
                </div>
                <Link to="/favorites" className="vp-panel-link">
                  View all <ArrowRight size={14} />
                </Link>
              </div>
              {savedTournaments.length ? (
                <div className="vp-event-list">
                  {savedTournaments.slice(0, 5).map((item) => (
                    <article className="vp-event-row" key={item.id}>
                      <Link
                        className="vp-event-logo"
                        to={`/tournaments/${item.id}`}
                      >
                        {getTournamentLogoUrl(item) ? (
                          <img src={getTournamentLogoUrl(item)} alt="" />
                        ) : (
                          <span>{item.mark || item.name.slice(0, 2)}</span>
                        )}
                      </Link>
                      <Link
                        className="vp-event-copy"
                        to={`/tournaments/${item.id}`}
                      >
                        <b>{item.name}</b>
                        <small>
                          {item.status} · {item.date}
                        </small>
                      </Link>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name} from saved tournaments`}
                        onClick={() => toggleFavorite(item.id)}
                      >
                        <Heart size={15} fill="currentColor" />
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="vp-empty">
                  <Trophy size={19} />
                  <span>Your watchlist is empty.</span>
                  <Link to="/tournaments">
                    Discover tournaments <ArrowRight size={13} />
                  </Link>
                </div>
              )}
            </section>
          )}
        </main>

        <aside className="vp-sidebar">
          <section className="vp-panel vp-about-card">
            <span className="vp-side-kicker">PROFILE CARD</span>
            <div className="vp-mini-profile">
              <div className="vp-mini-avatar">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="" />
                ) : (
                  initialsFor(profile.displayName)
                )}
              </div>
              <div>
                <b>{profile.displayName}</b>
                <small>
                  {preferences.showProfileDetails
                    ? `${profile.favoriteGame} fan`
                    : "Esports fan"}
                </small>
              </div>
            </div>
            {preferences.showProfileDetails && (
              <p>
                {profile.bio ||
                  "A fan profile for your personal esports space."}
              </p>
            )}
            {preferences.showProfileDetails && (
              <div className="vp-about-detail">
                <MapPin size={14} />
                <span>Region</span>
                <b>{profile.region}</b>
              </div>
            )}
            <div className="vp-about-detail">
              <Gamepad2 size={14} />
              <span>Following</span>
              <b>
                {preferences.showSavedItems
                  ? `${followedTeams.length} teams`
                  : "Hidden"}
              </b>
            </div>
          </section>
          <section className="vp-panel vp-shortcuts">
            <span className="vp-side-kicker">QUICK ACCESS</span>
            <Link to="/rankings">
              <span className="vp-shortcut-icon">
                <Trophy size={15} />
              </span>
              <span>
                <b>Rankings</b>
                <small>Check the latest KIE standings</small>
              </span>
              <ChevronRight size={15} />
            </Link>
            <Link to="/calendar">
              <span className="vp-shortcut-icon">
                <Gamepad2 size={15} />
              </span>
              <span>
                <b>Event calendar</b>
                <small>See what’s coming up</small>
              </span>
              <ChevronRight size={15} />
            </Link>
          </section>
          {preferences.showSavedItems && savedArticles.length > 0 && (
            <section className="vp-panel vp-articles">
              <span className="vp-side-kicker">SAVED STORIES</span>
              {savedArticles.slice(0, 3).map((article) => (
                <Link key={article.id} to={`/news/${article.id}`}>
                  <b>{article.title}</b>
                  <small>{article.date}</small>
                </Link>
              ))}
            </section>
          )}
          <p className="vp-local-note">
            <ShieldCheck size={14} /> Profile details and photo stay in this
            browser. They aren’t synced to an account.
          </p>
          <section className="vp-signout-card">
            <div>
              <b>Sign out on this device</b>
              <p>
                Clear this device’s profile, photo, preferences, saved items and
                Pick’ems.
              </p>
            </div>
            <button type="button" onClick={() => setConfirmSignOut(true)}>
              <LogOut size={14} /> Sign out
            </button>
          </section>
        </aside>
      </div>
      {confirmSignOut && (
        <div
          className="vp-confirm-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmSignOut(false);
          }}
        >
          <section
            className="vp-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vp-signout-title"
          >
            <span className="vp-confirm-icon">
              <LogOut size={19} />
            </span>
            <h2 id="vp-signout-title">Sign out on this device?</h2>
            <p>
              This clears the viewer profile, photo, favorites, Pick’ems and
              preferences stored on this device. It cannot be undone. CORE
              ESPORTS does not use a server account for public viewers.
            </p>
            <div>
              <button
                type="button"
                className="vp-confirm-cancel"
                onClick={() => setConfirmSignOut(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="vp-confirm-submit"
                onClick={signOutOnDevice}
              >
                Clear and sign out
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
