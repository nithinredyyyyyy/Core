import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Trophy,
  Users,
  User,
  Calendar,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
  Newspaper,
} from "lucide-react";

interface ActivityLog {
  action: string;
  entity_type: string;
  entity_id: string | number;
  user_name: string;
  created_at: number;
}

const initialStats = {
  tournaments: 0,
  teams: 0,
  players: 0,
  matches: 0,
  published_tournaments: 0,
  live_tournaments: 0,
  upcoming_tournaments: 0,
  completed_tournaments: 0,
  pending_results: 0,
  pending_news: 0,
};

function isDashboardStats(value: unknown): value is typeof initialStats {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return Object.keys(initialStats).every(
    (key) =>
      typeof record[key] === "number" &&
      Number.isFinite(record[key]) &&
      (record[key] as number) >= 0,
  );
}

export function AdminDashboard() {
  const [stats, setStats] = useState(initialStats);
  const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchDashboardData() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/dashboard", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch dashboard data");
      const data: unknown = await res.json();
      if (
        !data ||
        typeof data !== "object" ||
        !("stats" in data) ||
        !isDashboardStats(data.stats)
      ) {
        throw new Error("Dashboard returned incomplete statistics");
      }
      setStats(data.stats);
      const activity = "recent_activity" in data ? data.recent_activity : [];
      setRecentActivity(
        Array.isArray(activity)
          ? activity.filter(
              (row): row is ActivityLog =>
                row != null &&
                typeof row === "object" &&
                typeof row.action === "string" &&
                typeof row.entity_type === "string" &&
                typeof row.created_at === "number",
            )
          : [],
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="admin-dashboard-loading">
        <div className="admin-stats-grid">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="admin-stat-card skeleton">
              <div className="admin-stat-icon skeleton" />
              <div className="admin-stat-content">
                <div className="admin-stat-value skeleton" />
                <div className="admin-stat-label skeleton" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-card">
        <div className="admin-card-body">
          <div className="admin-alert admin-alert-error" role="alert">
            <AlertTriangle size={20} aria-hidden="true" />
            <span>{error}. Dashboard figures are unavailable, not zero.</span>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => void fetchDashboardData()}
          >
            Retry dashboard
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Tournaments",
      value: stats.tournaments,
      icon: Trophy,
      color: "red",
      subLabel: `${stats.published_tournaments} published`,
      link: "/admin/tournaments",
    },
    {
      label: "Teams",
      value: stats.teams,
      icon: Users,
      color: "blue",
      subLabel: "Active organizations",
      link: undefined,
    },
    {
      label: "Players",
      value: stats.players,
      icon: User,
      color: "green",
      subLabel: "In database",
      link: undefined,
    },
    {
      label: "Matches",
      value: stats.matches,
      icon: Calendar,
      color: "amber",
      subLabel: "Across all tournaments",
      link: undefined,
    },
    {
      label: "Pending Results",
      value: stats.pending_results,
      icon: AlertTriangle,
      color: stats.pending_results > 0 ? "amber" : "green",
      subLabel: "Awaiting publication",
      link: undefined,
    },
    {
      label: "News drafts",
      value: stats.pending_news ?? 0,
      icon: Newspaper,
      color: stats.pending_news > 0 ? "amber" : "green",
      subLabel: "Awaiting detailed reports",
      link: "/admin/automation",
    },
  ];

  const tournamentStatusCards = [
    {
      label: "Live",
      value: stats.live_tournaments,
      icon: Activity,
      color: "green",
    },
    {
      label: "Upcoming",
      value: stats.upcoming_tournaments,
      icon: Clock,
      color: "amber",
    },
    {
      label: "Completed",
      value: stats.completed_tournaments,
      icon: CheckCircle,
      color: "blue",
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-stats-grid">
        {statCards.map((stat) => {
          const card = (
            <div className="admin-stat-card" key={stat.label}>
              <div className={`admin-stat-icon ${stat.color}`}>
                <stat.icon size={24} aria-hidden="true" />
              </div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">
                  {stat.value.toLocaleString()}
                </div>
                <div className="admin-stat-label">{stat.label}</div>
                <div className="admin-stat-sublabel">{stat.subLabel}</div>
              </div>
            </div>
          );
          return stat.link ? (
            <Link
              key={stat.label}
              to={stat.link}
              className="admin-stat-card-link"
            >
              {card}
            </Link>
          ) : (
            card
          );
        })}
      </div>

      <div className="admin-dashboard-grid">
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Tournament Status</h2>
          </div>
          <div className="admin-card-body">
            <div
              className="admin-stats-grid"
              style={{ gridTemplateColumns: "repeat(3, 1fr)" }}
            >
              {tournamentStatusCards.map((stat) => (
                <div key={stat.label} className="admin-stat-card status-card">
                  <div className={`admin-stat-icon ${stat.color} small`}>
                    <stat.icon size={20} aria-hidden="true" />
                  </div>
                  <div className="admin-stat-content">
                    <div
                      className="admin-stat-value"
                      style={{ fontSize: "24px" }}
                    >
                      {stat.value}
                    </div>
                    <div className="admin-stat-label">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Recent Activity</h2>
          </div>
          <div className="admin-card-body">
            {recentActivity.length === 0 ? (
              <div className="admin-empty">
                <Activity size={48} />
                <h3>No recent activity</h3>
                <p>Activity will appear here as you manage tournaments.</p>
              </div>
            ) : (
              <div className="admin-activity-list">
                {recentActivity.slice(0, 10).map((log, index) => (
                  <div key={index} className="admin-activity-item">
                    <div className="admin-activity-icon">
                      {getActionIcon(log.action)}
                    </div>
                    <div className="admin-activity-content">
                      <div className="admin-activity-row">
                        <span className="admin-activity-action">
                          {formatAction(log.action)}
                        </span>
                        <span className="admin-activity-entity">
                          {log.entity_type}: {log.entity_id}
                        </span>
                      </div>
                      <div className="admin-activity-meta">
                        <span>{log.user_name || "System"}</span>
                        <span>{formatDate(log.created_at)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Quick Actions</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-quick-actions">
            <Link to="/admin/tournaments/new" className="admin-quick-action">
              <Trophy size={24} />
              <span>Create Tournament</span>
            </Link>
            <Link to="/admin/automation" className="admin-quick-action">
              <Newspaper size={24} />
              <span>Review News & Automation</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function getActionIcon(action: string) {
  switch (action) {
    case "create":
      return <CheckCircle size={16} className="green" />;
    case "update":
      return <Activity size={16} className="blue" />;
    case "delete":
      return <XCircle size={16} className="red" />;
    case "publish":
      return <TrendingUp size={16} className="green" />;
    default:
      return <Activity size={16} />;
  }
}

function formatAction(action: string) {
  return action.charAt(0).toUpperCase() + action.slice(1);
}

function formatDate(timestamp: number) {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}
