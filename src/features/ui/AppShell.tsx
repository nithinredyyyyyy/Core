import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Heart, Search, Sparkles, X, CheckCircle2, Users } from "lucide-react";
import { nav } from "../../config/nav";
import { Brand } from "./Brand";
import { sanitizeInput } from "../../utils/sanitize";
import { canonicalBaseUrl } from "../../seo-config";
import { tournaments, articles } from "../../data";
import { findTeamByRoute, playerSlug } from "../../utils/teamLookup";

interface Toast {
  message: string;
  error?: boolean;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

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
    const resetScroll = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      document.querySelectorAll(".app-shell, .main-content").forEach((el) => {
        el.scrollTop = 0;
      });
    };
    resetScroll();
    const raf = requestAnimationFrame(resetScroll);
    const timer = window.setTimeout(resetScroll, 50);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [location.pathname]);

  useEffect(() => {
    const path = location.pathname;
    const detailId = decodeURIComponent(path.split("/")[2] ?? "");
    const tournamentPage = path.startsWith("/tournaments/")
      ? tournaments.find((entry) => entry.id === detailId)
      : undefined;
    const teamPage = path.startsWith("/teams/")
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
      "/pickems": "Pick'ems",
    };
    const section =
      tournamentPage?.name ??
      (path.startsWith("/tournaments/")
        ? "Tournament"
        : teamPage
          ? `${teamPage.name} profile`
          : path.startsWith("/teams/")
            ? "Team profile"
            : path.startsWith("/players/")
              ? `${detailId.replaceAll("-", " ")} profile`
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
      "/pickems": "Make picks for currently live CORE ESPORTS tournaments.",
    };
    const pageDescription =
      tournamentPage?.description ??
      (teamPage
        ? `${teamPage.name} team profile, current KIE ranking, tournament placements, registered lineups and player profiles.`
        : (articlePage?.summary ??
          descriptions[path] ??
          `Explore CORE ESPORTS ${title.toLowerCase()}, tournament schedules, teams, rankings and stories.`));
    const absoluteUrl = `${canonicalBaseUrl}${path}`;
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
      (path.startsWith("/tournaments/") && !tournamentPage) ||
      (path.startsWith("/teams/") && !teamPage) ||
      (path.startsWith("/news/") && !articlePage);
    const robots = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (notFound) {
      const robotsTag = robots ?? document.createElement("meta");
      robotsTag.name = "robots";
      robotsTag.content = "noindex";
      if (!robots) document.head.append(robotsTag);
    } else {
      robots?.remove();
    }
    document.querySelector("script[data-route-jsonld]")?.remove();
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
      void import("../../data/players").then(({ playerProfiles }) => {
        if (location.pathname !== path) return;
        const playerPage = playerProfiles.find((entry) =>
          [entry.id, entry.name, ...entry.aliases].some(
            (alias) => playerSlug(alias) === detailId,
          ),
        );
        if (playerPage) {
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
  }, [location.pathname]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const runSearch = (value: string) => setQuery(value);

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
        </NavLink>
        <div className="sidebar-bottom">
          <div className="community-icon">
            <Sparkles size={17} />
          </div>
          <b>CORE COMMUNITY</b>
          <p>Stay close to the game.</p>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand">
            <Brand />
          </div>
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
              placeholder="Search tournaments, teams, news..."
              aria-label="Search CORE ESPORTS"
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={15} />
              </button>
            )}
            <kbd>⌘ K</kbd>
          </label>
          <div className="top-actions">
            <Link
              to="/profile"
              className="profile-account-link"
              aria-label="Open your profile"
            >
              <span className="profile-avatar" aria-hidden="true">
                CE
              </span>
              <span className="profile-name">Profile</span>
            </Link>
          </div>
        </header>
        {children}
        <footer className="app-footer">
          <Brand />
          <nav aria-label="Footer navigation">
            {nav.slice(1).map(({ label, to }) => (
              <Link key={to} to={to}>
                {label}
              </Link>
            ))}
            <Link to="/favorites">Favorites</Link>
          </nav>
          <span>© {new Date().getFullYear()} CORE ESPORTS</span>
        </footer>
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
            <Search size={20} />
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
                  { label: "Pick'ems", to: "/pickems", icon: Heart },
                  { label: "News", to: "/news", icon: Sparkles },
                  { label: "Calendar", to: "/calendar", icon: X },
                  { label: "Search", to: "/search", icon: Search },
                  { label: "Favorites", to: "/favorites", icon: Heart },
                  { label: "My profile", to: "/profile", icon: Users },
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
              <X size={13} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
