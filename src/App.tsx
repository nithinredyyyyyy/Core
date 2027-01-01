import { stagePoints, type PublishedMatch } from "./utils/publishedMatches";
import { TournamentProgression } from "./components/TournamentProgression";
import { App as NativeApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useRouteScroll } from "./hooks/useRouteScroll";
import { dismissNativeOverlay } from "./utils/nativeBack";
import {
  championshipId,
  officialStage,
  championshipFormat,
  rotation,
  entrantTeam,
  entrantLabel,
} from "./data/skyesports2026";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Gamepad2,
  Heart,
  Home,
  MapPin,
  Menu,
  Newspaper,
  Search,
  Sparkles,
  Trophy,
  Users,
  X,
  Target,
  Instagram,
  Youtube,
  Medal,
  Shield,
  Share,
} from "lucide-react";
import {
  articles,
  events,
  teams,
  tournaments,
  tournamentAwards,
  tournamentMatches,
  tournamentMatchResults,
  tournamentNews,
  tournamentParticipants,
  tournamentPrizes,
  tournamentRosters,
  tournamentScoringRules,
  tournamentSchedules,
  tournamentStageStandings,
  tournamentStandings,
  type Article,
  type Event,
  type Team,
  type Tournament,
  type TournamentParticipant,
  type TournamentStanding,
} from "./data";
import { currentPlayers, currentTeams } from "./data/current.ts";
import "./styles/tournament-participants.css";
import "./styles/tournament-detail.css";
import { indexPlayers } from "./utils/playerIdentity";
import { usePlayerProfiles } from "./hooks/usePlayerProfiles";
import { kieRankingsSnapshot } from "./data/rankings-summary";
import {
  calculateTeamEarnings,
  getTeamEarningsDisplay,
} from "./utils/teamEarnings";
import { teamLocationLabel } from "./utils/teamLocation";
import {
  fetchArticles,
  fetchTeams,
  fetchTournamentResults,
  fetchPublishedMatches,
  type TournamentResults,
  fetchTournaments,
} from "./utils/api";
import { useApiResource } from "./hooks/useApiResource";
import { viewerStorageKeys } from "./utils/viewerStorage";
import {
  getTournamentLogoUrl,
  getTournamentSeriesMark,
  getTournamentSeriesTheme,
} from "./utils/tournamentLogo";
import "./styles.css";
import "./styles/profiles.css";
import "./styles/pickems.css";
import "./styles/layout-fixes.css";
import "./components/StoryExport.css";
import "./styles/mobile-release.css";
const StoryExportModal = lazy(() =>
  import("./components/StoryExportModal").then(({ StoryExportModal }) => ({
    default: StoryExportModal,
  })),
);
import { PlayerAvatar } from "./components/PlayerAvatar";
import { canonicalBaseUrl } from "./seo-config";
import {
  countryFlags,
  localTeamLogo,
  resolveTeamCountry,
} from "./features/ui/TeamLogo";
import { StandingsTable } from "./features/ui/Standings";
import { TournamentDataNotice } from "./features/ui/TournamentDataNotice";

const TeamCompareSelector = lazy(() =>
  import("./features/teams/TeamCompareSelector").then((m) => ({
    default: m.default,
  })),
);
import { CalendarPage } from "./features/calendar/CalendarPage";
import { HomePage } from "./features/home/HomePage";
import { PrivacyPage } from "./features/legal/PrivacyPage";
import { PickemsPage } from "./features/pickems/PickemsPage";
import { PlayerProfilePage } from "./features/player/PlayerProfilePage";
import { ViewerProfilePage } from "./features/profile/ViewerProfilePage";
import { findTeamByRoute } from "./utils/teamLookup";

const TeamHeadToHead = lazy(() =>
  import("./features/teams/TeamHeadToHead").then((m) => ({
    default: m.default,
  })),
);
const TournamentAnalytics = lazy(() =>
  import("./features/tournaments/TournamentAnalytics").then((m) => ({
    default: m.default,
  })),
);

// Admin panel - lazy loaded
const AdminLayout = lazy(() =>
  import("./features/admin/AdminLayout").then((m) => ({
    default: m.AdminLayout,
  })),
);
const AdminDashboard = lazy(() =>
  import("./features/admin/AdminDashboard").then((m) => ({
    default: m.AdminDashboard,
  })),
);
const AdminTournamentsList = lazy(() =>
  import("./features/admin/AdminTournamentsList").then((m) => ({
    default: m.AdminTournamentsList,
  })),
);
const AdminTournamentForm = lazy(() =>
  import("./features/admin/AdminTournamentForm").then((m) => ({
    default: m.AdminTournamentForm,
  })),
);
const AdminMatches = lazy(() =>
  import("./features/admin/AdminMatches").then((m) => ({
    default: m.AdminMatches,
  })),
);
const AdminSeeds = lazy(() =>
  import("./features/admin/AdminSeeds").then((m) => ({
    default: m.AdminSeeds,
  })),
);
const AdminProgression = lazy(() =>
  import("./features/admin/AdminProgression").then((m) => ({
    default: m.AdminProgression,
  })),
);
const AdminAllocation = lazy(() =>
  import("./features/admin/AdminAllocation").then((m) => ({
    default: m.AdminAllocation,
  })),
);
const AdminReseed = lazy(() =>
  import("./features/admin/AdminReseed").then((m) => ({
    default: m.AdminReseed,
  })),
);
const AdminTieBreakers = lazy(() =>
  import("./features/admin/AdminTieBreakers").then((m) => ({
    default: m.AdminTieBreakers,
  })),
);
const AdminWildcards = lazy(() =>
  import("./features/admin/AdminWildcards").then((m) => ({
    default: m.AdminWildcards,
  })),
);
const AdminSources = lazy(() =>
  import("./features/admin/AdminSources").then((m) => ({
    default: m.AdminSources,
  })),
);
const AdminPreview = lazy(() =>
  import("./features/admin/AdminPreview").then((m) => ({
    default: m.AdminPreview,
  })),
);
const AdminHistory = lazy(() =>
  import("./features/admin/AdminHistory").then((m) => ({
    default: m.AdminHistory,
  })),
);
const AdminNewsReview = lazy(() =>
  import("./features/admin/AdminNewsReview").then((m) => ({
    default: m.AdminNewsReview,
  })),
);

const nav = [
  { label: "Home", to: "/", icon: Home },
  { label: "Tournaments", to: "/tournaments", icon: Trophy },
  { label: "Teams", to: "/teams", icon: Users },
  { label: "Rankings", to: "/rankings", icon: Activity },
  { label: "Pick'ems", to: "/pickems", icon: Target },
  { label: "News", to: "/news", icon: Newspaper },
  { label: "Calendar", to: "/calendar", icon: CalendarDays },
];
const archiveSeriesFullNames: Record<string, string> = {
  PMWC: "PUBG Mobile World Cup",
  PMGC: "PUBG Mobile Global Championship",
  BGIS: "Battlegrounds Mobile India Series",
  CEGC: "Chennai Esports Global Championship",
  BMPS: "Battlegrounds Mobile India Pro Series",
  BMSD: "Battlegrounds Mobile India Showdown",
  BMIC: "Battlegrounds Mobile India International Cup",
  BGMS: "Battlegrounds Mobile India Masters Series",
  "IN-KR": "India – Korea Invitational",
};

function sanitizeInput(value: string): string {
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .trim();
}

function Brand() {
  return (
    <Link className="brand" to="/">
      <img
        className="brand-wordmark core-brand-light"
        src="/images/core-wordmark-red.png"
        alt="CORE ESPORTS"
        width="64"
        height="70"
        fetchPriority="high"
      />
      <img
        className="brand-wordmark core-brand-dark"
        src="/images/core-wordmark-red-dark.png"
        alt="CORE ESPORTS"
        width="64"
        height="70"
      />
    </Link>
  );
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  useRouteScroll();
  const [query, setQuery] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    error?: boolean;
  } | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(viewerStorageKeys.favorites) ?? "[]",
      );
      return Array.isArray(saved)
        ? saved.filter((item): item is string => typeof item === "string")
        : [];
    } catch {
      return [];
    }
  });
  const searchInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") return;
    let active = true;
    const listener = NativeApp.addListener("backButton", ({ canGoBack }) => {
      if (!active || dismissNativeOverlay()) return;
      if (moreOpen) {
        setMoreOpen(false);
        return;
      }
      if (canGoBack && (window.history.state?.idx ?? 0) > 0) {
        navigate(-1);
      } else if (location.pathname !== "/") {
        navigate("/", { replace: true });
      } else {
        void NativeApp.minimizeApp();
      }
    });
    return () => {
      active = false;
      void listener.then((handle) => handle.remove()).catch(() => undefined);
    };
  }, [navigate, location.pathname, moreOpen]);

  useEffect(() => {
    const isTouch =
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0;
    if (isTouch) return;
    const handleShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k")
        return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target !== searchInputRef.current &&
        (target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      )
        return;
      event.preventDefault();
      navigate("/search");
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [navigate]);
  useEffect(() => {
    let active = true;
    const path = location.pathname;
    const pathParts = path.split("/").filter(Boolean);
    let detailId = pathParts[1] ?? "";
    try {
      detailId = decodeURIComponent(detailId);
    } catch {
      // A malformed escape must not crash the metadata effect.
    }
    const tournamentPage =
      path.startsWith("/tournaments/") && !path.includes("/analytics")
        ? tournaments.find((entry) => entry.id === detailId)
        : undefined;
    const teamPage =
      path.startsWith("/teams/") &&
      !path.includes("/compare") &&
      !path.includes("/vs/")
        ? findTeamByRoute(detailId)
        : undefined;
    const articlePage = path.startsWith("/news/")
      ? articles.find((entry) => entry.id === detailId)
      : undefined;
    const titles: Record<string, string> = {
      "/": "Home",
      "/tournaments": "Tournaments",
      "/teams": "Teams",
      "/rankings": "Rankings",
      "/news": "News",
      "/calendar": "Event Calendar",
      "/search": "Search",
      "/favorites": "Favorites",
      "/profile": "Your profile",
      "/privacy": "Privacy Policy",
      "/pickems": "Pick'ems",
      "/teams/compare": "Compare Teams",
    };
    const section =
      tournamentPage?.name ??
      (path.startsWith("/tournaments/") && path.includes("/analytics")
        ? "Tournament Analytics"
        : path.startsWith("/tournaments/")
          ? "Tournament"
          : teamPage
            ? `${teamPage.name} profile`
            : path.startsWith("/teams/compare")
              ? "Compare Teams"
              : path.startsWith("/teams/") && path.includes("/vs/")
                ? "Head-to-Head"
                : path.startsWith("/players/")
                  ? `${detailId.replaceAll("-", " ")} profile`
                  : path.startsWith("/matches/")
                    ? "Match Detail"
                    : (articlePage?.title ??
                      (path.startsWith("/news/") ? "Story" : titles[path])));
    const title = section ?? "Page not found";
    const pageTitle = `${title} | CORE ESPORTS`;
    document.title = pageTitle;
    const descriptions: Record<string, string> = {
      "/": "Follow BGMI and PUBG Mobile tournaments, teams, rankings and news with CORE ESPORTS.",
      "/tournaments":
        "Browse live, upcoming and completed BGMI tournaments, with schedules, formats and standings.",
      "/teams":
        "Explore BGMI esports teams, active rosters, rankings and achievements.",
      "/rankings":
        "Review KIE team and player rankings, points, movement and event activity.",
      "/news": "Read esports tournament news and coverage on CORE ESPORTS.",
      "/calendar":
        "See the CORE ESPORTS tournament calendar and scheduled match events.",
      "/search": "Search CORE ESPORTS tournaments, teams, players and news.",
      "/favorites": "Your saved CORE ESPORTS tournaments, teams and stories.",
      "/profile":
        "Manage your local CORE ESPORTS profile and saved esports on this device.",
      "/privacy":
        "Read how CORE ESPORTS handles and stores viewer information.",
      "/pickems": "Make picks for currently live CORE ESPORTS tournaments.",
      "/teams/compare":
        "Select two teams to compare their tournament history, stats, and achievements side by side.",
      "/tournaments/analytics":
        "Data-driven insights: recent form, win probabilities, stage competitiveness.",
    };
    const pageDescription =
      tournamentPage?.description ??
      (teamPage
        ? `${teamPage.name} team profile, current KIE ranking, tournament placements, registered lineups and player profiles.`
        : path.startsWith("/tournaments/") && path.includes("/analytics")
          ? "Data-driven insights: recent form, win probabilities, stage competitiveness for this tournament."
          : path.startsWith("/teams/compare")
            ? "Select two teams to compare their tournament history, stats, and achievements side by side."
            : path.startsWith("/teams/") && path.includes("/vs/")
              ? "Head-to-head comparison of tournament history, stats, and achievements."
              : path.startsWith("/matches/")
                ? "Match details, results, and statistics."
                : (articlePage?.summary ??
                  descriptions[path] ??
                  `Explore CORE ESPORTS ${title.toLowerCase()}, tournament schedules, teams, rankings and stories.`));
    const canonicalPath = teamPage
      ? "/teams/" + encodeURIComponent(teamPage.id)
      : path;
    const absoluteUrl = canonicalBaseUrl + canonicalPath;
    const setMeta = (selector: string, attribute: string, value: string) => {
      const meta = document.querySelector<HTMLMetaElement>(selector);
      if (meta) meta.setAttribute(attribute, value);
    };
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical) canonical.href = absoluteUrl;
    setMeta('meta[name="description"]', "content", pageDescription);
    setMeta('meta[property="og:title"]', "content", pageTitle);
    setMeta('meta[property="og:description"]', "content", pageDescription);
    setMeta('meta[property="og:url"]', "content", absoluteUrl);
    setMeta(
      'meta[property="og:type"]',
      "content",
      articlePage ? "article" : "website",
    );
    setMeta('meta[name="twitter:title"]', "content", pageTitle);
    setMeta('meta[name="twitter:description"]', "content", pageDescription);
    const notFound =
      !section ||
      (path.startsWith("/tournaments/") &&
        !path.includes("/analytics") &&
        !tournamentPage) ||
      (path.startsWith("/teams/") &&
        !path.includes("/compare") &&
        !path.includes("/vs/") &&
        !teamPage) ||
      (path.startsWith("/news/") && !articlePage);
    const robots = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (notFound || path === "/privacy") {
      // Keep the release-draft policy out of search until owner review.
      const robotsTag = robots ?? document.createElement("meta");
      robotsTag.name = "robots";
      robotsTag.content = "noindex";
      if (!robots) document.head.append(robotsTag);
    } else {
      robots?.remove();
    }
    document.querySelector("script[data-route-jsonld]")?.remove();
    const addSchema = (value: Record<string, unknown>) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.routeJsonld = "true";
      script.textContent = JSON.stringify({
        "@context": "https://schema.org",
        ...value,
      });
      document.head.append(script);
    };
    if (tournamentPage && tournamentPage.startDate) {
      addSchema({
        "@type": "SportsEvent",
        name: tournamentPage.name,
        url: absoluteUrl,
        startDate: tournamentPage.startDate,
        endDate: tournamentPage.endDate,
        sport: tournamentPage.game,
        description: tournamentPage.description,
      });
    } else if (teamPage) {
      addSchema({
        "@type": "SportsTeam",
        name: teamPage.name,
        url: absoluteUrl,
        sport: teamPage.game,
      });
    }
    if (articlePage && Number.isFinite(Date.parse(articlePage.date))) {
      const jsonLd = document.createElement("script");
      jsonLd.type = "application/ld+json";
      jsonLd.dataset.routeJsonld = "true";
      jsonLd.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        headline: articlePage.title,
        datePublished: new Date(articlePage.date).toISOString(),
        mainEntityOfPage: absoluteUrl,
        description: articlePage.summary,
        publisher: { "@type": "Organization", name: "CORE ESPORTS" },
      });
      document.head.append(jsonLd);
    }
    if (path.startsWith("/players/")) {
      void import("./data/players").then(({ playerProfiles }) => {
        if (!active) return;
        const playerPage = indexPlayers(playerProfiles).route(detailId);
        if (playerPage) {
          const playerUrl =
            canonicalBaseUrl + "/players/" + encodeURIComponent(playerPage.id);
          canonical?.setAttribute("href", playerUrl);
          setMeta('meta[property="og:url"]', "content", playerUrl);
          addSchema({
            "@type": "Person",
            name: playerPage.name,
            url: playerUrl,
          });
          const playerTitle = `${playerPage.name} profile | CORE ESPORTS`;
          const playerDescription = `${playerPage.name} player profile with career hitboard statistics, tournament achievements and registered lineups.`;
          document.title = playerTitle;
          setMeta('meta[name="description"]', "content", playerDescription);
          setMeta('meta[property="og:title"]', "content", playerTitle);
          setMeta(
            'meta[property="og:description"]',
            "content",
            playerDescription,
          );
          setMeta('meta[name="twitter:title"]', "content", playerTitle);
          setMeta(
            'meta[name="twitter:description"]',
            "content",
            playerDescription,
          );
          robots?.remove();
        } else {
          const robotsTag = robots ?? document.createElement("meta");
          robotsTag.name = "robots";
          robotsTag.content = "noindex";
          if (!robots) document.head.append(robotsTag);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [location.pathname]);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);
  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem(viewerStorageKeys.favorites, JSON.stringify(next));
      setToast({
        message: next.includes(id)
          ? "Added to favorites"
          : "Removed from favorites",
      });
    } catch {
      setToast({
        message: "Could not save favorites on this device",
        error: true,
      });
    }
  };
  // ViewerProfile clears the persisted keys after explicit confirmation.
  const clearFavorites = () => setFavorites([]);
  const runSearch = (value: string) => setQuery(value);

  useEffect(() => {
    if (location.pathname !== "/search") return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("search-page-input")?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {nav.map(({ label, to, icon: Icon }) => (
            <NavLink
              end={to === "/"}
              key={to}
              to={to}
              onClick={() => setMoreOpen(false)}
              className={({ isActive }) =>
                `nav-link${isActive ? " active" : ""}`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-label secondary-label">YOUR SPACE</div>
        <NavLink
          to="/favorites"
          className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
        >
          <Heart size={18} strokeWidth={1.8} />
          <span>Favorites</span>
          {favorites.length > 0 && (
            <span className="nav-count">{favorites.length}</span>
          )}
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
        >
          <Users size={18} strokeWidth={1.8} />
          <span>My profile</span>
        </NavLink>
        <div className="sidebar-bottom">
          <div className="community-icon">
            <Sparkles size={17} />
          </div>
          <b>CORE COMMUNITY</b>
          <p>Stay close to the game.</p>
        </div>
      </aside>
      <main className="main-area" data-path={location.pathname}>
        <header className="topbar">
          <div className="mobile-brand">
            <Brand />
          </div>
          {location.pathname !== "/search" && (
            <label className="global-search">
              <Search size={17} />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => {
                  runSearch(sanitizeInput(e.target.value));
                  navigate("/search");
                }}
                onFocus={() => navigate("/search")}
                placeholder="Search CORE"
                aria-label="Search CORE ESPORTS"
              />
              {query && (
                <button aria-label="Clear search" onClick={() => setQuery("")}>
                  <X size={15} />
                </button>
              )}
              <kbd>⌘ K</kbd>
            </label>
          )}
          <div className="top-actions">
            <Link to="/profile" className="profile-account-link">
              <span className="profile-avatar">CE</span>{" "}
              <span className="profile-name">Profile</span>
            </Link>
          </div>
        </header>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage favorites={favorites} toggleFavorite={toggleFavorite} />
            }
          />
          <Route
            path="/tournaments"
            element={
              <TournamentsPage
                favorites={favorites}
                toggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="/tournaments/:id"
            element={
              <TournamentDetail
                favorites={favorites}
                toggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="/tournaments/:id/analytics"
            element={
              <Suspense
                fallback={
                  <div className="route-loading">Loading analytics…</div>
                }
              >
                <TournamentAnalytics />
              </Suspense>
            }
          />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/teams/compare" element={<TeamCompareSelector />} />
          <Route
            path="/teams/:id/vs/:opponentId"
            element={<TeamHeadToHead />}
          />
          <Route path="/teams/:id" element={<TeamDetail />} />
          <Route path="/players/:id" element={<PlayerProfilePage />} />
          <Route
            path="/profile"
            element={
              <ViewerProfilePage
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                clearFavorites={clearFavorites}
              />
            }
          />
          <Route path="/matches/:id" element={<MatchDetail />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/rankings" element={<RankingsPage />} />
          <Route path="/pickems" element={<PickemsPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:id" element={<ArticleDetail />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route
            path="/search"
            element={
              <SearchPage
                query={query}
                onQueryChange={setQuery}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="/favorites"
            element={
              <FavoritesPage
                favorites={favorites}
                toggleFavorite={toggleFavorite}
              />
            }
          />
          {/* Admin Panel Routes */}
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route
              path="/admin/tournaments/:id/results"
              element={<AdminMatches />}
            />
            <Route
              path="/admin/tournaments/:id/stages"
              element={<AdminAllocation />}
            />
            <Route path="/admin/automation" element={<AdminNewsReview />} />
            <Route
              path="/admin/tournaments"
              element={<AdminTournamentsList />}
            />
            <Route
              path="/admin/tournaments/new"
              element={<AdminTournamentForm />}
            />
            <Route
              path="/admin/tournaments/:id"
              element={
                <Suspense
                  fallback={
                    <div className="admin-loading-panel">Loading...</div>
                  }
                >
                  <AdminTournamentForm />
                </Suspense>
              }
            />
            <Route
              path="/admin/tournaments/:id/edit"
              element={<AdminTournamentForm />}
            />
            <Route
              path="/admin/tournaments/:id/matches"
              element={<AdminMatches />}
            />
            <Route
              path="/admin/tournaments/:id/seeds"
              element={<AdminSeeds />}
            />
            <Route
              path="/admin/tournaments/:id/progression"
              element={<AdminProgression />}
            />
            <Route
              path="/admin/tournaments/:id/allocation"
              element={<AdminAllocation />}
            />
            <Route
              path="/admin/tournaments/:id/reseed"
              element={<AdminReseed />}
            />
            <Route
              path="/admin/tournaments/:id/tie-breakers"
              element={<AdminTieBreakers />}
            />
            <Route
              path="/admin/tournaments/:id/wildcards"
              element={<AdminWildcards />}
            />
            <Route
              path="/admin/tournaments/:id/sources"
              element={<AdminSources />}
            />
            <Route
              path="/admin/tournaments/:id/preview"
              element={<AdminPreview />}
            />
            <Route
              path="/admin/tournaments/:id/history"
              element={<AdminHistory />}
            />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <footer className="app-footer">
          <Link to="/" className="footer-brand">
            CORE ESPORTS
          </Link>
          <nav aria-label="Footer navigation">
            {nav.slice(1).map(({ label, to }) => (
              <Link key={to} to={to}>
                {label}
              </Link>
            ))}
            <Link to="/favorites">Favorites</Link>
            <Link to="/privacy">Privacy Policy</Link>
          </nav>
          <span>© {new Date().getFullYear()} CORE ESPORTS</span>
        </footer>
      </main>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {nav.slice(0, 4).map(({ label, to, icon: Icon }) => (
          <NavLink
            end={to === "/"}
            key={to}
            to={to}
            onClick={() => setMoreOpen(false)}
            className={({ isActive }) =>
              `mobile-nav-link${isActive ? " active" : ""}`
            }
          >
            <Icon size={20} />
            <span>
              {label === "Tournaments"
                ? "Events"
                : label === "Rankings"
                  ? "Ranks"
                  : label}
            </span>
          </NavLink>
        ))}
        <button
          className={`mobile-nav-link${moreOpen ? " active" : ""}`}
          aria-expanded={moreOpen}
          aria-controls="mobile-more-menu"
          onClick={() => setMoreOpen((open) => !open)}
        >
          <Menu size={20} />
          <span>More</span>
        </button>
        {moreOpen && (
          <>
            <button
              className="mobile-menu-backdrop"
              aria-label="Close menu"
              onClick={() => setMoreOpen(false)}
            />
            <div className="mobile-more-menu" id="mobile-more-menu">
              {[
                { label: "Pick'ems", to: "/pickems", icon: Target },
                { label: "News", to: "/news", icon: Newspaper },
                { label: "Calendar", to: "/calendar", icon: CalendarDays },
                { label: "Search", to: "/search", icon: Search },
                { label: "Favorites", to: "/favorites", icon: Heart },
                { label: "My profile", to: "/profile", icon: Users },
                { label: "Privacy Policy", to: "/privacy", icon: Shield },
              ].map(({ label, to, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={() => setMoreOpen(false)}>
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </div>
          </>
        )}
      </nav>
      {toast && (
        <div
          className={`app-toast${toast.error ? " app-toast-error" : ""}`}
          role={toast.error ? "alert" : "status"}
        >
          <CheckCircle2 size={17} />
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} aria-label="Dismiss message">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        <p>{description}</p>
        {action && <div className="page-header-action">{action}</div>}
      </div>
    </div>
  );
}

function PageLoading() {
  return (
    <div
      className="page-content route-loading"
      role="status"
      aria-live="polite"
    >
      <span className="loading-mark" aria-hidden="true" />
      <b>Loading CORE ESPORTS</b>
      <span>Preparing this page…</span>
    </div>
  );
}
function SectionHeading({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <h2>
        <i />
        {title}
      </h2>
      {action}
    </div>
  );
}
function DataNotice() {
  return null;
}
function DataSyncNotice({
  loading,
  error,
}: {
  loading: boolean;
  error: string | null;
}) {
  if (!loading && !error) return null;
  return (
    <div
      className="data-notice"
      role={error ? "alert" : "status"}
      aria-live="polite"
    >
      <Activity size={14} />
      {loading ? (
        <span>Loading latest data…</span>
      ) : (
        <span>
          Could not reach live data ({error}). Showing the latest available
          data.
        </span>
      )}
    </div>
  );
}
function Card({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`card ${className}`}>
      {children}
    </section>
  );
}

function TournamentCard({
  item,
  favorite,
  onFavorite,
}: {
  item: Tournament;
  favorite: boolean;
  onFavorite: () => void;
}) {
  const archiveTitle = item.archiveSeries
    ? (archiveSeriesFullNames[item.archiveSeries] ?? item.editionLabel)
    : item.name;
  const seasonLabel =
    item.archiveSeries === "BGMS"
      ? item.editionLabel?.match(/Season\s+\d+/)?.[0]
      : undefined;
  return (
    <Card className="tournament-card">
      <div
        className={`game-banner ${item.color} ${getTournamentSeriesTheme(item)}`}
        data-watermark={getTournamentSeriesMark(item)}
      >
        <TournamentLogo item={item} size="normal" />
        <span>{item.game}</span>
        <button
          className={`heart-button${favorite ? " selected" : ""}`}
          onClick={onFavorite}
          aria-label={favorite ? "Remove favorite" : "Add favorite"}
        >
          <Heart size={17} fill={favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="tournament-card-body">
        <Link className="tournament-title" to={`/tournaments/${item.id}`}>
          {item.isArchiveEdition ? (
            <span className="tournament-edition-heading">
              <b>{archiveTitle ?? item.name}</b>
              {seasonLabel && (
                <small className="edition-season">{seasonLabel}</small>
              )}
              <small className="edition-year">{item.archiveYear}</small>
            </span>
          ) : (
            item.name
          )}
          <ArrowUpRight size={15} />
        </Link>
        <div className="meta-line">
          <CalendarDays size={13} />
          {item.date}
        </div>
        {item.winner && (
          <div className="meta-line tournament-winner-line">
            <Trophy size={13} />
            <span>
              Winner: <b>{item.winner}</b>
            </span>
          </div>
        )}
        <div className="tournament-footer">
          <span
            className={`status-label status-${(item.status ?? "").toLowerCase().replaceAll(" ", "-")}`}
          >
            <i />
            {item.status ?? "—"}
          </span>
          <span className="prize-value">
            {item.prize}
            <small> prize pool</small>
          </span>
        </div>
        <Link className="text-link" to={`/tournaments/${item.id}`}>
          View event details <ArrowRight size={13} />
        </Link>
      </div>
    </Card>
  );
}
function TournamentStandings({ rows }: { rows: TournamentStanding[] }) {
  return <StandingsTable rows={rows} teams={teams} />;
}

function findKnownTeam(name: string) {
  const normalizedName = name
    .toLowerCase()
    .replace(/\b(?:iqoo|gosolo|team|esports?|gaming|official)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
  return teams.find(
    (entry) =>
      entry.name === name ||
      entry.name
        .toLowerCase()
        .replace(/\b(?:iqoo|gosolo|team|esports?|gaming|official)\b/g, "")
        .replace(/[^a-z0-9]/g, "") === normalizedName ||
      (entry.id === "8bit" && name === "iQOO 8Bit") ||
      (entry.name === "Team Tamilas" && name === "iQOO Team Tamilas") ||
      (entry.name === "Revenant XSpark" && name === "iQOO Revenant XSpark") ||
      (entry.name === "Orangutan" && name === "iQOO Orangutan"),
  );
}

function displayTournamentTeamName(name: string) {
  return name.replace(/^(?:GoSolo|iQOO)\s+/i, "").trim();
}

function TeamLogoBadge({
  name,
  logoUrl,
  initials,
  country,
  accent = "rose",
  size = "normal",
}: {
  name: string;
  logoUrl?: string;
  initials: string;
  country?: string;
  accent?: string;
  size?: "small" | "normal" | "large";
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const dimensions = size === "small" ? 26 : size === "large" ? 48 : 40;
  const resolvedLogoUrl =
    localTeamLogo(name, teams) ??
    (logoUrl?.startsWith("/images/team-logos/") ? undefined : logoUrl);
  const resolvedCountry = resolveTeamCountry(
    name,
    country ?? findKnownTeam(name)?.country,
  );
  const flag = resolvedCountry ? countryFlags[resolvedCountry] : undefined;
  const badge = (
    <span className={`team-logo team-logo-${size} ${accent}`}>
      {resolvedLogoUrl && !failed ? (
        <img
          src={resolvedLogoUrl}
          alt={`${name} logo`}
          width={dimensions}
          height={dimensions}
          decoding="async"
          style={{ visibility: loaded ? "visible" : "hidden" }}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
      {!resolvedLogoUrl || failed || !loaded ? (
        <b aria-hidden={Boolean(resolvedLogoUrl && !failed)}>{initials}</b>
      ) : null}
    </span>
  );
  return flag ? (
    <span className="team-logo-country">
      <span
        className="team-country-flag"
        title={resolvedCountry}
        aria-label={resolvedCountry}
      >
        {flag}
      </span>
      {badge}
    </span>
  ) : (
    badge
  );
}
function TeamLogo({
  team,
  size = "normal",
}: {
  team: Team;
  size?: "small" | "normal" | "large";
}) {
  return (
    <TeamLogoBadge
      name={team.name}
      logoUrl={team.logoUrl}
      initials={team.initials}
      country={team.country}
      accent={team.accent}
      size={size}
    />
  );
}
function TournamentLogo({
  item,
  size = "normal",
}: {
  item: Tournament;
  size?: "normal" | "large";
}) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
  const dimensions = size === "large" ? 92 : 40;
  const logoUrl = getTournamentLogoUrl(item);
  const failed = failedLogoUrl === logoUrl;
  const fallbackMark =
    item.mark?.trim() ||
    item.name
      .replace(/\b20\d{2}\b/g, "")
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean)
      .slice(0, 3)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  return (
    <span
      className={`tournament-logo tournament-logo-${size} ${item.color}`}
      aria-label={`${item.name} logo`}
    >
      {logoUrl && !failed ? (
        <img
          src={logoUrl}
          alt={`${item.name} logo`}
          width={dimensions}
          height={dimensions}
          loading="lazy"
          decoding="async"
          onError={() => setFailedLogoUrl(logoUrl ?? null)}
        />
      ) : (
        <b aria-hidden="true">{fallbackMark}</b>
      )}
    </span>
  );
}
function TournamentParticipantList({
  tournamentId,
  entries,
}: {
  tournamentId: string;
  entries: TournamentParticipant[];
}) {
  const groups = entries.reduce<Record<string, TournamentParticipant[]>>(
    (all, entry) => {
      const key =
        entry.route ??
        (tournamentId === championshipId ? entry.qualifier : undefined) ??
        "Participants";
      (all[key] ??= []).push(entry);
      return all;
    },
    {},
  );
  const rosters = tournamentRosters[tournamentId] ?? {};
  const rosterFor = (name: string) =>
    rosters[name] ??
    rosters[
      (
        {
          "Zero Ark Official": "Zero Ark",
          "Team 8BIT": "8Bit",
          "Myth Official": "Myth Officials",
        } as Record<string, string>
      )[name] ?? ""
    ];
  return (
    <>
      <div className="tournament-participant-groups">
        {Object.entries(groups).map(([route, group]) => (
          <section className="tournament-participant-group" key={route}>
            <h3>
              {route}
              <span>{group.length}</span>
            </h3>
            <div className="tournament-participant-grid">
              {group.map(({ name, logoUrl }) => {
                const teamName = entrantTeam(tournamentId, name);
                const team = findKnownTeam(teamName);
                const displayName =
                  tournamentId === championshipId
                    ? entrantLabel(tournamentId, name)
                    : displayTournamentTeamName(name);
                const initials = displayName
                  .split(/\s+/)
                  .map((word) => word[0])
                  .join("")
                  .replace(/[^A-Z0-9]/gi, "")
                  .slice(0, 2);
                const roster = rosterFor(name);
                const content = (
                  <>
                    <TeamLogoBadge
                      name={teamName}
                      logoUrl={logoUrl ?? team?.logoUrl}
                      initials={initials}
                      country={team?.country}
                      accent={team?.accent}
                      size="small"
                    />
                    <b>{displayName}</b>
                  </>
                );
                return (
                  <details className="participant-roster" key={name}>
                    <summary>
                      {content}
                      <span className="roster-hint">
                        {roster
                          ? `${roster.players.length}${roster.substitutes?.length ? ` + ${roster.substitutes.length}` : ""} players`
                          : "Roster"}
                      </span>
                      <ChevronDown size={15} />
                    </summary>
                    <div className="participant-roster-content">
                      {team && (
                        <Link className="text-link" to={`/teams/${team.id}`}>
                          View {team.name} profile <ArrowRight size={13} />
                        </Link>
                      )}
                      {roster ? (
                        <>
                          {roster.captain && (
                            <span>IGL · {roster.captain}</span>
                          )}
                          <b>Registered players / Line-up</b>
                          <div>
                            {roster.players.map((player) => (
                              <span className="roster-player" key={player}>
                                {player}
                              </span>
                            ))}
                          </div>
                          {Boolean(roster.substitutes?.length) && (
                            <>
                              <b>Substitutes</b>
                              <div>
                                {roster.substitutes?.map((player) => (
                                  <span className="roster-player" key={player}>
                                    {player}
                                  </span>
                                ))}
                              </div>
                            </>
                          )}
                        </>
                      ) : (
                        <p>Player lineup has not been listed for this team.</p>
                      )}
                    </div>
                  </details>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
function ResultSubsection({
  title,
  id,
  rows,
  note,
}: {
  title: string;
  id: string;
  rows: TournamentStanding[];
  note: string;
}) {
  return (
    <section className="wiki-subsection" id={id}>
      <h3 className="wiki-subheading">{title}</h3>
      {rows.length ? (
        <TournamentStandings rows={rows} />
      ) : (
        <p className="wiki-empty">{note}</p>
      )}
    </section>
  );
}

function TournamentStageResults({
  tournamentId,
  stages,
  stageFeedAvailable,
  standingsLoading,
  stageIndex,
  viewIndex,
  onSelect,
}: {
  tournamentId: string;
  stageFeedAvailable: boolean;
  standingsLoading: boolean;
  stageIndex: number;
  viewIndex: number;
  onSelect: (stage: number, view: number) => void;
  stages: Array<{
    title: string;
    date: string;
    views: Array<{
      label: string;
      rows: TournamentStanding[];
      note: string;
      confirmedEntrants?: number;
      stageId?: string;
      groupId?: string;
      group?: string;
    }>;
  }>;
}) {
  useEffect(() => {
    const selectStageFromHash = () => {
      const match = window.location.hash.match(/^#stage-results-stage-(\d+)$/);
      const nextIndex = match ? Number(match[1]) : 0;
      if (nextIndex < stages.length) {
        onSelect(nextIndex, 0);
      }
    };
    selectStageFromHash();
    window.addEventListener("hashchange", selectStageFromHash);
    return () => window.removeEventListener("hashchange", selectStageFromHash);
  }, [stages.length, onSelect]);
  if (!stages.length) return null;
  const navigateTabs = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    );
    const current = tabs.findIndex((tab) => tab === document.activeElement);
    if (current < 0) return;
    const next = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next == null) return;
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  };
  const stage = stages[stageIndex] ?? stages[0];
  const view = stage.views[viewIndex] ?? stage.views[0];
  return (
    <div className="wiki-section stage-results-section" id="stage-results">
      <h2 className="wiki-heading">Stage results</h2>
      <div className="stage-results-controls">
        <div
          className="stage-results-tabs"
          data-horizontal-scroll="true"
          role="tablist"
          onKeyDown={navigateTabs}
          aria-label="Tournament stages"
        >
          {stages.map((entry, index) => (
            <button
              key={entry.title}
              id={"stage-results-stage-" + index}
              type="button"
              role="tab"
              tabIndex={stageIndex === index ? 0 : -1}
              aria-controls="standings-panel"
              aria-selected={stageIndex === index}
              className={stageIndex === index ? "is-active" : ""}
              onClick={() => {
                onSelect(index, 0);
              }}
            >
              {entry.title}
            </button>
          ))}
        </div>
        {stage.views.length > 1 && (
          <div
            className="stage-results-tabs stage-results-tabs-secondary"
            data-horizontal-scroll="true"
            role="tablist"
            onKeyDown={navigateTabs}
            aria-label={`${stage.title} standings views`}
          >
            {stage.views.map((entry, index) => (
              <button
                key={entry.label}
                type="button"
                role="tab"
                tabIndex={viewIndex === index ? 0 : -1}
                aria-controls="standings-panel"
                aria-selected={viewIndex === index}
                className={viewIndex === index ? "is-active" : ""}
                onClick={() => onSelect(stageIndex, index)}
              >
                {entry.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        id="standings-panel"
        role="tabpanel"
        aria-labelledby={"stage-results-stage-" + stageIndex}
      >
        <StageMatchView
          key={stage.title + "/" + view.label}
          tournamentId={tournamentId}
          stageFeedAvailable={stageFeedAvailable}
          standingsLoading={standingsLoading}
          title={stage.title}
          view={view}
        />
      </div>
    </div>
  );
}

function StageMatchView({
  tournamentId,
  title,
  view,
  stageFeedAvailable,
  standingsLoading,
}: {
  tournamentId: string;
  title: string;
  stageFeedAvailable: boolean;
  standingsLoading: boolean;
  view: {
    label: string;
    rows: TournamentStanding[];
    note: string;
    confirmedEntrants?: number;
    stageId?: string;
    groupId?: string;
    group?: string;
  };
}) {
  const [matchId, setMatchId] = useState("");
  const [requested, setRequested] = useState(false);
  const [revision, setRevision] = useState(0);
  const [feed, setFeed] = useState<{
    matches: PublishedMatch[];
    failed: boolean;
    loaded: boolean;
  }>({ matches: [], failed: false, loaded: false });
  // Server stage totals are authoritative. Only fetch individual games when
  // asked, or once as a fallback for a legacy API without stage standings.
  const legacyFallback =
    !standingsLoading && !stageFeedAvailable && !view.rows.length;
  const useFeed = requested || legacyFallback;
  useEffect(() => {
    if (!useFeed) return;
    const controller = new AbortController();
    void fetchPublishedMatches(
      tournamentId,
      controller.signal,
      view.stageId,
      view.groupId,
    )
      .then((matches) => {
        if (!controller.signal.aborted)
          setFeed({ matches, failed: false, loaded: true });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setFeed((previous) => ({ ...previous, failed: true, loaded: true }));
      });
    return () => controller.abort();
  }, [tournamentId, useFeed, view.stageId, view.groupId, revision]);
  const published = feed.matches.filter(
    (m) =>
      (view.stageId ? m.stage_id === view.stageId : m.stage_name === title) &&
      (!view.group || m.group_name === view.group),
  );
  const recorded = (tournamentMatches[tournamentId] ?? []).filter(
    (match) =>
      match.teamResults.length > 0 &&
      (match.stage === title ||
        (match.group && match.stage + " \u00b7 " + match.group === title)),
  );
  const matches = published.length
    ? published.map((m) => ({
        id: m.id,
        matchNumber: m.match_number,
        map: m.map,
        date: m.date,
        group: m.group_name,
        teamResults: m.teamResults,
      }))
    : recorded;
  const selected = matches.find((match) => match.id === matchId);
  const rows = selected?.teamResults
    .map((result) => ({
      name: result.teamName,
      rank: result.placement,
      wins: Number(result.wwcd),
      matchesPlayed: 1,
      placementPoints: result.placementPoints,
      eliminations: result.eliminations,
      bonusPoints: result.bonusPoints,
      points: result.totalPoints,
    }))
    .sort((a, b) => a.rank - b.rank);

  return (
    <>
      {view.rows.length > 0 &&
        stageFeedAvailable &&
        !matches.length &&
        !requested && (
          <button
            className="button button-secondary stage-match-load"
            type="button"
            onClick={() => setRequested(true)}
          >
            Match details
          </button>
        )}
      {requested && !feed.loaded && (
        <p role="status">Loading published matches…</p>
      )}
      {requested && feed.loaded && !feed.failed && !matches.length && (
        <p role="status">No published match details available.</p>
      )}
      {matches.length > 0 && (
        <label className="stage-match-choice">
          Results
          <select
            value={selected?.id ?? ""}
            onChange={(event) => setMatchId(event.target.value)}
          >
            <option value="">Stage standings</option>
            {matches.map((match) => (
              <option key={match.id} value={match.id}>
                {match.group ? match.group + " / " : ""}
                Match {match.matchNumber} / {match.map} / {match.date}
              </option>
            ))}
          </select>
        </label>
      )}
      {feed.failed && (
        <p role="status">
          Match updates unavailable. Showing the last available information.{" "}
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              setFeed({ matches: feed.matches, failed: false, loaded: false });
              setRevision((n) => n + 1);
            }}
          >
            Retry matches
          </button>
        </p>
      )}
      {!!published.length && !view.rows.length && !selected && (
        <p className="body-copy">
          Provisional stage points from published matches. Equal scores share a
          rank.
        </p>
      )}
      <ResultSubsection
        title={
          selected ? title + " / Match " + selected.matchNumber : view.label
        }
        id="stage-results-current"
        rows={rows ?? (view.rows.length ? view.rows : stagePoints(published))}
        note={
          feed.failed && !view.rows.length && !matches.length
            ? (view.confirmedEntrants
                ? `${view.confirmedEntrants} confirmed entrants. `
                : "") +
              "Match-wise results temporarily unavailable. Check overall standings."
            : view.note
        }
      />
    </>
  );
}

function formatTiebreaker(tb: string): string {
  switch (tb) {
    case "wins":
      return "Total WWCD count";
    case "placementPoints":
      return "Total placement points";
    case "eliminations":
      return "Total elimination points";
    case "lastMatchHeadToHead":
      return "Last match rank head-to-head";
    default:
      return tb;
  }
}

function groupPlacementPoints(
  placementPointsByRank: Record<string, number>,
): Array<{ label: string; points: number }> {
  const entries = Object.entries(placementPointsByRank).map(
    ([rank, points]) => ({
      rank: Number(rank),
      points,
    }),
  );
  entries.sort((a, b) => a.rank - b.rank);

  const groups: Array<{ label: string; points: number }> = [];
  let currentGroup: { start: number; end: number; points: number } | null =
    null;

  for (const entry of entries) {
    if (
      currentGroup &&
      currentGroup.points === entry.points &&
      currentGroup.end + 1 === entry.rank
    ) {
      currentGroup.end = entry.rank;
    } else {
      if (currentGroup) {
        groups.push({
          label:
            currentGroup.start === currentGroup.end
              ? `${ordinal(currentGroup.start)}`
              : `${ordinal(currentGroup.start)}–${ordinal(currentGroup.end)}`,
          points: currentGroup.points,
        });
      }
      currentGroup = {
        start: entry.rank,
        end: entry.rank,
        points: entry.points,
      };
    }
  }
  if (currentGroup) {
    groups.push({
      label:
        currentGroup.start === currentGroup.end
          ? `${ordinal(currentGroup.start)}`
          : `${ordinal(currentGroup.start)}–${ordinal(currentGroup.end)}`,
      points: currentGroup.points,
    });
  }
  return groups;
}

function ordinal(n: number): string {
  const suffixes = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
}

function formatTournamentDateRange(start: string, end?: string): string {
  const format = (value: string, includeYear: boolean) => {
    const date = new Date(`${value}T00:00:00Z`);
    if (!Number.isFinite(date.getTime())) return value;
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      ...(includeYear ? { year: "numeric" } : {}),
      timeZone: "UTC",
    }).format(date);
  };
  if (!end) return format(start, true);
  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(`${end}T00:00:00Z`);
  if (
    !Number.isFinite(startDate.getTime()) ||
    !Number.isFinite(endDate.getTime())
  ) {
    return `${start} – ${end}`;
  }
  const sameMonth =
    startDate.getUTCFullYear() === endDate.getUTCFullYear() &&
    startDate.getUTCMonth() === endDate.getUTCMonth();
  if (sameMonth) {
    const month = new Intl.DateTimeFormat("en", {
      month: "short",
      timeZone: "UTC",
    }).format(startDate);
    return `${month} ${startDate.getUTCDate()}–${endDate.getUTCDate()}, ${endDate.getUTCFullYear()}`;
  }
  return `${format(start, false)} – ${format(end, true)}`;
}

function ArticleRow({
  article,
  featured = false,
}: {
  article: Article;
  featured?: boolean;
}) {
  return (
    <Link
      className={`article-row${featured ? " article-featured" : ""}`}
      to={`/news/${article.id}`}
    >
      <span className="article-thumb">
        <Newspaper size={20} />
      </span>
      <span className="article-copy">
        <small>{article.category}</small>
        <b>{article.title}</b>
        <span>
          {article.date} · {article.readTime}
        </span>
      </span>
      <ArrowUpRight size={15} className="article-arrow" />
    </Link>
  );
}

function EventList({ items }: { items: Event[] }) {
  return (
    <Card className="event-list">
      {items.map((event) => (
        <Link
          to={`/tournaments/${event.id}`}
          className="event-row-main event-row"
          key={event.id}
        >
          <div className="event-date">
            <b>{event.day}</b>
            <span>{event.month}</span>
          </div>
          <div className="event-copy">
            <b>{event.title}</b>
            <span>{event.meta}</span>
          </div>
          <span className="event-type">Tournament</span>
          <ChevronRight size={17} />
        </Link>
      ))}
    </Card>
  );
}

function TournamentsPage({
  favorites,
  toggleFavorite,
}: {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}) {
  const [filter, setFilter] = useState("All events");
  const [series, setSeries] = useState("All series");
  const [year, setYear] = useState("All years");
  const {
    data: tournamentList,
    loading,
    error,
  } = useApiResource(fetchTournaments, tournaments);
  const archiveYears = [
    ...new Set(
      tournamentList
        .filter((item) => item.isArchiveEdition)
        .map((item) => item.archiveYear)
        .filter((item): item is string => Boolean(item)),
    ),
  ].sort((a, b) => Number(b) - Number(a));
  const items = tournamentList.filter(
    (item) =>
      (filter === "All events" || item.status === filter) &&
      (series === "All series" || item.archiveSeries === series) &&
      (year === "All years" || item.archiveYear === year),
  );
  const seriesOptions = [
    "BGIS",
    "BMPS",
    "BGMS",
    "BMSD",
    "BMIC",
    "CEGC",
    "IN-KR",
    "PMGC",
    "PMWC",
  ];
  const visibleArchiveCount = items.filter(
    (item) => item.isArchiveEdition,
  ).length;
  const archiveSummary =
    year !== "All years"
      ? `${visibleArchiveCount} edition${visibleArchiveCount === 1 ? "" : "s"} · ${year}`
      : series !== "All series"
        ? `${visibleArchiveCount} ${series} edition${visibleArchiveCount === 1 ? "" : "s"}`
        : `${visibleArchiveCount} editions`;
  const statusOrder: Tournament["status"][] = [
    "Live now",
    "Upcoming",
    "Completed",
  ];
  const yearOf = (item: Tournament) =>
    item.archiveYear ??
    item.date.match(/\b(?:19|20)\d{2}\b/)?.[0] ??
    "Year not listed";
  const statuses =
    filter === "All events" ? statusOrder : [filter as Tournament["status"]];
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="COMPETE · FOLLOW · REPEAT"
        title="Tournaments"
        description="The events, schedules and prize pools shaping the season."
        action={
          <Link className="button button-primary" to="/calendar">
            <CalendarDays size={16} />
            Browse calendar
          </Link>
        }
      />
      <DataNotice />
      <DataSyncNotice loading={loading} error={error} />
      <div className="archive-controls">
        <div className="filter-tabs">
          {["All events", "Upcoming", "Live now", "Completed"].map((label) => (
            <button
              key={label}
              onClick={() => setFilter(label)}
              className={filter === label ? "selected" : ""}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="archive-series-filter">
          <span>Series</span>
          <select
            value={series}
            onChange={(event) => setSeries(event.target.value)}
          >
            <option>All series</option>
            {seriesOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="archive-series-filter">
          <span>Year</span>
          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
          >
            <option>All years</option>
            {archiveYears.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="archive-summary">
        <b>{archiveSummary}</b>
        <span>BGMI and PUBG Mobile tournament history</span>
      </div>
      {items.length ? (
        statuses.map((status) => {
          const statusItems = items.filter((item) => item.status === status);
          if (!statusItems.length) return null;
          const years = [...new Set(statusItems.map(yearOf))].sort(
            (a, b) => Number(b) - Number(a),
          );
          return (
            <section className="tournament-status-section" key={status}>
              <SectionHeading
                title={status}
                action={
                  <span className="tournament-section-count">
                    {statusItems.length}{" "}
                    {statusItems.length === 1 ? "event" : "events"}
                  </span>
                }
              />
              {years.map((eventYear) => (
                <div
                  className="tournament-year-group"
                  key={`${status}-${eventYear}`}
                >
                  <h3>{eventYear}</h3>
                  <div className="tournament-grid page-tournament-grid">
                    {statusItems
                      .filter((item) => yearOf(item) === eventYear)
                      .map((item) => (
                        <TournamentCard
                          key={item.id}
                          item={item}
                          favorite={favorites.includes(item.id)}
                          onFavorite={() => toggleFavorite(item.id)}
                        />
                      ))}
                  </div>
                </div>
              ))}
            </section>
          );
        })
      ) : (
        <Card className="empty-state">
          <b>No tournaments match these filters</b>
          <p>Choose another series or year.</p>
        </Card>
      )}
      <SectionHeading title="Event schedule" />
      <EventList items={events} />
    </div>
  );
}

function buildStageResultsFromSeed(tournamentId: string) {
  const stageStandings = tournamentStageStandings[tournamentId] ?? [];
  const schedules = tournamentSchedules[tournamentId] ?? [];
  const scheduleByStage = new Map(schedules.map((s) => [s.stage, s]));
  return stageStandings.map(({ stage, standings }) => {
    const schedule = scheduleByStage.get(stage);
    return {
      title: stage,
      date: schedule?.dateLabel ?? "",
      views: [
        {
          label: stage,
          rows: standings,
          note: "",
        },
      ],
    };
  });
}

export function BroadcastStandings({
  title,
  subtitle,
  dateLabel,
  rows,
}: {
  title: string;
  subtitle: string;
  dateLabel: string;
  rows: TournamentStanding[];
}) {
  const statusForRow = (
    row: TournamentStanding,
  ): "advance" | "lastchance" | "eliminated" | undefined => {
    if (title === "GRAND FINALS") return undefined;
    const rank = row.rank;
    if (rank <= 8) return "advance";
    if (rank <= 16) return "lastchance";
    return "eliminated";
  };

  const getCountryFlag = (country: string | undefined): string => {
    if (!country) return "";
    const flag = countryFlags[country];
    if (flag) return flag;
    return "";
  };

  const getTeamLogo = (row: TournamentStanding): string | undefined => {
    const team = findKnownTeam(row.name);
    const participant = tournamentParticipants["pmgc-2026"]?.find(
      (entry) =>
        entry.name === row.name ||
        (row.name === "Team Tamilas" && entry.name === "iQOO Team Tamilas") ||
        (row.name === "Revenant XSpark" &&
          entry.name === "iQOO Revenant XSpark") ||
        (row.name === "Orangutan" && entry.name === "iQOO Orangutan") ||
        (row.name === "Epigrotive Gaming" &&
          entry.name === "GoSolo Epigrotive Gaming") ||
        (row.name === "Rapid Chaos Esports" &&
          entry.name === "GoSolo Rapid Chaos") ||
        (row.name === "Higgboson Esports" &&
          entry.name === "GoSolo Higgboson") ||
        (row.name === "8Bit" && entry.name === "iQOO 8Bit"),
    );
    return (
      localTeamLogo(row.name, teams) ?? team?.logoUrl ?? participant?.logoUrl
    );
  };

  if (!rows.length) return null;

  return (
    <section className="broadcast-theme" id="broadcast-standings">
      <div className="broadcast-title-block">
        <img
          src="/assets/tournaments/pmgc-2026.webp"
          alt="PMGC 2026 logo"
          className="broadcast-event-logo"
        />
        <h2 className="broadcast-main-title">{title}</h2>
        <h3 className="broadcast-subtitle">{subtitle}</h3>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 8,
          }}
        >
          <span className="broadcast-date-pill">{dateLabel}</span>
          <span className="broadcast-day-label">
            {title === "GRAND FINALS" ? "FINAL STANDINGS" : "DAY 1"}
          </span>
        </div>
      </div>
      <div className="broadcast-table-wrap">
        <table className="broadcast-table" aria-label="Broadcast standings">
          <thead>
            <tr>
              <th className="rank-col">#</th>
              <th className="flag-col">FLAG</th>
              <th className="logo-col">LOGO</th>
              <th className="team-col">TEAM</th>
              <th className="num-col">MATCHES</th>
              <th className="num-col">WWCD</th>
              <th className="num-col">PLACEMENT</th>
              <th className="num-col">FINISHES</th>
              <th className="total-col">TOTAL</th>
              {title !== "GRAND FINALS" && (
                <th style={{ width: 20 }}>STATUS</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const team = findKnownTeam(row.name);
              const country = resolveTeamCountry(row.name, team?.country);
              const flag = getCountryFlag(country);
              const logoUrl = getTeamLogo(row);
              const status = statusForRow(row);
              const isLast = index === rows.length - 1;
              return (
                <tr
                  key={`${row.rank}-${row.name}`}
                  style={{
                    borderBottom: isLast ? "none" : "4px solid #0b6bbf",
                  }}
                >
                  <td className="rank-cell">{row.rank}</td>
                  <td className="flag-cell" style={{ paddingRight: 0 }}>
                    <span style={{ fontSize: 16, lineHeight: 1 }}>{flag}</span>
                  </td>
                  <td className="logo-cell" style={{ paddingRight: 0 }}>
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt={row.name}
                        className="team-logo-sm"
                        loading="lazy"
                      />
                    ) : (
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: 6,
                          background: "#f0f1f3",
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      >
                        {row.name
                          .split(/\s+/)
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                    )}
                  </td>
                  <td className="team-cell">
                    <div className="team-display">
                      <span className="team-name">
                        {row.name
                          .replace(/^(?:GoSolo|iQOO)\s+/i, "")
                          .toUpperCase()}
                      </span>
                    </div>
                  </td>
                  <td className="num-cell">{row.matchesPlayed ?? "—"}</td>
                  <td className="num-cell">{row.wins ?? "—"}</td>
                  <td className="num-cell">{row.placementPoints ?? "—"}</td>
                  <td className="num-cell">{row.eliminations ?? "—"}</td>
                  <td className="total-cell">{row.points ?? "—"}</td>
                  {title !== "GRAND FINALS" && (
                    <td>
                      {status && (
                        <span className={`broadcast-status-strip ${status}`}>
                          {status === "advance"
                            ? "GRAND FINALS"
                            : status === "lastchance"
                              ? "MOVE TO LAST CHANCE"
                              : "ELIMINATED"}
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function TournamentDetail({
  favorites,
  toggleFavorite,
}: {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}) {
  const [storyExportOpen, setStoryExportOpen] = useState(false);
  const location = useLocation();

  const { id = "" } = useParams();
  const [selection, setSelection] = useState({ id: "", stage: 0, view: 0 });
  const selectStage = useCallback(
    (stage: number, view: number) => {
      setSelection({ id, stage, view });
    },
    [id],
  );
  const {
    data: tournamentList,
    loading: tournamentsLoading,
    error: tournamentsError,
  } = useApiResource(fetchTournaments, tournaments);
  const item = tournamentList.find((entry) => entry.id === id);
  const [snapshot, setSnapshot] = useState<
    { id: string } & TournamentResults
  >();
  const [standingsErrorFor, setStandingsErrorFor] = useState<string>();
  const standingsError = standingsErrorFor === id;
  const liveStandings = snapshot?.id === id ? snapshot.rows : [];
  const liveStages = snapshot?.id === id ? snapshot.stages : [];
  const isLive = item?.status === "Live now";
  useEffect(() => {
    let active = true;
    let pending = false;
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
      try {
        const latest = await fetchTournamentResults(id);
        if (active) {
          setSnapshot({ id, ...latest });
          setStandingsErrorFor(undefined);
        }
        delay = 60_000;
      } catch {
        if (active) setStandingsErrorFor(id);
        // Keep bundled or previously loaded standings visible on an API failure.
        delay = Math.min(delay * 2, 300_000);
      } finally {
        pending = false;
        schedule();
      }
    };
    const onVisibility = () => {
      clearTimer();
      // Refresh once after returning to a live event, not in a hidden tab.
      if (!document.hidden && isLive) void refresh();
    };
    void refresh();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      clearTimer();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [id, isLive]);
  if (!item && tournamentsLoading) return <PageLoading />;
  if (!item)
    return (
      <EmptyPage
        title="Tournament not found"
        description="This event may have moved or ended."
      />
    );
  const seedStandings = tournamentStandings[item.id] ?? [];
  const seedMatchCount = Math.max(
    0,
    ...seedStandings.map((row) => row.matchesPlayed ?? 0),
  );
  const liveMatchCount = Math.max(
    0,
    ...liveStandings.map((row) => row.matchesPlayed ?? 0),
  );
  // A points-only feed cannot supersede published championship placements.
  const hasOfficialFinish =
    item.status === "Completed" &&
    seedStandings.length > 0 &&
    (Boolean(item.winner) ||
      Boolean(tournaments.find((entry) => entry.id === id)?.winner));
  const liveStandingsAreCurrent =
    !hasOfficialFinish &&
    liveStandings.length > 0 &&
    liveMatchCount >= seedMatchCount;
  const standings: TournamentStanding[] = liveStandingsAreCurrent
    ? liveStandings
    : seedStandings;
  const prizeRows = tournamentPrizes[item.id] ?? [];
  const participants = tournamentParticipants[item.id] ?? [];
  // Published totals can include teams absent from partial rosters and stages with multiple schedule rows.
  const teamCount = item.teams ?? (participants.length || item.confirmedTeams);
  const stageCount =
    item.stages ??
    (new Set(
      tournamentSchedules[item.id]
        ?.map((row) => row.stage.trim())
        .filter(Boolean),
    ).size ||
      undefined);
  const unknownCount = item.status === "Upcoming" ? "TBA" : "Unknown";
  const awards = tournamentAwards[item.id] ?? [];
  const newsReferences = tournamentNews[item.id] ?? [];
  const legacyRelatedArticles = articles.filter((article) =>
    item.id === "bmic-2026"
      ? article.id === "bmic-international"
      : item.id === "bmsd-2026"
        ? article.id === "soul-bmsd-champions"
        : item.id === "google-play-arena-2026"
          ? article.id === "google-play-arena-launch"
          : false,
  );
  const importedArticles = newsReferences.flatMap((reference) => {
    const article = reference.articleId
      ? articles.find((entry) => entry.id === reference.articleId)
      : undefined;
    return article ? [article] : [];
  });
  const relatedArticles = [
    ...new Map(
      [...legacyRelatedArticles, ...importedArticles].map((article) => [
        article.id,
        article,
      ]),
    ).values(),
  ];
  const defaultSchedule: [string, string, string][] =
    item.id === "cegc-2025"
      ? [
          [
            "Luna Open Qualifier",
            "Oct 21–22, 2025",
            "Open qualifier; the leading team advanced to the semi-finals.",
          ],
          [
            "Closed Qualifier",
            "Oct 23–24, 2025",
            "Three teams advanced from the closed qualifier to the semi-finals.",
          ],
          [
            "Semi-Finals",
            "Nov 4–7, 2025",
            "Twenty-four teams played 16 matches each. The top eight advanced directly to the Grand Finals; the rest moved to the Last Chance Qualifier.",
          ],
          [
            "Last Chance Qualifier",
            "Nov 8–11, 2025",
            "Sixteen teams contested 24 matches for the final eight Grand Finals places.",
          ],
          [
            "Grand Finals",
            "Nov 14–16 · Chennai LAN",
            "Sixteen teams played for the ₹50 lakh prize pool. The Smash Rule was activated; Team SouL won on Match 16 after reaching the target-point threshold.",
          ],
        ]
      : item.id === "bmic-2025"
        ? [
            [
              "Matchday 1",
              "Oct 31, 2025",
              "Six matches opened the 16-team international finals.",
            ],
            [
              "Matchday 2",
              "Nov 1, 2025",
              "Six matches contributed to the overall standings.",
            ],
            [
              "Matchday 3",
              "Nov 2, 2025",
              "The final six matches decided the champion and PMGC qualification.",
            ],
          ]
        : item.id === "bmps-2026"
          ? [
              [
                "Round 1",
                "May 6 onward · detailed match dates vary",
                "Opening stage of the 64-team series.",
              ],
              [
                "Round 2",
                "May · detailed match dates vary",
                "Teams progress through the second qualifying stage.",
              ],
              [
                "Round 3",
                "May · detailed match dates vary",
                "The field narrows ahead of the final qualification stages.",
              ],
              [
                "Round 4",
                "May · detailed match dates vary",
                "The top eight from Group A qualify directly for Grand Finals.",
              ],
              [
                "Survival Stage",
                "Jun 2–5",
                "Thirty-two teams compete for advancement.",
              ],
              [
                "Semi Finals",
                "Jun 9–12",
                "The top six teams qualify for Grand Finals.",
              ],
              [
                "Last Chance",
                "Jun 13–14",
                "Sixteen teams play 12 matches; the top two qualify for Grand Finals.",
              ],
              [
                "Grand Finals",
                "Jun 19–21",
                "Sixteen teams play 18 matches at Jaipur Exhibition & Convention Centre. GodLike Esports finish first on 162 points.",
              ],
            ]
          : item.id === "bgms-2026"
            ? [
                [
                  "League · Week 1",
                  "Aug 10–13",
                  "The 26-team league opens with four matchdays.",
                ],
                [
                  "Bounty Weekend",
                  "Aug 14–16",
                  "A special weekend stage follows the opening league week.",
                ],
                [
                  "League · Week 2",
                  "Aug 17–20",
                  "Teams continue the league campaign over four matchdays.",
                ],
                [
                  "Super Weekend 1",
                  "Aug 21–23",
                  "The first super weekend adds to cumulative league standings.",
                ],
                [
                  "League · Week 3",
                  "Aug 24–27",
                  "Teams play the final league week.",
                ],
                [
                  "Super Weekend 2",
                  "Aug 28–30",
                  "The second super weekend completes the league standings.",
                ],
                [
                  "Playoffs",
                  "Aug 31–Sep 2",
                  "The playoff stage determines the finalists.",
                ],
                [
                  "Grand Finals",
                  "Sep 4–6",
                  "The final stage decides the Season 5 champion. Nebula Esports finish first.",
                ],
              ]
            : item.id === "bmic-2026"
              ? [
                  [
                    "Matchday 1",
                    "Oct 30",
                    "Six Squads TPP matches across the scheduled map rotation.",
                  ],
                  [
                    "Matchday 2",
                    "Oct 31",
                    "Six matches continue the cumulative overall standings.",
                  ],
                  [
                    "Matchday 3",
                    "Nov 1",
                    "The final six matches decide the champion and PMGC qualification.",
                  ],
                ]
              : item.id === "bmsd-2026"
                ? [
                    [
                      "League stages",
                      "Sep 22–Oct 8",
                      "The 48-team field progresses through the opening league stages.",
                    ],
                    [
                      "Playoffs & qualification",
                      "Oct 9–15",
                      "Teams compete for places in the final stage.",
                    ],
                    [
                      "Grand Finals",
                      "Oct 16–18",
                      "The final 18 matches decide the title. Team SouL wins with 155 points.",
                    ],
                  ]
                : item.id === "pmgc-2026" ||
                    item.id === "google-play-arena-2026"
                  ? []
                  : item.isArchiveEdition
                    ? []
                    : [[item.name, item.date, item.formatDetail]];
  const schedule: [string, string, string][] = tournamentSchedules[item.id]
    ? tournamentSchedules[item.id].map((stage) => [
        officialStage(item.id, stage.stage),
        stage.dateLabel ??
          formatTournamentDateRange(stage.startDate, stage.endDate),
        officialStage(item.id, stage.detail ?? ""),
      ])
    : defaultSchedule;
  const stageResults: Array<{
    title: string;
    date: string;
    views: Array<{
      label: string;
      rows: TournamentStanding[];
      note: string;
      confirmedEntrants?: number;
      stageId?: string;
      groupId?: string;
      group?: string;
    }>;
  }> = buildStageResultsFromSeed(item.id);
  if (
    !stageResults.length &&
    item.status !== "Completed" &&
    tournamentSchedules[item.id]?.length
  ) {
    for (const [title, date] of schedule) {
      const entrants = participants.filter((team) => team.qualifier === title);
      stageResults.push({
        title,
        date,
        views: [
          {
            label: title + " standings",
            rows: [],
            confirmedEntrants: entrants.length || undefined,
            note:
              (entrants.length
                ? entrants.length + " confirmed entrants. "
                : "") + "Standings will appear after results are published.",
          },
        ],
      });
    }
  }
  // Use only stage-scoped public match results, never tournament totals as
  // a proxy for a stage. Preserve verified historical seed tables.
  if (!hasOfficialFinish) {
    for (const live of liveStages) {
      const title = officialStage(item.id, live.stage);
      let stage = stageResults.find((entry) => entry.title === title);
      if (!stage) {
        stage = {
          title,
          date: schedule.find(([name]) => name === title)?.[1] ?? "",
          views: [],
        };
        stageResults.push(stage);
      }
      const label = live.group || title + " standings";
      const view = stage.views.find(
        (entry) =>
          entry.label === label || (!live.group && entry.label === title),
      );
      const oldRows = view?.rows ?? [];
      // Avoid replacing a more complete seed view with a partial database feed.
      const matchCount = (rows: TournamentStanding[]) =>
        Math.max(0, ...rows.map((row) => row.matchesPlayed ?? 0));
      if (
        oldRows.length &&
        (oldRows.length > live.rows.length ||
          matchCount(oldRows) > matchCount(live.rows))
      )
        continue;
      if (view) {
        view.rows = live.rows;
        view.note = "";
        view.stageId = live.stageId;
        view.groupId = live.groupId;
        view.group = live.group;
      } else {
        // Remove only an empty initial placeholder, not real seeded groups.
        stage.views = stage.views.filter(
          (entry) =>
            entry.rows.length > 0 || entry.label !== title + " standings",
        );
        stage.views.push({
          label,
          rows: live.rows,
          note: "",
          stageId: live.stageId,
          groupId: live.groupId,
          group: live.group,
        });
      }
    }
  }
  const overallLabel = hasOfficialFinish
    ? "Final standings"
    : "Overall standings";
  const sameStageIndex = stageResults.findIndex(({ views }) => {
    const rows = views[0]?.rows;
    return (
      rows?.length === standings.length &&
      standings.every((entry, index) => {
        const row = rows[index];
        return (
          row.name === entry.name &&
          row.rank === entry.rank &&
          row.points === entry.points &&
          row.matchesPlayed === entry.matchesPlayed &&
          row.wins === entry.wins &&
          row.eliminations === entry.eliminations &&
          row.placementPoints === entry.placementPoints &&
          row.bonusPoints === entry.bonusPoints
        );
      })
    );
  });
  const showOverall = standings.length > 0 && sameStageIndex < 0;
  const resultIndexForStage = (name: string) =>
    stageResults.findIndex(
      ({ title }) => title === name || title.startsWith(name + " \u00b7 "),
    );
  const stageIndex =
    selection.id === id && stageResults[selection.stage] ? selection.stage : 0;
  const selectedStage = stageResults[stageIndex];
  const viewIndex =
    selection.id === id && selectedStage?.views[selection.view]
      ? selection.view
      : 0;
  const exportStages = [
    ...stageResults.flatMap((stage, si) =>
      stage.views.flatMap((view, vi) =>
        view.rows.length
          ? [
              {
                label:
                  !view.group &&
                  !/^group\s/i.test(view.label) &&
                  (stage.views.length === 1 ||
                    view.label === stage.title + " standings")
                    ? stage.title
                    : stage.title + " · " + view.label,
                standings: view.rows,
                key: si + ":" + vi,
              },
            ]
          : [],
      ),
    ),
    ...(showOverall
      ? [{ label: overallLabel, standings, key: "overall" }]
      : []),
  ];
  const selectedExportIndex = exportStages.findIndex(
    (stage) => stage.key === stageIndex + ":" + viewIndex,
  );
  // Preserve legacy overall-only exports, but never silently export a different
  // stage once authoritative stage results exist.
  const hasScopedExport = exportStages.some((stage) => stage.key !== "overall");
  const exportUnavailable =
    !!selectedStage &&
    selectedExportIndex < 0 &&
    (hasScopedExport || (snapshot?.id === id && snapshot.stageFeedAvailable));
  const selectedView = selectedStage?.views[viewIndex];
  const selectedLiveStage = liveStages.find(
    (stage) =>
      (selectedView?.stageId
        ? stage.stageId === selectedView.stageId
        : stage.stage === selectedStage?.title) &&
      (selectedView?.groupId
        ? stage.groupId === selectedView.groupId
        : stage.group === (selectedView?.group ?? "")),
  );
  const selectedMatchCounts = new Set(
    selectedView?.rows.map((row) => row.matchesPlayed),
  );
  const completedPerTeam =
    selectedMatchCounts.size === 1 ? [...selectedMatchCounts][0] : undefined;
  const scheduleDates = tournamentSchedules[item.id] ?? [];
  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const activeScheduledStage = scheduleDates.find(
    (stage) =>
      stage.startDate <= todayIST &&
      (stage.endDate ?? stage.startDate) >= todayIST,
  );
  const nextScheduledStage = scheduleDates.find(
    (stage) => stage.startDate > todayIST,
  );
  const gauntletRows =
    liveStages.find((stage) => stage.stage === "The Gauntlet" && !stage.group)
      ?.rows ?? [];
  const gauntletFinished =
    item.id === championshipId &&
    gauntletRows.length === 16 &&
    new Set(gauntletRows.map((row) => row.name)).size === 16 &&
    gauntletRows.every(
      (row, i) =>
        row.rank === i + 1 &&
        row.matchesPlayed === 24 &&
        Number.isFinite(row.points),
    ) &&
    gauntletRows[11].points !== gauntletRows[12].points &&
    snapshot?.id === id &&
    snapshot.stageFeedAvailable &&
    !standingsError;
  return (
    <div className="page-content tournament-detail-page">
      <Link to="/tournaments" className="back-link">
        <ChevronLeft size={16} />
        All tournaments
      </Link>
      <div className={`event-identity ${item.color}`}>
        <TournamentLogo item={item} size="large" />
        <div className="event-identity-copy">
          <span
            className={`status-label status-${(item.status ?? "").toLowerCase().replaceAll(" ", "-")}`}
          >
            <i />
            {item.status ?? "—"}
          </span>
          {item.archiveYear && (
            <span className="event-edition-year">
              {item.archiveSeries} · {item.archiveYear}
            </span>
          )}
          <h1>{item.name}</h1>
          <p>
            <CalendarDays size={14} />
            {item.date}
            <i /> <Compass size={14} />
            {item.location}
          </p>
        </div>
        <button
          className={`button ${favorites.includes(item.id) ? "button-primary" : "button-secondary"} event-save`}
          onClick={() => toggleFavorite(item.id)}
        >
          <Heart
            size={16}
            fill={favorites.includes(item.id) ? "currentColor" : "none"}
          />
          {favorites.includes(item.id) ? "Saved" : "Save event"}
        </button>
      </div>
      <nav
        className="event-quick-nav"
        aria-label="Tournament sections"
        data-horizontal-scroll="true"
      >
        {[
          ["Overview", "about"],
          ["Live standings", "results"],
          ["Match results", "stage-results"],
          ["Schedule", "schedule"],
          ["Teams", "participants"],
          ["Format", "format"],
          ["Prize pool", "prize-pool"],
        ]
          .filter(
            ([, section]) =>
              section !== "stage-results" || stageResults.length > 0,
          )
          .map(([label, section]) => (
            <Link
              key={section}
              to={`/tournaments/${item.id}#${section}`}
              aria-current={
                (location.hash || "#about") === `#${section}`
                  ? "location"
                  : undefined
              }
            >
              {label}
            </Link>
          ))}
      </nav>
      <TournamentDataNotice item={item} />
      {item.status === "Live now" &&
        item.id === championshipId &&
        (activeScheduledStage || nextScheduledStage) && (
          <p className="standings-freshness" role="status">
            {activeScheduledStage
              ? "Scheduled stage today: " +
                officialStage(item.id, activeScheduledStage.stage)
              : "Between stages · Next: " +
                officialStage(item.id, nextScheduledStage!.stage) +
                " · " +
                (nextScheduledStage!.dateLabel ??
                  formatTournamentDateRange(
                    nextScheduledStage!.startDate,
                    nextScheduledStage!.endDate,
                  ))}
          </p>
        )}
      <DataSyncNotice loading={tournamentsLoading} error={tournamentsError} />
      <div className="event-stats-grid">
        <Card>
          <small>GAME</small>
          <b>{item.game}</b>
          <span>{item.competitionMode ?? item.format}</span>
        </Card>
        <Card>
          <small>PRIZE POOL</small>
          <b>{item.prize}</b>
          <span>
            {item.status === "Completed"
              ? "Awarded purse"
              : "Announced prize pool"}
          </span>
        </Card>
        <Card>
          <small>PARTICIPANTS</small>
          <b>{teamCount != null ? `${teamCount} teams` : unknownCount}</b>
          <span>
            {item.status === "Completed" ? "Final field" : "Registered teams"}
          </span>
        </Card>
        <Card>
          <small>STAGES</small>
          <b>{stageCount ?? unknownCount}</b>
          <span>
            {item.season ? `Season ${item.season}` : "Tournament stages"}
          </span>
        </Card>
        <Card>
          <small>MATCHES</small>
          <b>{item.matches ?? unknownCount}</b>
          <span>
            {item.status === "Completed"
              ? "Completed matches"
              : item.status === "Live now"
                ? "Matches listed"
                : "Scheduled so far"}
          </span>
        </Card>
        <Card>
          <small>ORGANIZER</small>
          <b>{item.organizer}</b>
          <span>{item.eventType ?? "Event organizer"}</span>
        </Card>
      </div>
      <div className="detail-grid">
        <div className="event-detail-main">
          <Card className="detail-main wiki-section" id="about">
            <h2 className="wiki-heading">About</h2>
            <p className="body-copy">{item.description}</p>
            <div className="event-format-panel">
              <TournamentLogo item={item} />
              <div>
                <small>TOURNAMENT</small>
                <b>{item.name}</b>
                <p>
                  {item.game} · {item.organizer} · {item.location}
                </p>
              </div>
            </div>
          </Card>
          <Card className="detail-main wiki-section" id="format">
            <h2 className="wiki-heading">Format</h2>
            <div className="detail-facts">
              <div>
                <small>FORMAT</small>
                <b>{item.format}</b>
              </div>
              <div>
                <small>GAME MODE</small>
                <b>{item.competitionMode ?? `${item.game} squads`}</b>
              </div>
              <div>
                <small>EVENT TYPE</small>
                <b>{item.eventType ?? "—"}</b>
              </div>
            </div>
            <p className="body-copy">
              {item.id === championshipId
                ? championshipFormat
                : item.formatDetail}{" "}
            </p>
            {tournamentScoringRules[item.id] && (
              <details className="format-scoring-card">
                <summary>
                  <h3 className="wiki-subheading">Scoring rules</h3>
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
                <div className="format-scoring-list">
                  {tournamentScoringRules[item.id]?.placementPointsByRank &&
                    groupPlacementPoints(
                      tournamentScoringRules[item.id].placementPointsByRank,
                    ).map((group) => (
                      <div className="format-scoring-row" key={group.label}>
                        <span>Placement {group.label}</span>
                        <span>{group.points} pts</span>
                      </div>
                    ))}
                  {tournamentScoringRules[item.id]
                    ?.eliminationPointsPerFinish !== undefined && (
                    <div className="format-scoring-row">
                      <span>Elimination per finish</span>
                      <span>
                        {
                          tournamentScoringRules[item.id]
                            .eliminationPointsPerFinish
                        }{" "}
                        pts
                      </span>
                    </div>
                  )}
                  <div className="format-scoring-row">
                    <span>Tie-breakers</span>
                    <span>
                      {tournamentScoringRules[item.id]?.tieBreakers?.map(
                        (tb, i) => (
                          <span key={tb}>
                            {i + 1}. {formatTiebreaker(tb)}
                            {i <
                            (tournamentScoringRules[item.id]?.tieBreakers
                              ?.length ?? 0) -
                              1
                              ? " · "
                              : ""}
                          </span>
                        ),
                      )}
                    </span>
                  </div>
                  {tournamentScoringRules[item.id]?.notes && (
                    <div className="format-scoring-row">
                      <span>Notes</span>
                      <span>{tournamentScoringRules[item.id].notes}</span>
                    </div>
                  )}
                </div>
              </details>
            )}
            <div className="format-extra">
              <span>
                <small>ORGANIZER</small>
                <b>{item.organizer}</b>
              </span>
              <span>
                <small>LIVE COVERAGE</small>
                <b>
                  {item.id === championshipId ? (
                    <a href="https://kick.com/skyesports">KICK /skyesports</a>
                  ) : (
                    item.broadcast
                  )}
                </b>
              </span>
            </div>
            <TournamentProgression
              tournamentId={item.id}
              configured={
                snapshot?.id === id && !standingsError
                  ? (snapshot.progression ?? [])
                  : []
              }
              feedAvailable={
                snapshot?.id === id &&
                snapshot.stageFeedAvailable &&
                !standingsError
              }
            />
          </Card>
          <Card className="detail-main wiki-section" id="schedule">
            <h2 className="wiki-heading">Tournament schedule</h2>
            {item.id === championshipId && (
              <p className="body-copy">
                Announced rotation (M1 to M6) &middot; {rotation}
              </p>
            )}
            {schedule.length > 0 ? (
              <div className="event-timeline">
                {schedule.map(([stage, date, detail], index) => (
                  <article
                    className="event-timeline-row"
                    key={`${stage}-${index}`}
                  >
                    <span className="event-timeline-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="event-timeline-content">
                      <div>
                        <b>{stage}</b>
                        <small>{date}</small>
                      </div>
                      <p>{detail}</p>
                      {resultIndexForStage(stage) >= 0 && (
                        <a
                          className="stage-results-link"
                          href={`#stage-results-stage-${resultIndexForStage(stage)}`}
                        >
                          View stage results
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="wiki-empty">
                A stage-by-stage schedule has not been published for this
                edition.
              </p>
            )}
          </Card>
          <Card className="detail-main wiki-section" id="prize-pool">
            <h2 className="wiki-heading">Prize pool</h2>
            <div className="prize-pool-total">
              <span className="prize-icon">
                <Trophy size={21} />
              </span>
              <span>
                <small>TOTAL PRIZE POOL</small>
                <b>{item.prize}</b>
              </span>
            </div>
            {prizeRows.length > 0 && (
              <details className="prize-distribution-card">
                <summary>
                  <h3 className="wiki-subheading">Prize distribution</h3>
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
                <div className="distribution-table">
                  <div className="distribution-row distribution-head">
                    <span>PLACE / AWARD</span>
                    <span>AMOUNT</span>
                  </div>
                  {prizeRows.map((row) => (
                    <div className="distribution-row" key={row.place}>
                      <span>
                        <b>{row.place}</b>
                      </span>
                      <span>{row.amount}</span>
                    </div>
                  ))}
                </div>
                <p className="fine-print">
                  Amounts are included only for listed placements and awards.
                </p>
              </details>
            )}
          </Card>
          <Card className="detail-main wiki-section" id="participants">
            <h2 className="wiki-heading">Participants</h2>
            {gauntletFinished && (
              <div className="body-copy">
                <p>
                  <b>Verified Gauntlet advancement (24/24 matches)</b>
                </p>
                <p>
                  The Conquest:{" "}
                  {gauntletRows
                    .slice(0, 12)
                    .map((row) => row.name)
                    .join(", ")}
                  .
                </p>
                <p>
                  The Vanguard:{" "}
                  {gauntletRows
                    .slice(12)
                    .map((row) => row.name)
                    .join(", ")}
                  .
                </p>
              </div>
            )}
            {item.id === championshipId && participants.length > 0 && (
              <p className="fine-print">
                Originally announced invitations and rosters; the field may
                change. Verified results supersede the original invite list.
              </p>
            )}
            {participants.length ? (
              <TournamentParticipantList
                tournamentId={item.id}
                entries={participants}
              />
            ) : item.confirmedTeams && item.teams ? (
              <div className="qualification-progress">
                <div>
                  <b>
                    {item.confirmedTeams} of {item.teams} team slots filled
                  </b>
                  <span>
                    Team names have not been confirmed in the available
                    listings.
                  </span>
                </div>
                <div className="progress-track">
                  <i
                    style={{
                      width: `${Math.round((item.confirmedTeams / item.teams!) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className="wiki-empty">
                Participant names are not published yet.
              </p>
            )}
          </Card>
          <Card className="detail-main wiki-section" id="results">
            <h2 className="wiki-heading">Results</h2>
            {standings.length === 0 && stageResults.length === 0 && (
              <p className="wiki-empty">
                Verified final standings have not been published for this
                tournament.
              </p>
            )}
            <div className="story-export-button-row">
              <button
                className="button button-secondary story-export-btn"
                disabled={exportUnavailable}
                onClick={() => {
                  setStoryExportOpen(true);
                }}
              >
                <Share size={16} /> Export Story
              </button>
              <Link
                to={`/tournaments/${item.id}/analytics`}
                className="button button-secondary story-export-btn"
              >
                <BarChart2 size={16} /> Analytics
              </Link>
            </div>
            {exportUnavailable && (
              <p className="standings-freshness" role="status">
                No published standings to export for {selectedStage.title}.
              </p>
            )}
            {selectedView?.rows.length &&
            selectedLiveStage?.scoredMatches !== undefined ? (
              <p className="standings-freshness" role="status">
                {selectedStage.title} · {selectedLiveStage.scoredMatches}{" "}
                {selectedLiveStage.scoredMatches === 1
                  ? "scored match"
                  : "scored matches"}
                {selectedLiveStage.latestPublishedAt &&
                  " · Last score published " +
                    new Intl.DateTimeFormat("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Kolkata",
                    }).format(new Date(selectedLiveStage.latestPublishedAt)) +
                    " IST"}
              </p>
            ) : selectedView?.rows.length && completedPerTeam !== undefined ? (
              <p className="standings-freshness" role="status">
                {selectedStage.title} · {completedPerTeam}{" "}
                {completedPerTeam === 1 ? "match" : "matches"} per team
              </p>
            ) : null}
            {standings.length > 0 && (
              <p className="standings-freshness" role="status">
                {standingsError
                  ? "Score update unavailable · showing last available standings"
                  : liveStandingsAreCurrent &&
                      snapshot?.id === id &&
                      snapshot.calculatedAt
                    ? "Standings calculated " +
                      new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      }).format(new Date(snapshot.calculatedAt)) +
                      " IST"
                    : liveStandingsAreCurrent
                      ? "Published standings · calculation time unavailable"
                      : "Reference standings"}
                {liveStandingsAreCurrent && " · CORE published results"}
              </p>
            )}
            {showOverall && (
              <ResultSubsection
                title={overallLabel}
                id="result-finals"
                rows={standings}
                note=""
              />
            )}
            {stageResults.length > 0 && (
              <TournamentStageResults
                key={item.id}
                tournamentId={item.id}
                stageFeedAvailable={
                  snapshot?.id === id && snapshot.stageFeedAvailable
                }
                standingsLoading={snapshot?.id !== id && !standingsError}
                stages={stageResults}
                stageIndex={stageIndex}
                viewIndex={viewIndex}
                onSelect={selectStage}
              />
            )}
          </Card>
          <Card className="detail-main wiki-section" id="awards">
            <div className="award-section-heading">
              <span className="award-section-kicker">TOURNAMENT HONORS</span>
              <span className="award-count">
                {awards.length ? `${awards.length} AWARDS` : "AWARDS"}
              </span>
            </div>
            {awards.length > 0 ? (
              <div className="tournament-award-list">
                {awards.map((award) => (
                  <div
                    className="tournament-award-row"
                    key={`${award.award}-${award.player ?? ""}-${award.team ?? ""}`}
                  >
                    <span className="award-medal">
                      {award.player ? (
                        <PlayerAvatar name={award.player} size="small" />
                      ) : String(award.award).toLowerCase().includes("mvp") ? (
                        "MVP"
                      ) : (
                        "CORE"
                      )}
                    </span>
                    <span className="award-content">
                      <b>{award.award}</b>
                      {(award.player || award.team) && (
                        <small>
                          {[
                            award.player,
                            award.team
                              ? displayTournamentTeamName(award.team)
                              : undefined,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </small>
                      )}
                    </span>
                    {award.prize && (
                      <b className="award-prize">{award.prize}</b>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="wiki-empty">
                Individual tournament awards have not been confirmed.
              </p>
            )}
          </Card>
          <Card className="detail-main wiki-section" id="tournament-news">
            <h2 className="wiki-heading">Tournament news</h2>
            {newsReferences.length > 0 ? (
              <div className="tournament-news-list">
                {newsReferences.map((reference) => (
                  <div className="tournament-news-row" key={reference.url}>
                    <span>
                      <b>{reference.title}</b>
                      {reference.summary && <small>{reference.summary}</small>}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="wiki-empty">
                No tournament news has been added for this edition.
              </p>
            )}
          </Card>
          {relatedArticles.length > 0 && (
            <Card className="detail-main">
              <SectionHeading title="Related story" />
              {relatedArticles.map((article) => (
                <ArticleRow key={article.id} article={article} featured />
              ))}
            </Card>
          )}
        </div>
        <Card className="detail-side event-info-card">
          <span className="card-overline">ON THIS PAGE</span>
          <nav className="event-toc">
            <a href="#about">About</a>
            <a href="#format">Format</a>
            <a href="#schedule">Tournament schedule</a>
            <a href="#prize-pool">Prize pool</a>
            <a href="#participants">Participants</a>
            <a href="#results">Results</a>
            <a href="#awards">Awards</a>
            <a href="#tournament-news">Tournament news</a>
            {standings.length > 0 && (
              <a
                href={
                  showOverall
                    ? "#result-finals"
                    : "#stage-results-stage-" + sameStageIndex
                }
              >
                {overallLabel}
              </a>
            )}
          </nav>
          <span className="card-overline event-info-label">
            EVENT INFORMATION
          </span>
          <div className="detail-side-line">
            <CalendarDays size={17} />
            <span>
              <small>Dates</small>
              <b>{item.date}</b>
            </span>
          </div>
          <div className="detail-side-line">
            <Compass size={17} />
            <span>
              <small>Location</small>
              <b>{item.location}</b>
            </span>
          </div>
          <div className="detail-side-line">
            <Trophy size={17} />
            <span>
              <small>Prize pool</small>
              <b>{item.prize}</b>
            </span>
          </div>
          <div className="detail-side-line">
            <Users size={17} />
            <span>
              <small>Field size</small>
              <b>{teamCount != null ? `${teamCount} teams` : unknownCount}</b>
            </span>
          </div>
          <div className="detail-side-line">
            <Gamepad2 size={17} />
            <span>
              <small>Game</small>
              <b>{item.game}</b>
            </span>
          </div>
          <div className="event-side-note">
            <b>Stay in the loop</b>
            <p>Save this event to keep it in your CORE favorites.</p>
            <button
              className={`button ${favorites.includes(item.id) ? "button-primary" : "button-secondary"} full-button`}
              onClick={() => toggleFavorite(item.id)}
            >
              <Heart
                size={15}
                fill={favorites.includes(item.id) ? "currentColor" : "none"}
              />
              {favorites.includes(item.id)
                ? "Saved to favorites"
                : "Save event"}
            </button>
          </div>
        </Card>
      </div>
      {storyExportOpen && (
        <Suspense fallback={<span role="status">Loading export...</span>}>
          <StoryExportModal
            key={`${item.id}-${storyExportOpen}-${exportStages.length}`}
            isOpen={storyExportOpen}
            onClose={() => setStoryExportOpen(false)}
            tournamentId={item.id}
            tournamentName={item.name}
            stages={
              exportStages.length > 0
                ? exportStages
                : standings.length > 0
                  ? [{ label: "Overall standings", standings }]
                  : []
            }
            logoUrl={getTournamentLogoUrl(item)}
            initialStageIndex={
              selectedExportIndex >= 0 ? selectedExportIndex : 0
            }
          />
        </Suspense>
      )}
    </div>
  );
}

function TeamsPage() {
  const [search, setSearch] = useState("");
  const { data: teamList, loading, error } = useApiResource(fetchTeams, teams);
  const shown = teamList.filter((team) =>
    `${team.name} ${team.game} ${team.region}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="THE PEOPLE BEHIND THE PLAYS"
        title="Teams"
        description="Explore leading BGMI organizations, current standings and season highlights."
      />
      <DataNotice />
      <DataSyncNotice loading={loading} error={error} />
      <div className="toolbar">
        <label className="inline-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(sanitizeInput(event.target.value))}
            placeholder="Find a team"
          />
        </label>
        <span className="result-count" role="status" aria-atomic="true">
          Showing {shown.length} of {teamList.length} teams
        </span>
        <Link to="/teams/compare" className="button button-secondary">
          <Users size={14} /> Compare Teams
        </Link>
      </div>
      {shown.length ? (
        <div className="team-grid">
          {shown.map((team) => (
            <TeamCard key={team.id} team={team} rank={team.rank} />
          ))}
        </div>
      ) : (
        <Card className="empty-state">
          <b>No matching team</b>
          <p>Try searching by team name.</p>
        </Card>
      )}
    </div>
  );
}

function TeamCard({ team, rank }: { team: Team; rank?: number }) {
  return (
    <Card className="team-card">
      <div className="team-card-head">
        <TeamLogo team={team} size="large" />
        <span className="team-card-rank">
          {team.kieRanked
            ? `#${String(rank ?? team.rank).padStart(2, "0")}`
            : "—"}{" "}
          <small>{team.kieRanked ? "KIE" : "NO KIE RANK"}</small>
        </span>
      </div>
      <Link to={`/teams/${team.id}`} className="team-card-title">
        {team.name}
        <ArrowUpRight size={15} />
      </Link>
      <p>
        {team.game} <i /> {teamLocationLabel(team)}
      </p>
      <div className="team-card-footer">
        <span>
          <Trophy size={14} />
          {team.kieRanked
            ? `${team.points.toLocaleString()} KIE pts`
            : "Not on KIE leaderboard"}
        </span>
        {team.kieRanked && (
          <span className="roster-status">{team.trend} ranking trend</span>
        )}
      </div>
    </Card>
  );
}

function normalizedName(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/^(team|iqoo)/, "")
    .replace(/(esports|esport|gaming)$/, "");
}
function eventTimestamp(event: Tournament) {
  const start = event.date.match(
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})/,
  );
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const year = Number(
    event.archiveYear ?? event.date.match(/20\d{2}/)?.[0] ?? 0,
  );
  return Date.UTC(
    year,
    start ? months.indexOf(start[1]) : 0,
    start ? Number(start[2]) : 1,
  );
}
function teamRecords(team: Team) {
  const target = normalizedName(team.name);
  return tournaments
    .flatMap((event) => {
      const participant = (tournamentParticipants[event.id] ?? []).find(
        (entry) => normalizedName(entry.name) === target,
      );
      const result = (tournamentStandings[event.id] ?? []).find(
        (entry) => normalizedName(entry.name) === target,
      );
      return participant || result
        ? [{ event, rank: result?.rank, points: result?.points }]
        : [];
    })
    .sort((a, b) =>
      (
        b.event.archiveYear ??
        b.event.date.match(/20\d{2}/)?.[0] ??
        ""
      ).localeCompare(
        a.event.archiveYear ?? a.event.date.match(/20\d{2}/)?.[0] ?? "",
      ),
    );
}
function teamRosters(team: Team) {
  const target = normalizedName(team.name);
  return Object.entries(tournamentRosters)
    .flatMap(([eventId, rosterMap]) => {
      const event = tournaments.find((entry) => entry.id === eventId);
      return event
        ? Object.entries(rosterMap)
            .filter(([name]) => normalizedName(name) === target)
            .map(([, roster]) => ({ event, roster }))
        : [];
    })
    .sort((a, b) => eventTimestamp(b.event) - eventTimestamp(a.event));
}
let rosterNames: Set<string> | undefined;
function hasRecordedLineup(name: string) {
  if (!rosterNames) {
    rosterNames = new Set(
      Object.values(tournamentRosters).flatMap((event) =>
        Object.values(event).flatMap((roster) =>
          [...roster.players, ...(roster.substitutes ?? [])].map((entry) =>
            entry.trim().toLowerCase(),
          ),
        ),
      ),
    );
  }
  return rosterNames.has(name.trim().toLowerCase());
}
function TeamMatchHistory({
  team,
  showStats,
}: {
  team: Team;
  showStats: boolean;
}) {
  const records = useMemo(() => {
    const name = team.name.trim().toLowerCase();
    const alias = normalizedName(team.name);
    const unique =
      alias &&
      teams.filter((row) => normalizedName(row.name) === alias).length === 1;
    const seen = new Set<string>();
    return Object.entries(tournamentMatches)
      .flatMap(([eventId, matches]) => {
        const event = tournaments.find((item) => item.id === eventId);
        if (!event) return [];
        return matches.flatMap((match) => {
          if (!match.id || seen.has(match.id)) return [];
          const rows = match.teamResults.length
            ? match.teamResults
            : (tournamentMatchResults[match.id] ?? []);
          const exact = rows.find(
            (row) => row.teamName.trim().toLowerCase() === name,
          );
          const aliases = unique
            ? rows.filter((row) => normalizedName(row.teamName) === alias)
            : [];
          const result =
            exact ?? (aliases.length === 1 ? aliases[0] : undefined);
          if (!result) return [];
          seen.add(match.id);
          return [{ event, match, result }];
        });
      })
      .sort(
        (a, b) =>
          (Date.parse(b.match.date) || eventTimestamp(b.event)) -
            (Date.parse(a.match.date) || eventTimestamp(a.event)) ||
          b.match.matchNumber - a.match.matchNumber,
      );
  }, [team.name]);
  const wins = records.filter(({ result }) => result.wwcd).length;
  const points = records.reduce((sum, row) => sum + row.result.totalPoints, 0);
  return (
    <div className="team-tab-content">
      <SectionHeading
        title={showStats ? "Match statistics" : "Recent matches"}
      />
      <Card className="profile-results">
        <p className="profile-note">
          {records.length
            ? "Based on recorded matches only. Coverage may be partial."
            : "No match results recorded for this team."}
        </p>
        {records.length > 0 &&
          (showStats ? (
            <div className="team-stat-grid">
              <div className="team-stat-card">
                <small>MATCHES</small>
                <b>{records.length}</b>
              </div>
              <div className="team-stat-card">
                <small>WWCD</small>
                <b>{wins}</b>
              </div>
              <div className="team-stat-card">
                <small>WIN RATE</small>
                <b>{((wins / records.length) * 100).toFixed(1)}%</b>
              </div>
              <div className="team-stat-card">
                <small>PTS / MATCH</small>
                <b>{(points / records.length).toFixed(1)}</b>
              </div>
            </div>
          ) : (
            <div className="team-events-list">
              {records.slice(0, 20).map(({ event, match, result }) => (
                <Link
                  key={match.id}
                  className="team-event-row"
                  to={"/matches/" + encodeURIComponent(match.id)}
                >
                  <div className="team-event-info">
                    <b>{event.name}</b>
                    <small>
                      {match.stage} / Match {match.matchNumber} / {match.map}
                    </small>
                  </div>
                  <div className="team-event-placement">
                    #{result.placement} / {result.totalPoints} pts
                  </div>
                </Link>
              ))}
            </div>
          ))}
      </Card>
    </div>
  );
}

function TeamDetail() {
  const { profiles, loaded } = usePlayerProfiles();
  const identities = useMemo(() => indexPlayers(profiles), [profiles]);
  const { id = "" } = useParams();
  const [activeTab, setActiveTab] = useState<string>("overview");
  const team = findTeamByRoute(id);
  if (!team)
    return (
      <EmptyPage
        title="Team not found"
        description="We couldn't find this team profile."
      />
    );
  const results = teamRecords(team);
  const rosters = teamRosters(team);
  const activeRoster = rosters[0];
  // Prefer a source ID. Only use a unique exact team name to bridge older catalogues.
  const exactTeams = currentTeams.filter(
    (entry) =>
      entry.name.trim().toLowerCase() === team.name.trim().toLowerCase(),
  );
  const currentTeam =
    currentTeams.find((entry) => entry.id === team.id) ??
    (exactTeams.length === 1 ? exactTeams[0] : undefined);
  const connectedPlayers = currentPlayers.filter(
    (player) => player.teamId === (currentTeam?.id ?? team.id),
  );
  const activeRosterPlayers = connectedPlayers.length
    ? connectedPlayers.map((player) => ({
        name: player.ign,
        sourceId: "current-" + player.id,
      }))
    : (activeRoster?.roster.players ?? []).map((name) => ({
        name,
        sourceId: "",
      }));
  const ranked = results.filter(
    ({ event, rank }) =>
      event.status === "Completed" && rank != null && rank > 0,
  );
  const titles = ranked.filter(({ rank }) => rank === 1).length;
  const topFive = ranked.filter(({ rank }) => rank != null && rank <= 5).length;
  const rate = (count: number) =>
    ranked.length ? Math.round((count / ranked.length) * 100) + "%" : "N/A";
  const scored = ranked
    .flatMap((row) =>
      row.points == null ? [] : [{ ...row, points: row.points }],
    )
    .sort((a, b) => eventTimestamp(b.event) - eventTimestamp(a.event));
  const average = (entries: typeof scored) =>
    entries.length
      ? Math.round(
          entries.reduce((sum, row) => sum + row.points, 0) / entries.length,
        )
      : "N/A";
  const last20 = scored.slice(0, 20);
  const recentForm = last20.slice(0, 10).reverse();
  const formScale = Math.max(1, ...recentForm.map((row) => row.points));
  const { totalEarnings: teamEarnings, earningsByEvent } =
    calculateTeamEarnings(team.name);

  const socialLinks: Array<{ label: string; url: string; icon: any }> = [
    {
      label: "X",
      url: `https://x.com/search?q=${encodeURIComponent(team.name)}`,
      icon: X,
    },
    {
      label: "Instagram",
      url: `https://instagram.com/search?q=${encodeURIComponent(team.name)}`,
      icon: Instagram,
    },
    {
      label: "YouTube",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        team.name,
      )}`,
      icon: Youtube,
    },
  ];

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "roster", label: "Roster" },
    { id: "matches", label: "Matches" },
    { id: "stats", label: "Stats" },
    { id: "honours", label: "Honours & Winnings" },
  ];

  return (
    <div className="page-content team-detail-page">
      <Link to="/teams" className="back-link">
        <ChevronLeft size={14} />
        All teams
      </Link>
      <div className="team-hero">
        <div className="team-hero-logo">
          <TeamLogo team={team} size="large" />
        </div>
        <div className="team-hero-info">
          <div className="team-hero-badge-row">
            <span className="team-status-badge">ACTIVE</span>
            <span className="team-rank-badge">#{team.rank} KRAFTON</span>
            {teamEarnings > 0 && (
              <span className="team-earnings-badge">
                {getTeamEarningsDisplay(teamEarnings)}
              </span>
            )}
          </div>
          <h1 className="team-hero-name">{team.name}</h1>
          <p className="team-hero-region">
            {teamLocationLabel(team)} · {team.game}
          </p>
          <div className="team-social-links">
            {socialLinks.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="team-social-link"
                aria-label={s.label}
              >
                <s.icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="team-tabs" data-horizontal-scroll="true">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`team-tab ${activeTab === tab.id ? "is-active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {activeTab === "overview" && (
        <div className="team-overview">
          <div className="team-stat-grid">
            <div className="team-stat-card">
              <small>TOURNAMENTS</small>
              <b>{ranked.length}</b>
              <span>completed with a rank</span>
            </div>
            <div className="team-stat-card">
              <small>TITLE RATE</small>
              <b>{rate(titles)}</b>
              <span>
                {titles} titles in {ranked.length} events
              </span>
            </div>
            <div className="team-stat-card">
              <small>TOP-5 RATE</small>
              <b>{rate(topFive)}</b>
              <span>{topFive} top-five finishes</span>
            </div>
            <div className="team-stat-card">
              <small>AVG TOTAL PTS</small>
              <b>{average(scored)}</b>
              <span>across {scored.length} scored events</span>
            </div>
            <div className="team-stat-card">
              <small>RECENT AVG PTS</small>
              <b>{average(last20)}</b>
              <span>last {last20.length} scored events</span>
            </div>
            <div className="team-stat-card">
              <small>{team.kieRanked ? "KIE RANKING" : "KIE STATUS"}</small>
              <b>{team.kieRanked ? `#${team.rank}` : "Not ranked"}</b>
              <span>
                {team.kieRanked
                  ? `${team.points.toLocaleString()} pts`
                  : "KIE standings cover Indian teams"}
              </span>
            </div>
          </div>
          {teamEarnings > 0 && (
            <div className="team-earnings-card">
              <h2 className="team-section-title">Career earnings</h2>
              <div className="team-earnings-display">
                <b className="team-earnings-amount">
                  {getTeamEarningsDisplay(teamEarnings)}
                </b>
                <span className="team-earnings-label">
                  Total prize money across recorded events
                </span>
              </div>
              <div className="team-earnings-by-event">
                {earningsByEvent.slice(0, 5).map((earning, index) => (
                  <div key={index} className="team-earning-row">
                    <span className="team-earning-event">
                      {earning.tournamentName}
                    </span>
                    <span className="team-earning-place">{earning.place}</span>
                    <span className="team-earning-value">
                      {earning.amountFormatted}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="team-form-card">
            <h2 className="team-section-title">Recent form</h2>
            <p className="team-form-note">
              {recentForm.length
                ? "Points from the last " +
                  recentForm.length +
                  " scored tournaments, oldest to newest."
                : "No completed tournament scores recorded."}
            </p>
            <div className="team-form-chart" data-horizontal-scroll="true">
              {recentForm.map(({ event, rank, points }) => {
                const pct = Math.max(
                  10,
                  Math.min(100, (points / formScale) * 100),
                );
                return (
                  <div
                    key={event.id}
                    className="team-form-bar"
                    style={{ height: `${pct}%` }}
                  >
                    <span className="team-form-label">
                      {rank ? `#${rank}` : "•"}
                    </span>
                    <span className="team-form-points">
                      {points !== undefined ? `${points} pts` : "—"}
                    </span>
                    <span className="team-form-event">
                      {event.archiveYear ?? event.date.match(/\d{4}/)?.[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="team-trophy-card">
            <h2 className="team-section-title">Trophy summary</h2>
            <div className="team-trophy-grid">
              <div className="team-trophy-stat">
                <Trophy size={16} />
                <div>
                  <small>CHAMPIONSHIPS</small>
                  <b>{titles}</b>
                </div>
              </div>
              <div className="team-trophy-stat">
                <Shield size={16} />
                <div>
                  <small>RUNNER-UP FINISHES</small>
                  <b>{results.filter(({ rank }) => rank === 2).length}</b>
                </div>
              </div>
              <div className="team-trophy-stat">
                <Medal size={16} />
                <div>
                  <small>THIRD-PLACE FINISHES</small>
                  <b>{results.filter(({ rank }) => rank === 3).length}</b>
                </div>
              </div>
            </div>
          </div>
          <div className="team-events-card">
            <h2 className="team-section-title">Recent events</h2>
            <div className="team-events-list">
              {results.slice(0, 8).map(({ event, rank, points }) => (
                <Link
                  key={event.id}
                  className="team-event-row"
                  to={`/tournaments/${event.id}`}
                >
                  <div className="team-event-info">
                    <b>{event.name}</b>
                    <small>
                      {event.archiveYear ?? event.date.match(/\d{4}/)?.[0]}
                    </small>
                  </div>
                  <div className="team-event-placement">
                    {rank ? `#${rank}` : "Participant"}
                    {points !== undefined ? ` · ${points} pts` : ""}
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="team-details-card">
            <h2 className="team-section-title">Team details</h2>
            <div className="team-details-list">
              <div className="team-detail-row">
                <small>Region</small>
                <span>{team.region}</span>
              </div>
              <div className="team-detail-row">
                <small>Game</small>
                <span>{team.game}</span>
              </div>
              <div className="team-detail-row">
                <small>Status</small>
                <span>ACTIVE</span>
              </div>
              <div className="team-detail-row">
                <small>Roster</small>
                <span>{activeRosterPlayers.length} players</span>
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === "roster" && (
        <div className="team-tab-content">
          <SectionHeading title="Active roster" />
          {activeRosterPlayers.length ? (
            <Card className="profile-roster">
              <div className="profile-roster-head">
                <span>
                  <small>ACTIVE LINEUP</small>
                  <b>{team.name}</b>
                </span>
              </div>
              <div className="profile-player-grid">
                {activeRosterPlayers.map(({ name, sourceId }) => {
                  const exact = sourceId
                    ? identities.route(sourceId)
                    : undefined;
                  const target =
                    exact?.id === sourceId
                      ? encodeURIComponent(sourceId)
                      : loaded
                        ? identities.link(name)
                        : null;
                  if (!target)
                    return (
                      <span
                        className="profile-player-card"
                        key={sourceId || name}
                      >
                        {name}
                      </span>
                    );
                  return (
                    <Link
                      className="profile-player-card"
                      to={`/players/${target}`}
                      key={sourceId || name}
                    >
                      <PlayerAvatar name={name} size="medium" />
                      <span>
                        <b>{name}</b>
                        <small>
                          {name.trim().toLowerCase() ===
                          activeRoster?.roster.captain?.trim().toLowerCase()
                            ? "Captain · "
                            : ""}
                          Player profile
                        </small>
                      </span>
                      <ArrowUpRight size={14} />
                    </Link>
                  );
                })}
              </div>
            </Card>
          ) : (
            <Card className="profile-results">
              <p className="profile-note">
                An active lineup is not recorded for this team yet.
              </p>
            </Card>
          )}
        </div>
      )}
      {(activeTab === "matches" || activeTab === "stats") && (
        <TeamMatchHistory team={team} showStats={activeTab === "stats"} />
      )}
      {activeTab === "honours" && (
        <div className="team-tab-content">
          <SectionHeading title="Honours & Winnings" />
          <Card>
            <div className="team-trophy-card">
              <h2 className="team-section-title">Trophy summary</h2>
              <div className="team-trophy-grid">
                <div className="team-trophy-stat">
                  <Trophy size={16} />
                  <div>
                    <small>CHAMPIONSHIPS</small>
                    <b>{titles}</b>
                  </div>
                </div>
                <div className="team-trophy-stat">
                  <Shield size={16} />
                  <div>
                    <small>RUNNER-UP FINISHES</small>
                    <b>{results.filter(({ rank }) => rank === 2).length}</b>
                  </div>
                </div>
                <div className="team-trophy-stat">
                  <Medal size={16} />
                  <div>
                    <small>THIRD-PLACE FINISHES</small>
                    <b>{results.filter(({ rank }) => rank === 3).length}</b>
                  </div>
                </div>
              </div>
              <Link to={`/teams/compare`} className="team-trophy-link">
                Open trophy cabinet <ArrowUpRight size={12} />
              </Link>
            </div>
            {teamEarnings > 0 && (
              <div className="team-earnings-card">
                <h2 className="team-section-title">Career earnings</h2>
                <div className="team-earnings-display">
                  <b className="team-earnings-amount">
                    {getTeamEarningsDisplay(teamEarnings)}
                  </b>
                  <span className="team-earnings-label">
                    Total prize money across recorded events
                  </span>
                </div>
                <div className="team-earnings-by-event">
                  {earningsByEvent.slice(0, 5).map((earning, index) => (
                    <div key={index} className="team-earning-row">
                      <span className="team-earning-event">
                        {earning.tournamentName}
                      </span>
                      <span className="team-earning-place">
                        {earning.place}
                      </span>
                      <span className="team-earning-value">
                        {earning.amountFormatted}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="team-events-card">
              <h2 className="team-section-title">Recent events</h2>
              <div className="team-events-list">
                {results.slice(0, 8).map(({ event, rank, points }) => (
                  <Link
                    key={event.id}
                    className="team-event-row"
                    to={`/tournaments/${event.id}`}
                  >
                    <div className="team-event-info">
                      <b>{event.name}</b>
                      <small>
                        {event.archiveYear ?? event.date.match(/\d{4}/)?.[0]}
                      </small>
                    </div>
                    <div className="team-event-placement">
                      {rank ? `#${rank}` : "Participant"}
                      {points !== undefined ? ` · ${points} pts` : ""}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function MatchDetail() {
  const { id = "" } = useParams();
  const matchEntry = Object.entries(tournamentMatches).find(([, matches]) =>
    matches.some((m) => m.id === id),
  );
  const tournamentId = matchEntry?.[0];
  const match = matchEntry?.[1].find((m) => m.id === id);
  const results = match
    ? match.teamResults.length > 0
      ? [...match.teamResults].sort((a, b) => a.placement - b.placement)
      : [...(tournamentMatchResults[id] ?? [])].sort(
          (a, b) => a.placement - b.placement,
        )
    : [];
  if (!match)
    return (
      <EmptyPage
        title="Match not found"
        description="This match may not have detailed results available yet."
      />
    );
  const tournament = tournaments.find((t) => t.id === tournamentId);
  return (
    <div className="page-content match-page">
      <Link
        to={tournament ? `/tournaments/${tournament.id}` : "/tournaments"}
        className="back-link"
      >
        <ChevronLeft size={16} />
        {tournament ? `Back to ${tournament.name}` : "All tournaments"}
      </Link>
      <PageHeader
        eyebrow={`MATCH ${match.matchNumber} · ${match.stage}`}
        title={match.map}
        description={`Scheduled: ${match.date}${match.group ? ` · Group ${match.group}` : ""}`}
      />
      <Card className="match-results">
        <div className="match-meta">
          <span className="match-map">
            <MapPin size={14} /> {match.map}
          </span>
          <span className="match-date">
            <CalendarDays size={14} /> {match.date}
          </span>
        </div>
        <div className="match-table-wrap" data-horizontal-scroll="true">
          <table aria-label="Match results">
            <thead>
              <tr>
                <th scope="col" className="rank-col">
                  #
                </th>
                <th scope="col" className="team-col">
                  TEAM
                </th>
                <th scope="col" className="num-col">
                  WWCD
                </th>
                <th scope="col" className="num-col">
                  ELIMS
                </th>
                <th scope="col" className="num-col">
                  PLACE
                </th>
                <th scope="col" className="total-col">
                  PTS
                </th>
              </tr>
            </thead>
            <tbody>
              {results?.map((row) => (
                <tr key={`${row.placement}-${row.teamName}`}>
                  <td className="rank-cell">{row.placement}</td>
                  <td className="team-cell">
                    {findKnownTeam(row.teamName) ? (
                      <Link to={`/teams/${findKnownTeam(row.teamName)!.id}`}>
                        <TeamLogoBadge
                          name={row.teamName}
                          logoUrl={findKnownTeam(row.teamName)?.logoUrl}
                          initials={row.teamName
                            .split(/\s+/)
                            .map((p) => p[0])
                            .join("")
                            .slice(0, 2)}
                          size="small"
                        />
                        <b>{row.teamName}</b>
                      </Link>
                    ) : (
                      <span>
                        <TeamLogoBadge
                          name={row.teamName}
                          logoUrl={undefined}
                          initials={row.teamName
                            .split(/\s+/)
                            .map((p) => p[0])
                            .join("")
                            .slice(0, 2)}
                          size="small"
                        />
                        <b>{row.teamName}</b>
                      </span>
                    )}
                  </td>
                  <td className="num-cell">{row.wwcd ? "✓" : "—"}</td>
                  <td className="num-cell">{row.eliminations}</td>
                  <td className="num-cell">{row.placementPoints}</td>
                  <td className="total-cell">
                    <b>{row.totalPoints}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function RankingsPage() {
  const [rankingsLoaded, setRankingsLoaded] = useState(false);
  const [teamRankingRows, setTeamRankingRows] = useState<
    typeof import("./data/rankings").kieTeamRankings
  >([]);
  const [playerRankingRows, setPlayerRankingRows] = useState<
    typeof import("./data/rankings").kiePlayerRankings
  >([]);
  useEffect(() => {
    let active = true;
    void import("./data/rankings").then((data) => {
      if (!active) return;
      setTeamRankingRows(data.kieTeamRankings);
      setPlayerRankingRows(data.kiePlayerRankings);
      setRankingsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);
  const [board, setBoard] = useState<"teams" | "players">("teams");
  const [limit, setLimit] = useState<10 | 25 | 50>(50);
  const [query, setQuery] = useState("");
  const isTeams = board === "teams";
  const term = query.trim().toLowerCase();
  const { profiles: playerProfiles, loaded: profilesLoaded } =
    usePlayerProfiles();
  const identities = useMemo(
    () => indexPlayers(playerProfiles),
    [playerProfiles],
  );
  const teamRows = teamRankingRows
    .filter((row) => {
      if (term && !row.name.toLowerCase().includes(term)) return false;
      return true;
    })
    .slice(0, limit);
  const playerRows = playerRankingRows
    .filter(
      (row) => !term || `${row.name} ${row.team}`.toLowerCase().includes(term),
    )
    .slice(0, limit);
  const shownCount = isTeams ? teamRows.length : playerRows.length;
  const total = isTeams
    ? kieRankingsSnapshot.teamsTotal
    : kieRankingsSnapshot.playersTotal;
  const updated = isTeams
    ? kieRankingsSnapshot.teamDate
    : kieRankingsSnapshot.playerDate;
  if (!rankingsLoaded) return <PageLoading />;
  return (
    <div className="page-content rankings-page">
      <PageHeader
        eyebrow="KRAFTON INDIA ESPORTS · BGMI"
        title="Rankings"
        description="Official KIE team standings and player rankings, ordered by decay-adjusted points."
      />
      <div className="ranking-summary">
        <Card>
          <span className="summary-icon">
            <Trophy size={18} />
          </span>
          <small>TEAM LEADERBOARD</small>
          <b>{kieRankingsSnapshot.teamsTotal}</b>
          <span>Ranked teams</span>
        </Card>
        <Card>
          <span className="summary-icon">
            <Activity size={18} />
          </span>
          <small>PLAYER LEADERBOARD</small>
          <b>{kieRankingsSnapshot.playersTotal}</b>
          <span>Ranked players</span>
        </Card>
        <Card>
          <span className="summary-icon">
            <CalendarDays size={18} />
          </span>
          <small>SELECTED BOARD UPDATED</small>
          <b>{updated}</b>
          <span>Current points board</span>
        </Card>
      </div>
      <div className="rankings-toolbar">
        <div
          className="filter-tabs rankings-board-tabs"
          aria-label="Choose rankings board"
        >
          <button
            className={isTeams ? "selected" : ""}
            onClick={() => {
              setBoard("teams");
              setQuery("");
            }}
          >
            KIE team leaderboard
          </button>
          <button
            className={!isTeams ? "selected" : ""}
            onClick={() => {
              setBoard("players");
              setQuery("");
            }}
          >
            Player rankings
          </button>
        </div>
        <label className="rankings-search">
          <Search size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={isTeams ? "Search teams" : "Search players or teams"}
            aria-label={isTeams ? "Search teams" : "Search players or teams"}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </label>
      </div>
      <Card className="ranking-table-card">
        <div className="ranking-table-header">
          <div>
            <h2>{isTeams ? "KIE team leaderboard" : "KIE player rankings"}</h2>
            <p>Decay-adjusted standings · updated {updated}</p>
          </div>
          <span className="source-tag">
            {isTeams ? "TEAM POINTS" : "PLAYER POINTS"}
          </span>
        </div>
        <div
          className="ranking-range-tabs"
          aria-label="Number of rankings to show"
        >
          {([10, 25, 50] as const).map((count) => (
            <button
              key={count}
              onClick={() => setLimit(count)}
              className={limit === count ? "active" : ""}
            >
              Top {count}
            </button>
          ))}
        </div>
        {isTeams ? (
          <div className="table-scroll" data-horizontal-scroll>
            <table className="kie-ranking-table kie-team-table">
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>TEAM</th>
                  <th>REGION</th>
                  <th>EVENTS</th>
                  <th>CHANGE</th>
                  <th className="align-right">KIE POINTS</th>
                  <th className="align-right">EARNINGS</th>
                </tr>
              </thead>
              <tbody>
                {teamRows.map((row) => {
                  const team = teams.find(
                    (entry) =>
                      normalizedName(entry.name) === normalizedName(row.name),
                  );
                  const name = (
                    <>
                      <TeamLogoBadge
                        name={row.name}
                        logoUrl={team?.logoUrl}
                        initials={row.name
                          .split(/\s+/)
                          .map((word) => word[0])
                          .join("")
                          .slice(0, 2)}
                        size="small"
                      />
                      <b>{row.name}</b>
                    </>
                  );
                  return (
                    <tr key={row.rank}>
                      <td>
                        <span
                          className={`table-rank${row.rank <= 3 ? " top-rank" : ""}`}
                        >
                          {String(row.rank).padStart(2, "0")}
                        </span>
                      </td>
                      <td>
                        {team ? (
                          <Link className="table-team" to={`/teams/${team.id}`}>
                            {name}
                          </Link>
                        ) : (
                          <span className="table-team">{name}</span>
                        )}
                      </td>
                      <td>
                        <span className="ranking-region-tag">
                          {team ? teamLocationLabel(team) : "—"}
                        </span>
                      </td>
                      <td>{row.events ?? "—"}</td>
                      <td>
                        <span className="ranking-trend">{row.change}</span>
                      </td>
                      <td className="align-right points-cell">
                        {row.points.toLocaleString()}
                      </td>
                      <td className="align-right points-cell">
                        {team?.earnings
                          ? `₹${(team.earnings / 100000).toFixed(1)}L`
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-scroll" data-horizontal-scroll>
            <table className="kie-ranking-table kie-player-table">
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>PLAYER</th>
                  <th>TEAM</th>
                  <th>ELIMS</th>
                  <th>CHANGE</th>
                  <th className="align-right">KIE POINTS</th>
                </tr>
              </thead>
              <tbody>
                {playerRows.map((row) => {
                  const target =
                    profilesLoaded &&
                    (identities.name(row.name) || hasRecordedLineup(row.name))
                      ? identities.link(row.name)
                      : null;
                  const name = (
                    <span className="player-ranking-cell">
                      <PlayerAvatar name={row.name} size="small" />
                      <span className="player-row-copy">
                        <b>{row.name}</b>
                        <small className="ranking-mobile-team">
                          {row.team}
                        </small>
                      </span>
                    </span>
                  );
                  return (
                    <tr key={row.rank}>
                      <td>
                        <span
                          className={`table-rank${row.rank <= 3 ? " top-rank" : ""}`}
                        >
                          {String(row.rank).padStart(2, "0")}
                        </span>
                      </td>
                      <td>
                        {target ? (
                          <Link
                            className="ranking-player-link"
                            to={`/players/${target}`}
                          >
                            {name}
                          </Link>
                        ) : (
                          <span className="ranking-player-link">{name}</span>
                        )}
                      </td>
                      <td>{row.team}</td>
                      <td>{row.eliminations}</td>
                      <td>
                        <span className="ranking-trend">{row.change}</span>
                      </td>
                      <td className="align-right points-cell">
                        {row.points.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="table-footer">
          Showing {shownCount} of {total} ranked {isTeams ? "teams" : "players"}{" "}
          · displayed rows are the available top 50
        </div>
      </Card>
    </div>
  );
}

function NewsPage() {
  const [category, setCategory] = useState("All stories");
  const filters = ["All stories", "BGMI", "Multi-game", "Results"];
  const {
    data: articleList,
    loading,
    error,
  } = useApiResource(fetchArticles, articles);
  const filtered = articleList.filter(
    (article) =>
      category === "All stories" ||
      (category === "BGMI"
        ? article.category.includes("BGMI")
        : category === "Multi-game"
          ? article.category.includes("MULTI-GAME")
          : article.category.includes("RESULTS")),
  );
  const [featured, ...more] = filtered;
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="THE LATEST FROM THE SCENE"
        title="News & stories"
        description="Tournament results, industry updates and stories from across esports."
      />
      <DataNotice />
      <DataSyncNotice loading={loading} error={error} />
      <div className="filter-tabs news-tabs">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setCategory(item)}
            className={category === item ? "selected" : ""}
          >
            {item}
          </button>
        ))}
      </div>
      {featured ? (
        <Card className="featured-story">
          <div className="featured-image">
            <span className="featured-image-icon">
              <Newspaper size={38} />
            </span>
            <span className="image-caption">
              CORE ESPORTS · {featured.category}
            </span>
          </div>
          <div className="featured-content">
            <span className="story-category">{featured.category}</span>
            <Link to={`/news/${featured.id}`}>
              <h2>{featured.title}</h2>
            </Link>
            <p>{featured.summary}</p>
            <span className="story-meta">
              {featured.date} <i /> {featured.readTime}
            </span>
            <div className="featured-actions">
              <Link className="text-link" to={`/news/${featured.id}`}>
                Read full story <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="empty-state">
          <b>No stories in this category</b>
          <p>Choose another filter to browse available stories.</p>
        </Card>
      )}
      <SectionHeading
        title="More stories"
        action={<span className="result-count">{filtered.length} stories</span>}
      />
      <div className="news-grid">
        {more.map((article) => (
          <Card key={article.id} className="news-card-full">
            <div className="news-thumb">
              <Newspaper size={22} />
            </div>
            <span className="story-category">{article.category}</span>
            <Link to={`/news/${article.id}`}>
              <h3>{article.title}</h3>
            </Link>
            <p>{article.summary}</p>
            <span className="story-meta">
              {article.date} <i /> {article.readTime}
            </span>
            <Link className="text-link" to={`/news/${article.id}`}>
              Read story <ArrowRight size={13} />
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ArticleSourceCard({ article }: { article: Article }) {
  let sourceUrl: URL;
  try {
    sourceUrl = new URL(article.sourceUrl);
  } catch {
    return null;
  }
  if (
    !["https:", "http:"].includes(sourceUrl.protocol) ||
    sourceUrl.username ||
    sourceUrl.password
  ) {
    return null;
  }

  const officialRegistration =
    article.id === "core-bgis-2027-registration-guide" &&
    sourceUrl.origin === "https://kraftonindiaesports.com";

  return (
    <Card className="article-source-card">
      <span className="card-overline">SOURCE</span>
      <p>{article.sourceLabel}</p>
      <a
        className="text-link"
        href={sourceUrl.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {officialRegistration
          ? "Official BGIS 2027 registration"
          : "Visit article source"}
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </Card>
  );
}

function ArticleDetail() {
  const { id = "" } = useParams();
  const staticArticle = articles.find((entry) => entry.id === id);
  const [remoteResult, setRemoteResult] = useState<{
    id: string;
    article: Article | null;
  } | null>(null);

  useEffect(() => {
    if (staticArticle || !id) return;
    let cancelled = false;
    fetchArticles()
      .then((result) => {
        if (!cancelled)
          setRemoteResult({
            id,
            article: result.find((entry) => entry.id === id) ?? null,
          });
      })
      .catch(() => {
        if (!cancelled) setRemoteResult({ id, article: null });
      });
    return () => {
      cancelled = true;
    };
  }, [id, staticArticle]);

  // A prior story must never be shown while navigating to another story.
  const article =
    staticArticle ?? (remoteResult?.id === id ? remoteResult.article : null);
  const loadingRemote = Boolean(
    id && !staticArticle && remoteResult?.id !== id,
  );
  if (loadingRemote) {
    return (
      <div className="page-shell">
        <p className="body-copy">Loading story...</p>
      </div>
    );
  }
  if (!article)
    return (
      <EmptyPage
        title="Story not found"
        description="This article isn’t available."
      />
    );
  const sections: Record<string, { heading: string; text: string }[]> = {
    "google-play-arena-launch": [
      {
        heading: "A new multi-game competition",
        text: "Google Play and NODWIN Gaming have introduced Google Play Arena, a multi-phase esports competition built around a range of mobile and casual titles. The programme is designed to give players a clear route from open participation into organized competition.",
      },
      {
        heading: "A team led by MS Dhoni",
        text: "The launch also introduced Mahi Clutchers, a grassroots team associated with MS Dhoni. Its presence gives the competition a recognizable face while keeping the focus on players and community participation.",
      },
      {
        heading: "Games and participation",
        text: "The announced lineup spans BGMI, Free Fire MAX, Real Cricket, Chess and EA SPORTS FC Mobile. Open registration lets players enter the relevant game pathways and compete through the tournament phases.",
      },
      {
        heading: "What to watch next",
        text: "The format connects community entry points with later stages of competition. Players can follow the in-app event calendar for the BGMI schedule and the tournament page for updates as details are announced.",
      },
    ],
    "bgmi-survivor-league": [
      {
        heading: "A month-long creator competition",
        text: "KRAFTON India’s BGMI Survivor League is a 30-day programme running through November 17, 2026. It pairs participating creators with fans in a shared competition built around regular play and in-game objectives.",
      },
      {
        heading: "Fans influence the leaderboard",
        text: "Players join a creator and collect points through daily activity and missions. Those points contribute to the creator standings, giving fans a direct role in how the league develops over the month.",
      },
      {
        heading: "Prize pool and format",
        text: "The announced prize pool is ₹70 lakh. The league emphasizes consistent participation: progress is measured across the full run rather than a single match day.",
      },
      {
        heading: "Why it matters",
        text: "The format brings community participation closer to the competitive scene. It gives casual players a shared objective with creators and makes the leaderboard part of the experience.",
      },
    ],
    "bmic-international": [
      {
        heading: "Three regions on one stage",
        text: "The 2026 BGMI International Cup brought 16 teams from India, South Korea and Japan to Mumbai for a LAN competition. The international field gave domestic teams a chance to measure themselves against established regional opponents.",
      },
      {
        heading: "A ₹1 crore event with global stakes",
        text: "Alongside the ₹1 crore prize pool, qualification opportunities for the PUBG Mobile Global Championship added significance to the final standings. Each placement carried both a financial reward and a possible route to the season’s global stage.",
      },
      {
        heading: "Nongshim Redforce take the title",
        text: "Nongshim Redforce finished first with 233 points. DRX placed second on 151, followed by Dplus on 149, completing a close chase for the remaining podium positions.",
      },
      {
        heading: "The season continues",
        text: "With the Mumbai event complete, attention turns to the remaining international calendar and the teams that will secure places at the year-end championship.",
      },
    ],
    "ewc-qualifiers-2027": [
      {
        heading: "A wider route into the 2027 season",
        text: "The Esports World Cup has announced a qualifier programme for 2027 that connects established competitive circuits with local organizers and community events.",
      },
      {
        heading: "Local events, global opportunity",
        text: "The Road to EWC structure is intended to broaden access to the global championship. Regional competitions can serve as entry points, while existing circuits retain a role in identifying top-level teams.",
      },
      {
        heading: "Building the calendar",
        text: "The programme is expected to involve hundreds of events and a large international player base. Individual game schedules and qualification rules will define how teams advance as the season approaches.",
      },
      {
        heading: "What teams should follow",
        text: "Teams and organizers can watch for title-specific rules, regional dates and qualification slots. Those details will turn the broad pathway into concrete routes for each competitive community.",
      },
    ],
    "soul-bmsd-champions": [
      {
        heading: "A comeback on finals day",
        text: "Team SouL closed the Battlegrounds Mobile India Showdown 2026 with 155 points after recovering from a 28-point deficit on the final day. The late surge put the team at the top of a tightly contested Grand Finals.",
      },
      {
        heading: "Gladiators and 8BIT complete the podium",
        text: "Gladiators Esports finished second with 141 points, while Team 8BIT took third on 140. The narrow gap between the final two podium places reflected how quickly the leaderboard shifted across the closing matches.",
      },
      {
        heading: "LEGIT earns Finals MVP",
        text: "SouL player LEGIT was named Finals MVP for his performance during the championship run. The individual award capped a strong team finish and highlighted the impact of the final-day push.",
      },
      {
        heading: "Global qualification secured",
        text: "The title also secured global qualification opportunities for Team SouL. The squad now carries its domestic form into the next stage of the international season.",
      },
    ],
  };
  const storySections = sections[article.id] ?? [];
  const related = articles
    .filter((entry) => entry.id !== article.id)
    .slice(0, 2);
  return (
    <div className="page-content article-detail">
      <Link to="/news" className="back-link">
        <ChevronLeft size={16} />
        All stories
      </Link>
      <span className="story-category">{article.category}</span>
      <h1>{article.title}</h1>
      <div className="story-meta">
        {article.date} <i /> {article.readTime}
      </div>
      <div className="article-cover">
        <Newspaper size={42} />
        <span>CORE ESPORTS · {article.category}</span>
      </div>
      <p className="article-lead">{article.summary}</p>
      <div className="article-body">
        {storySections.length
          ? storySections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                <p>{section.text}</p>
              </section>
            ))
          : (article.content ?? "")
              .split(/\n\s*\n/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)
              .map((paragraph, index) => (
                <section key={`${article.id}-report-${index}`}>
                  {index === 0 && <h2>Story Overview</h2>}
                  <p>{paragraph}</p>
                </section>
              ))}
      </div>
      <ArticleSourceCard article={article} />
      <Card className="article-takeaway">
        <span className="card-overline">THE TAKEAWAY</span>
        <p>{article.summary}</p>
        <Link className="text-link" to="/tournaments">
          Explore tournaments <ArrowRight size={14} />
        </Link>
      </Card>
      <SectionHeading title="More stories" />
      <div className="news-grid">
        {related.map((entry) => (
          <Card key={entry.id} className="news-card-full">
            <span className="story-category">{entry.category}</span>
            <Link to={`/news/${entry.id}`}>
              <h3>{entry.title}</h3>
            </Link>
            <p>{entry.summary}</p>
            <Link className="text-link" to={`/news/${entry.id}`}>
              Read story <ArrowRight size={13} />
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SearchPage({
  query,
  onQueryChange,
  favorites,
  toggleFavorite,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
}) {
  const { profiles: playerProfiles, loaded: playersLoaded } =
    usePlayerProfiles();
  const [gameFilter, setGameFilter] = useState<string>("All games");
  const [regionFilter, setRegionFilter] = useState<string>("All regions");
  const gameOptions = useMemo(
    () => [...new Set(tournaments.map((t) => t.game).filter(Boolean))].sort(),
    [],
  );
  const regionOptions = useMemo(
    () => [...new Set(teams.map((t) => t.region).filter(Boolean))].sort(),
    [],
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const playerIndex = useMemo(
    () =>
      playerProfiles.map((item) => ({
        item,
        text: [item.id, item.name, ...item.aliases, item.currentTeam, item.role]
          .join(" ")
          .toLowerCase(),
      })),
    [playerProfiles],
  );
  const result = useMemo(() => {
    const value = query.trim().toLowerCase();
    return {
      tournamentResults: tournaments.filter((item) => {
        if (gameFilter !== "All games" && item.game !== gameFilter)
          return false;
        return `${item.id} ${item.name} ${item.editionLabel ?? ""} ${item.archiveSeries ?? ""} ${item.game} ${item.date} ${item.location} ${tournamentSchedules[item.id]?.map((entry) => officialStage(item.id, entry.stage)).join(" ") ?? ""}`
          .toLowerCase()
          .includes(value);
      }),
      teamResults: teams.filter((item) => {
        if (regionFilter !== "All regions" && item.region !== regionFilter)
          return false;
        return `${item.id} ${item.name} ${item.game} ${item.region}`
          .toLowerCase()
          .includes(value);
      }),
      playerResults: playerIndex
        .filter(({ text }) => text.includes(value))
        .map(({ item }) => item),
      articleResults: articles.filter((item) =>
        `${item.title} ${item.category} ${item.summary}`
          .toLowerCase()
          .includes(value),
      ),
    };
  }, [query, playerIndex, gameFilter, regionFilter]);
  return (
    <div className="page-content search-page">
      <section className="search-hero" aria-labelledby="search-title">
        <div className="search-hero-copy">
          <span className="search-eyebrow">
            <i /> CORE INDEX
          </span>
          <h1 id="search-title">
            Find your next
            <br />
            <em>big moment.</em>
          </h1>
          <p>
            Search the teams, players, tournaments and stories shaping the
            scene.
          </p>
        </div>
        <div className="search-hero-panel">
          <label className="search-large">
            <Search size={20} />
            <input
              autoFocus
              id="search-page-input"
              aria-label="Search tournaments, teams, players, and news"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Try a team, player or event..."
            />
            <kbd>⌘ K</kbd>
          </label>
          <div className="search-filter-toolbar">
            <span>
              {gameFilter === "All games" ? "All games" : gameFilter}{" "}
              <span>·</span>{" "}
              {regionFilter === "All regions" ? "All regions" : regionFilter}
            </span>
            <button
              type="button"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              {filtersOpen ? "Hide filters" : "Filters"}{" "}
              <ChevronDown size={14} />
            </button>
          </div>
        </div>
      </section>
      {(gameOptions.length > 0 || regionOptions.length > 0) && (
        <div className={`search-filter-wrap${filtersOpen ? " is-open" : ""}`}>
          {gameOptions.length > 0 && (
            <div className="search-filter-group">
              <span className="search-filter-label">Game</span>
              <div className="search-filter-chips">
                {gameOptions.map((game) => (
                  <button
                    key={game}
                    onClick={() => setGameFilter(game)}
                    className={`search-filter-chip${gameFilter === game ? " active" : ""}`}
                  >
                    {game}
                  </button>
                ))}
                <button
                  onClick={() => setGameFilter("All games")}
                  className={`search-filter-chip${gameFilter === "All games" ? " active" : ""}`}
                >
                  All games
                </button>
              </div>
            </div>
          )}
          {regionOptions.length > 0 && (
            <div className="search-filter-group">
              <span className="search-filter-label">Region</span>
              <div className="search-filter-chips">
                {regionOptions.map((region) => (
                  <button
                    key={region}
                    onClick={() => setRegionFilter(region)}
                    className={`search-filter-chip${regionFilter === region ? " active" : ""}`}
                  >
                    {region}
                  </button>
                ))}
                <button
                  onClick={() => setRegionFilter("All regions")}
                  className={`search-filter-chip${regionFilter === "All regions" ? " active" : ""}`}
                >
                  All regions
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {!query.trim() ? (
        <section className="search-discovery">
          <div className="search-discovery-heading">
            <span>START EXPLORING</span>
            <small>Choose a lane</small>
          </div>
          <div className="search-discovery-grid">
            {[
              {
                label: "Tournaments",
                detail: "Schedules, standings & prize pools",
                query: "PMGC",
              },
              {
                label: "Teams",
                detail: "Clubs, regions & rosters",
                query: "Soul",
              },
              {
                label: "Players",
                detail: "Profiles & competitive careers",
                query: "Jonathan",
              },
              {
                label: "News",
                detail: "Stories from the competitive scene",
                query: "BMSD",
              },
            ].map((item, index) => (
              <button
                key={item.label}
                className="search-discovery-card"
                type="button"
                onClick={() => onQueryChange(item.query)}
              >
                <span className="search-discovery-number">0{index + 1}</span>
                <b>{item.label}</b>
                <small>{item.detail}</small>
                <ArrowUpRight size={16} />
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="search-results">
          <div className="search-result-heading">
            <div>
              <span>SEARCH RESULTS</span>
              <h2>“{query}”</h2>
            </div>
            <span className="result-count">
              {result.tournamentResults.length +
                result.teamResults.length +
                result.playerResults.length +
                result.articleResults.length}{" "}
              matches
            </span>
          </div>
          {result.tournamentResults.length > 0 && (
            <>
              <SectionHeading title="Tournaments" />
              <div className="tournament-grid">
                {result.tournamentResults.map((item) => (
                  <TournamentCard
                    key={item.id}
                    item={item}
                    favorite={favorites.includes(item.id)}
                    onFavorite={() => toggleFavorite(item.id)}
                  />
                ))}
              </div>
            </>
          )}
          {result.teamResults.length > 0 && (
            <>
              <SectionHeading title="Teams" />
              <div className="team-grid">
                {result.teamResults.map((team, i) => (
                  <TeamCard key={team.id} team={team} rank={i + 1} />
                ))}
              </div>
            </>
          )}
          {result.playerResults.length > 0 && (
            <>
              <SectionHeading title="Players" />
              <div className="player-search-grid">
                {result.playerResults.map((player) => (
                  <Link
                    className="profile-player-card"
                    to={`/players/${player.id}`}
                    key={player.id}
                  >
                    <PlayerAvatar name={player.name} size="medium" />
                    <span>
                      <b>{player.name}</b>
                      <small>
                        {player.currentTeam} · {player.role}
                      </small>
                    </span>
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
              </div>
            </>
          )}
          {result.articleResults.length > 0 && (
            <>
              <SectionHeading title="News" />
              <Card>
                {result.articleResults.map((article) => (
                  <ArticleRow key={article.id} article={article} />
                ))}
              </Card>
            </>
          )}
          {result.tournamentResults.length +
            result.teamResults.length +
            result.playerResults.length +
            result.articleResults.length ===
            0 &&
            playersLoaded && (
              <EmptyPage
                title="No results found"
                description="Try another search term."
              />
            )}
          {result.tournamentResults.length +
            result.teamResults.length +
            result.playerResults.length +
            result.articleResults.length ===
            0 &&
            !playersLoaded && <PageLoading />}
        </div>
      )}
    </div>
  );
}

function FavoritesPage({
  favorites,
  toggleFavorite,
}: {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}) {
  const saved = tournaments.filter((item) => favorites.includes(item.id));
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="YOUR COLLECTION"
        title="Favorites"
        description="The tournaments you’re keeping an eye on."
      />
      {saved.length ? (
        <div className="tournament-grid">
          {saved.map((item) => (
            <TournamentCard
              key={item.id}
              item={item}
              favorite
              onFavorite={() => toggleFavorite(item.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyPage
          title="No favorites yet"
          description="Save a tournament with the heart icon and it’ll be easy to find here."
        />
      )}
    </div>
  );
}

function EmptyPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card className="empty-state">
      <span className="empty-icon">
        <Crown size={22} />
      </span>
      <b>{title}</b>
      <p>{description}</p>
      <Link className="button button-primary" to="/">
        Back to home
        <ArrowRight size={15} />
      </Link>
    </Card>
  );
}

function NotFoundPage() {
  return (
    <div className="page-content not-found-page">
      <div className="not-found-code">404</div>
      <PageHeader
        eyebrow="PAGE NOT FOUND"
        title="We can’t find that page"
        description="The address may be out of date, or the page may have moved."
      />
      <div className="not-found-actions">
        <Link className="button button-primary" to="/">
          Back to home
          <ArrowRight size={15} />
        </Link>
        <Link className="button button-secondary" to="/tournaments">
          Browse tournaments
        </Link>
      </div>
    </div>
  );
}

export default App;
