import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { nativePublicOrigin } from "../../utils/nativePublicApi";
import { Link, useLocation, NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Trophy,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight,
  Eye,
  XCircle,
  Loader2,
  Newspaper,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import "./AdminPanel.css";

const adminNav = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "Tournaments", to: "/admin/tournaments", icon: Trophy },
  { label: "Automation & News", to: "/admin/automation", icon: Newspaper },
];

export function AdminLayout() {
  if (Capacitor.isNativePlatform()) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <h1>CORE Admin</h1>
          <p>
            Manage tournaments securely from the web admin. The mobile app is
            for viewing public esports coverage.
          </p>
          <a
            className="admin-btn admin-btn-primary"
            href={`${nativePublicOrigin}/admin`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open web admin
          </a>
          <Link to="/">Return to CORE</Link>
        </div>
      </div>
    );
  }
  return <WebAdminLayout />;
}

function WebAdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout, logoutError, loggingOut, loading } = useAuth();

  if (loading) {
    return (
      <div className="admin-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <AdminLoginPage />;
  }

  return (
    <div className="admin-shell">
      {/* Mobile menu backdrop */}
      {mobileMenuOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? "open" : "collapsed"} ${mobileMenuOpen ? "mobile-open" : ""}`}
      >
        <div className="admin-sidebar-header">
          <Link to="/admin" className="admin-brand">
            <span className="admin-brand-mark">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </span>
            {sidebarOpen && (
              <span className="admin-brand-text">CORE ADMIN</span>
            )}
          </Link>
          <button
            className="admin-sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? (
              <ChevronLeft size={20} />
            ) : (
              <ChevronRight size={20} />
            )}
          </button>
        </div>

        <nav
          className="admin-nav"
          role="navigation"
          aria-label="Admin navigation"
        >
          <ul>
            {adminNav.map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to !== "/admin" &&
                  location.pathname.startsWith(item.to + "/"));
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/admin"}
                    aria-label={item.label}
                    className={`admin-nav-link ${isActive ? "active" : ""}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <item.icon size={20} aria-hidden="true" />
                    {sidebarOpen && <span>{item.label}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="admin-sidebar-footer">
          {sidebarOpen && (
            <div className="admin-user-info">
              <div className="admin-user-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="admin-user-details">
                <span className="admin-user-name">{user.name}</span>
                <span className="admin-user-role">{user.role}</span>
              </div>
            </div>
          )}
          <button
            className="admin-logout-btn"
            onClick={logout}
            disabled={loggingOut}
            aria-label="Logout"
          >
            <LogOut size={20} aria-hidden="true" />
            {sidebarOpen && (
              <span>{loggingOut ? "Signing out…" : "Logout"}</span>
            )}
          </button>
          {logoutError && (
            <p role="alert" className="admin-alert admin-alert-error">
              {logoutError}
            </p>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main
        className={`admin-main ${sidebarOpen ? "with-sidebar" : "full-width"} ${mobileMenuOpen ? "mobile-menu-open" : ""}`}
      >
        {/* Mobile header */}
        <header className="admin-mobile-header">
          <button
            className="admin-mobile-menu-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
          <h1 className="admin-mobile-title">CORE ADMIN</h1>
        </header>

        {/* Desktop header */}
        <header className="admin-desktop-header">
          {location.pathname === "/admin/tournaments" ? (
            <span className="admin-page-title">Tournaments</span>
          ) : (
            <h1 className="admin-page-title">
              {adminNav.find(
                (item) =>
                  location.pathname === item.to ||
                  (item.to !== "/admin" &&
                    location.pathname.startsWith(item.to + "/")),
              )?.label || "Admin"}
            </h1>
          )}
          <div className="admin-header-actions">
            <Link
              to="/"
              target="_blank"
              className="admin-view-site"
              aria-label="View site"
            >
              <Eye size={20} />
              <span>View Site</span>
            </Link>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      await login(data.user);
      window.location.assign("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-login-brand">
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <span>CORE ADMIN</span>
          </div>
          <p>Sign in to manage tournaments</p>
        </div>

        {error && (
          <div className="admin-alert admin-alert-error">
            <XCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="admin-form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              disabled={loading}
            />
          </div>
          <div className="admin-form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            className="admin-btn admin-btn-primary"
            disabled={loading}
          >
            {loading ? <Loader2 className="spin" size={20} /> : <>Sign In</>}
          </button>
        </form>
      </div>
    </div>
  );
}
