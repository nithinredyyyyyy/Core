import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  RefreshCw,
  History,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface Stage { id: string; stage_name: string; display_order?: number }
interface ProgressionRun {
  id: string;
  tournament_id: string;
  stage_id: string;
  rule_id: string | null;
  advanced_at: number;
  advanced_count: number;
  preview: number;
  created_by: string | null;
  created_by_name?: string;
  user_name?: string;
  rule_condition_type?: string;
  rule_from_stage?: string;
  rule_to_stage?: string;
}

export function AdminHistory() {
  const { id } = useParams<{ id: string }>();
  const [tournamentId] = useState(id ?? "");

  const [stages, setStages] = useState<Stage[]>([]);
  const [runs, setRuns] = useState<ProgressionRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedRun, setSelectedRun] = useState<ProgressionRun | null>(null);
  const [runDetails, setRunDetails] = useState<any>(null);

  const ITEMS_PER_PAGE = 25;

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [stagesRes, runsRes] = await Promise.all([
        fetch(`/api/admin/tournaments/${tournamentId}/stages`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/progression-runs?limit=${ITEMS_PER_PAGE}&offset=${(page - 1) * ITEMS_PER_PAGE}`, { credentials: "include" }),
      ]);

      if (!stagesRes.ok || !runsRes.ok) {
        throw new Error("Failed to load history data");
      }

      const stagesData = await stagesRes.json();
      const runsData = await runsRes.json();

      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setRuns(runsData.progression_runs ?? runsData.runs ?? []);
      setTotalCount(runsData.total ?? 0);
      setTotalPages(Math.ceil((runsData.total ?? 0) / ITEMS_PER_PAGE));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history data");
    } finally {
      setLoading(false);
    }
  }, [tournamentId, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID/page change
    loadData();
  }, [tournamentId, page, loadData]);

  const loadRunDetails = async (run: ProgressionRun) => {
    setSelectedRun(run);
    try {
      const res = await fetch(`/api/admin/tournaments/${tournamentId}/progression-runs/${run.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load run details");
      const data = await res.json();
      setRunDetails(data.progression_run ?? data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load run details");
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading && runs.length === 0) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading progression history...</p>
      </div>
    );
  }

  return (
    <div className="admin-history-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <History size={22} aria-hidden="true" />
          Progression History
        </h1>
        <p className="admin-page-subtitle">
          View all recorded advancement runs including previews and live advancements.
        </p>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <span>{error}</span>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Advancement Runs</h2>
        </div>
        <div className="admin-card-body">
          {runs.length === 0 ? (
            <div className="admin-empty">
              <History size={48} />
              <h3>No Progression Runs</h3>
              <p>Run advancement from the <Link to={`/admin/tournaments/${tournamentId}/progression`}>Progression</Link> page to record history.</p>
            </div>
          ) : (
            <>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: "50px" }}>#</th>
                      <th>Stage</th>
                      <th style={{ width: "180px" }}>Rule</th>
                      <th style={{ width: "100px" }}>Type</th>
                      <th style={{ width: "100px" }}>Advanced</th>
                      <th style={{ width: "100px" }}>Mode</th>
                      <th style={{ width: "180px" }}>Date</th>
                      <th style={{ width: "140px" }}>By</th>
                      <th style={{ width: "80px" }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {runs.map((run, index) => {
                      const stage = stages.find(s => s.id === run.stage_id);
                      const fromStage = stages.find(s => s.id === run.rule_from_stage);
                      const toStage = stages.find(s => s.id === run.rule_to_stage);
                      return (
                        <tr key={run.id}>
                          <td className="admin-text-muted">
                            {(page - 1) * ITEMS_PER_PAGE + index + 1}
                          </td>
                          <td>{stage ? stage.stage_name : run.stage_id}</td>
                          <td>
                            {run.rule_condition_type && (
                              <>
                                {fromStage ? fromStage.stage_name : run.rule_from_stage}
                                <span className="admin-text-muted"> → </span>
                                {toStage ? toStage.stage_name : run.rule_to_stage}
                              </>
                            )}
                          </td>
                          <td>
                            <span className={`admin-badge ${run.rule_condition_type === "manual" ? "admin-badge-draft" : run.preview ? "admin-badge-upcoming" : "admin-badge-live"}`}>
                              {run.preview ? "Preview" : "Live"}
                            </span>
                          </td>
                          <td><b>{run.advanced_count}</b></td>
                          <td>
                            <span className={run.preview ? "admin-badge-upcoming" : "admin-badge-live"}>
                              {run.preview ? "Preview" : "Live"}
                            </span>
                          </td>
                          <td>{formatDate(run.advanced_at)}</td>
                          <td>{run.created_by_name || run.user_name || run.created_by || "System"}</td>
                          <td>
                            <div className="admin-actions">
                              <button
                                type="button"
                                className="admin-action-btn"
                                onClick={() => loadRunDetails(run)}
                                title="View Details"
                              >
                                <Eye size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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
                    <ChevronLeft size={16} />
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
                    <ChevronRight size={16} />
                  </button>
                  <span className="admin-page-info">
                    Page {page} of {totalPages} ({totalCount} total)
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectedRun && (
        <div className="admin-modal-overlay" onClick={() => { setSelectedRun(null); setRunDetails(null); }}>
          <div className="admin-modal" style={{ maxWidth: "900px" }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Run Details</h2>
              <button className="admin-modal-close" onClick={() => { setSelectedRun(null); setRunDetails(null); }}>
                <span style={{ fontSize: "24px", lineHeight: 1 }}>×</span>
              </button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-form-row" style={{ marginBottom: "24px" }}>
                <div className="admin-form-group">
                  <label className="admin-label">Run ID</label>
                  <span className="admin-form-value" style={{ fontFamily: "monospace", fontSize: "12px" }}>{selectedRun.id}</span>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Stage</label>
                  <span className="admin-form-value">{stages.find(s => s.id === selectedRun.stage_id)?.stage_name || selectedRun.stage_id}</span>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Rule</label>
                  <span className="admin-form-value">
                    {selectedRun.rule_condition_type && (
                      <>
                        {stages.find(s => s.id === selectedRun.rule_from_stage)?.stage_name || selectedRun.rule_from_stage}
                        {' → '}
                        {stages.find(s => s.id === selectedRun.rule_to_stage)?.stage_name || selectedRun.rule_to_stage}
                      </>
                    )}
                  </span>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Condition Type</label>
                  <span className="admin-form-value">
                    <span className={`admin-badge ${selectedRun.preview ? "admin-badge-upcoming" : "admin-badge-live"}`}>
                      {selectedRun.preview ? "Preview" : "Live"}
                    </span>
                  </span>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Advanced Count</label>
                  <span className="admin-form-value"><b>{selectedRun.advanced_count}</b></span>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Date</label>
                  <span className="admin-form-value">{formatDate(selectedRun.advanced_at)}</span>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Created By</label>
                  <span className="admin-form-value">{selectedRun.created_by_name || selectedRun.user_name || selectedRun.created_by || "System"}</span>
                </div>
              </div>

              {runDetails && runDetails.teams && runDetails.teams.length > 0 && (
                <div>
                  <h3 style={{ marginBottom: "16px" }}>Advanced Teams</h3>
                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Rank</th>
                          <th>Team</th>
                          <th>Points</th>
                        </tr>
                      </thead>
                      <tbody>
                        {runDetails.teams.map((t: any, i: number) => (
                          <tr key={t.team_id}>
                            <td>{i + 1}</td>
                            <td>{t.team_name}</td>
                            <td>{t.points}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {runDetails && runDetails.pool && runDetails.pool.length > 0 && (
                <div style={{ marginTop: "24px" }}>
                  <h3 style={{ marginBottom: "16px" }}>Full Pool</h3>
                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Rank</th>
                          <th>Team</th>
                          <th>Status</th>
                          <th>Points</th>
                        </tr>
                      </thead>
                       <tbody>
                         {runDetails.pool.map((p: any) => (
                          <tr key={p.team_id} style={{ background: p.advanced ? "var(--green-light)" : "" }}>
                            <td>{p.rank}</td>
                            <td>{p.team_name}</td>
                            <td>
                              {p.advanced ? (
                                <span className="admin-badge admin-badge-live">Advanced</span>
                              ) : (
                                <span className="admin-text-muted">Not Advanced</span>
                              )}
                            </td>
                            <td>{p.points}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn admin-btn-secondary" onClick={() => { setSelectedRun(null); setRunDetails(null); }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-form-actions">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-btn admin-btn-secondary">
          <ArrowLeft size={18} />
          Back to Tournament
        </Link>
        <button type="button" className="admin-btn admin-btn-secondary" onClick={loadData} disabled={loading}>
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}