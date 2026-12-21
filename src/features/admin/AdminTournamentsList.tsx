import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  ChevronDown,
  Edit,
  Trash2,
  Eye,
  Loader2,
  Trophy,
  Calendar,
  MapPin,
  DollarSign,
  XCircle,
  X,
  Target,
  Play,
  GitBranch,
  Zap,
  GripVertical,
  Star,
  Database,
  Hash,
  History,
} from "lucide-react";

interface Tournament {
  id: string;
  name: string;
  edition_label?: string;
  game: string;
  date: string;
  location: string;
  prize: string;
  status: string;
  published: number;
  tier?: string;
  created_at: number;
  updated_at: number;
}

export function AdminTournamentsList() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [publishedFilter, setPublishedFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const ITEMS_PER_PAGE = 20;

  const fetchTournaments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        limit: ITEMS_PER_PAGE.toString(),
        offset: ((page - 1) * ITEMS_PER_PAGE).toString(),
      });
      if (search) params.append("search", search);
      if (statusFilter) params.append("status", statusFilter);
      if (publishedFilter) params.append("published", publishedFilter);

      const res = await fetch(`/api/admin/tournaments?${params}`, {
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to fetch tournaments");
      const data = await res.json();
      setTournaments(data.tournaments || []);
      setTotalCount(data.total || 0);
      setTotalPages(Math.ceil((data.total || 0) / ITEMS_PER_PAGE));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tournaments");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, publishedFilter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/dependency change
    fetchTournaments();
  }, [fetchTournaments]);

  const handleDelete = async (id: string) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = async (id: string) => {
    setDeletingId(id);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/tournaments/${id}`, {
        method: "DELETE",
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to delete tournament");
      await fetchTournaments();
      setSuccess("Tournament deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeletingId(null);
      setDeleteConfirm(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      "Live now": "admin-badge-live",
      "Upcoming": "admin-badge-upcoming",
      "Completed": "admin-badge-completed",
    };
    return badges[status] || "admin-badge-completed";
  };

  if (loading && tournaments.length === 0) {
    return (
      <div className="admin-table-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading tournaments...</p>
      </div>
    );
  }

  return (
    <div className="admin-tournaments-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Tournaments</h1>
          <p className="admin-page-subtitle">Manage tournament listings and details</p>
        </div>
        <Link to="/admin/tournaments/new" className="admin-btn admin-btn-primary">
          <Plus size={18} />
          New Tournament
        </Link>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error" role="alert">
          <XCircle size={20} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="admin-alert admin-alert-success" role="status">
          <span>{success}</span>
        </div>
      )}

      <div className="admin-toolbar">
        <div className="admin-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search tournaments..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="admin-filter-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="Live now">Live now</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Completed">Completed</option>
        </select>
        <select
          className="admin-filter-select"
          value={publishedFilter}
          onChange={(e) => {
            setPublishedFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: "40px" }}>#</th>
              <th>Tournament</th>
              <th style={{ width: "120px" }}>Game</th>
              <th style={{ width: "140px" }}>Date</th>
              <th style={{ width: "120px" }}>Status</th>
              <th style={{ width: "100px" }}>Published</th>
              <th style={{ width: "100px" }}>Tier</th>
              <th style={{ width: "140px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tournaments.length === 0 ? (
              <tr>
                <td colSpan={8} className="admin-empty-row">
                  <div className="admin-empty">
                    <Trophy size={48} />
                    <h3>No tournaments found</h3>
                    <p>Create your first tournament to get started.</p>
                    <Link to="/admin/tournaments/new" className="admin-btn admin-btn-primary">
                      <Plus size={18} />
                      Create Tournament
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              tournaments.map((tournament, index) => (
                <tr key={tournament.id}>
                  <td className="admin-text-muted">
                    {(page - 1) * ITEMS_PER_PAGE + index + 1}
                  </td>
                  <td>
                    <div className="admin-tournament-cell">
                      <Link to={`/admin/tournaments/${tournament.id}`} className="admin-tournament-link">
                        <div className="admin-tournament-name">{tournament.name}</div>
                        {tournament.edition_label && (
                          <div className="admin-tournament-edition">{tournament.edition_label}</div>
                        )}
                      </Link>
                      <div className="admin-tournament-meta">
                        <span><MapPin size={12} /> {tournament.location}</span>
                        <span><DollarSign size={12} /> {tournament.prize}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="admin-game-badge">{tournament.game}</span>
                  </td>
                  <td>
                    <Calendar size={14} className="admin-inline-icon" />
                    <span>{formatDate(tournament.date)}</span>
                  </td>
                  <td>
                    <span className={`admin-badge ${getStatusBadge(tournament.status)}`}>
                      {tournament.status}
                    </span>
                  </td>
                  <td>
                    <span className={`admin-badge ${tournament.published ? "admin-badge-published" : "admin-badge-draft"}`}>
                      {tournament.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td>{tournament.tier || "—"}</td>
                  <td>
                    <div className="admin-actions">
                      <Link to={`/admin/tournaments/${tournament.id}`} className="admin-action-btn" title="View">
                        <Eye size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/edit`} className="admin-action-btn" title="Edit">
                        <Edit size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/stages`} className="admin-action-btn" title="Stages & Groups">
                        <Trophy size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/matches`} className="admin-action-btn" title="Matches">
                        <Calendar size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/results`} className="admin-action-btn" title="Results">
                        <DollarSign size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/seeds`} className="admin-action-btn" title="Seeding">
                        <Target size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/progression`} className="admin-action-btn" title="Progression">
                        <Play size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/allocation`} className="admin-action-btn" title="Group Allocation">
                        <GitBranch size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/reseed`} className="admin-action-btn" title="Reseeding">
                        <Zap size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/tie-breakers`} className="admin-action-btn" title="Tie-Breakers">
                        <GripVertical size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/wildcards`} className="admin-action-btn" title="Wildcards">
                        <Star size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/sources`} className="admin-action-btn" title="Stage Sources">
                        <Database size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/preview`} className="admin-action-btn" title="Qualification Preview">
                        <Hash size={16} />
                      </Link>
                      <Link to={`/admin/tournaments/${tournament.id}/history`} className="admin-action-btn" title="Progression History">
                        <History size={16} />
                      </Link>
                      <button
                        className="admin-action-btn delete"
                        onClick={() => handleDelete(tournament.id)}
                        disabled={deletingId === tournament.id}
                        title="Delete"
                      >
                        {deletingId === tournament.id ? <Loader2 className="spin" size={16} /> : <Trash2 size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="admin-pagination">
          <button
            className="admin-page-btn"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            <ChevronDown size={16} style={{ transform: "rotate(-90deg)" }} />
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            let pageNum;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (page <= 3) {
              pageNum = i + 1;
            } else if (page >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = page - 2 + i;
            }
            return (
              <button
                key={pageNum}
                className={`admin-page-btn ${page === pageNum ? "active" : ""}`}
                onClick={() => setPage(pageNum)}
              >
                {pageNum}
              </button>
            );
          })}
          <button
            className="admin-page-btn"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            <ChevronDown size={16} style={{ transform: "rotate(90deg)" }} />
          </button>
          <span className="admin-page-info">
            Page {page} of {totalPages} ({totalCount} total)
          </span>
        </div>
      )}

      {deleteConfirm && (
        <div className="admin-modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Delete Tournament</h2>
              <button className="admin-modal-close" onClick={() => setDeleteConfirm(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="admin-modal-body">
              <p>Are you sure you want to delete this tournament? This action cannot be undone.</p>
              <p className="admin-text-muted">All related stages, groups, matches, and results will also be deleted.</p>
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn admin-btn-secondary" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </button>
              <button
                className="admin-btn admin-btn-danger"
                onClick={() => confirmDelete(deleteConfirm)}
                disabled={deletingId === deleteConfirm}
              >
                {deletingId === deleteConfirm ? <Loader2 className="spin" size={18} /> : <>Delete</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDate(dateString: string) {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  } catch {
    return dateString;
  }
}
