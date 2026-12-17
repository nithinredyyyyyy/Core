import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  RefreshCw,
  Eye,
  Star,
} from "lucide-react";

interface Stage { id: string; stage_name: string; display_order?: number }
interface Group { id: string; group_name: string; stage_id?: string; display_order?: number }
interface Team { id: string; name: string; logo_url?: string; accent?: string }
interface ProgressionRule {
  id: string;
  from_stage_id: string;
  to_stage_id: string;
  advance_count: number;
  condition_type: string;
  group_id: string | null;
  wildcard_count: number | null;
  tie_breakers: { key: string; direction: "asc" | "desc" }[] | null;
  sources: any[] | null;
}
interface AdvanceResult {
  rule_id: string;
  from_stage: string;
  to_stage: string;
  group: string | null;
  condition_type: string;
  teams: { team_id: string; team_name: string; rank: number; points: number }[];
  pool: { team_id: string; team_name: string; rank: number; points: number; advanced: boolean }[];
}

export function AdminPreview() {
  const { id } = useParams<{ id: string }>();
  const [tournamentId] = useState(id ?? "");

  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [rules, setRules] = useState<ProgressionRule[]>([]);
  const [matchResults, setMatchResults] = useState<any[]>([]);
  const [selectedStage, setSelectedStage] = useState<string>("");
  const [previewResults, setPreviewResults] = useState<AdvanceResult[] | null>(null);
  const [stageStats, setStageStats] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [stagesRes, groupsRes, teamsRes, rulesRes, resultsRes] = await Promise.all([
        fetch(`/api/admin/tournaments/${tournamentId}/stages`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/groups`, { credentials: "include" }),
        fetch(`/api/teams?limit=200`),
        fetch(`/api/admin/tournaments/${tournamentId}/progression`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/match-results?status=published`, { credentials: "include" }),
      ]);

      if (!stagesRes.ok || !groupsRes.ok || !teamsRes.ok || !rulesRes.ok) {
        throw new Error("Failed to load preview data");
      }

      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const teamsData = await teamsRes.json();
      const rulesData = await rulesRes.json();
      const resultsData = await resultsRes.json().catch(() => ({ results: [] }));

      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setGroups((groupsData.groups ?? []).sort((a: Group, b: Group) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setTeams((teamsData.teams ?? []).map((t: any) => ({ id: t.id, name: t.name, logo_url: t.logo_url, accent: t.accent })));
      setRules((rulesData.rules ?? []).map((r: any) => ({
        ...r,
        tie_breakers: r.tie_breakers ? JSON.parse(r.tie_breakers) : null,
        sources: r.sources ? JSON.parse(r.sources) : null,
      })));
      setMatchResults(resultsData.results ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load preview data");
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID change
    loadData();
  }, [tournamentId, loadData]);

  const computeStatsForStage = (stageId: string) => {
    const stageResults = matchResults.filter(r => r.stage_id === stageId && r.status === "published");
    const byTeam = new Map<string, any>();
    const nameById = new Map(teams.map(t => [t.id, t.name]));

    for (const result of stageResults) {
      const existing = byTeam.get(result.team_id) || {
        team_id: result.team_id,
        team_name: nameById.get(result.team_id) ?? result.team_id,
        group_id: result.group_id ?? null,
        matches_played: 0,
        placement_points_total: 0,
        eliminations_total: 0,
        best_placement: Infinity,
        wwcd_count: 0,
        total_points: 0,
      };

      existing.matches_played += 1;
      existing.placement_points_total += result.placement_points || 0;
      existing.eliminations_total += result.eliminations || 0;
      existing.total_points += result.total_points || 0;
      if (result.placement < existing.best_placement) {
        existing.best_placement = result.placement;
      }
      if (result.wwcd) existing.wwcd_count += 1;
      byTeam.set(result.team_id, existing);
    }

    return Array.from(byTeam.values()).map(s => ({
      ...s,
      best_placement: s.best_placement === Infinity ? 0 : s.best_placement,
    }));
  };

  const runPreview = async () => {
    if (!selectedStage) return;
    setError("");
    setPreviewing(true);
    try {
      const stats = computeStatsForStage(selectedStage);
      setStageStats(prev => ({ ...prev, [selectedStage]: stats }));

      const stageRules = rules.filter(r => r.from_stage_id === selectedStage);
      if (stageRules.length === 0) {
        setPreviewResults([]);
        return;
      }

      const response = await fetch(`/api/admin/tournaments/${tournamentId}/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          stage_id: selectedStage,
          stats,
          rules: stageRules,
        }),
      });
      if (!response.ok) throw new Error("Preview failed");
      const data = await response.json();
      setPreviewResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview failed");
    } finally {
      setPreviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading preview data...</p>
      </div>
    );
  }

  const stageRules = rules.filter(r => r.from_stage_id === selectedStage);
  const currentStats = stageStats[selectedStage] ?? [];

  return (
    <div className="admin-preview-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <Eye size={22} aria-hidden="true" />
          Qualification Preview
        </h1>
        <p className="admin-page-subtitle">
          Preview how teams would advance based on current published match results. 
          This is read-only and does not record any advancements.
        </p>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="admin-alert admin-alert-success">
          <span>{success}</span>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Select Stage to Preview</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label">Stage *</label>
              <select className="admin-select" value={selectedStage} onChange={(e) => { setSelectedStage(e.target.value); setPreviewResults(null); }}>
                <option value="">Select stage</option>
                {stages.map(s => <option key={s.id} value={s.id}>{s.stage_name}</option>)}
              </select>
            </div>
          </div>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label">Progression Rules</label>
              <span className="admin-form-value">{stageRules.length}</span>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Published Matches</label>
              <span className="admin-form-value">
                {matchResults.filter(r => r.stage_id === selectedStage && r.status === "published").length}
              </span>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Teams with Stats</label>
              <span className="admin-form-value">{currentStats.length}</span>
            </div>
          </div>
          <div className="admin-actions">
            <button type="button" className="admin-btn admin-btn-primary" onClick={runPreview} disabled={!selectedStage || previewing}>
              {previewing ? <Loader2 className="spin" size={18} /> : <Eye size={18} />} Run Preview
            </button>
          </div>
        </div>
      </div>

      {currentStats.length > 0 && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Current Standings: {stages.find(s => s.id === selectedStage)?.stage_name}</h2>
          </div>
          <div className="admin-card-body">
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Team</th>
                    <th>MP</th>
                    <th>Place Pts</th>
                    <th>Elims</th>
                    <th>WWCD</th>
                    <th>Best Pl.</th>
                    <th>Total Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {currentStats.sort((a, b) => b.total_points - a.total_points).map((s, index) => (
                    <tr key={s.team_id}>
                      <td>{index + 1}</td>
                      <td>{s.team_name}</td>
                      <td>{s.matches_played}</td>
                      <td>{s.placement_points_total}</td>
                      <td>{s.eliminations_total}</td>
                      <td>{s.wwcd_count}</td>
                      <td>{s.best_placement || "—"}</td>
                      <td><b>{s.total_points}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {previewResults && previewResults.length > 0 && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Preview Results</h2>
          </div>
          <div className="admin-card-body">
            {previewResults.map((result) => {
              const rule = rules.find(r => r.id === result.rule_id);
              const fromStage = stages.find(s => s.id === result.from_stage);
              const toStage = stages.find(s => s.id === result.to_stage);
              const group = result.group ? groups.find(g => g.id === result.group) : null;
              return (
                <div key={result.rule_id} className="admin-preview-rule-result">
                  <h3 style={{ margin: "0 0 16px", fontSize: "14px", fontWeight: 600 }}>
                    {fromStage?.stage_name} → {toStage?.stage_name}
                    {group && <span className="admin-text-muted"> · Group: {group.group_name}</span>}
                    <span className="admin-badge admin-badge-draft" style={{ marginLeft: "8px", fontSize: "10px" }}>
                      {result.condition_type.replace(/_/g, " ")}
                    </span>
                    {result.condition_type === "top_n_by_group_plus_wildcards" && rule?.wildcard_count && (
                      <span className="admin-badge admin-badge-upcoming" style={{ marginLeft: "8px", fontSize: "10px" }}>
                        +{rule.wildcard_count} Wildcards
                      </span>
                    )}
                  </h3>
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
                         {result.pool.map((p) => (
                          <tr key={p.team_id} style={{ background: p.advanced ? "var(--green-light)" : "" }}>
                            <td>{p.rank}</td>
                            <td>{p.team_name} {p.advanced && <Star size={14} className="admin-text-amber" />}</td>
                            <td>
                              {p.advanced ? (
                                <span className="admin-badge admin-badge-live">QUALIFIED</span>
                              ) : (
                                <span className="admin-text-muted">Eliminated</span>
                              )}
                            </td>
                            <td>{p.points}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
            <div className="admin-form-actions">
              <button type="button" className="admin-btn admin-btn-secondary" onClick={runPreview}>
                <RefreshCw size={18} /> Refresh Preview
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Condition Type Reference</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-preview-reference">
            <div className="admin-preview-ref-item">
              <h4><code>top_n</code></h4>
              <p>Advances the top N teams from the overall stage standings (cross-group).</p>
            </div>
            <div className="admin-preview-ref-item">
              <h4><code>top_n_by_group</code></h4>
              <p>Advances the top N teams from a specific group only. Requires <code>group_id</code>.</p>
            </div>
            <div className="admin-preview-ref-item">
              <h4><code>top_n_by_group_plus_wildcards</code></h4>
              <p>Advances top N per group, then M wildcards from the remaining pool across all groups.</p>
            </div>
            <div className="admin-preview-ref-item">
              <h4><code>cross_group_wildcards</code></h4>
              <p>Advances top N from the overall stage standings (alias for top_n with wildcard semantics).</p>
            </div>
            <div className="admin-preview-ref-item">
              <h4><code>manual</code></h4>
              <p>No automatic advancement; teams must be added explicitly by admin.</p>
            </div>
            <div className="admin-preview-ref-item">
              <h4>Tie-Breakers</h4>
              <p>Applied in order: Placement Points → Eliminations → Best Placement → Matches Played → WWCD → Total Points. Customizable per rule.</p>
            </div>
            <div className="admin-preview-ref-item">
              <h4>Multi-Rule Processing</h4>
              <p>Rules from the same <code>from_stage</code> are processed in order. Teams advanced by earlier rules are excluded from later rules' pools.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-btn admin-btn-secondary">
          <ArrowLeft size={18} />
          Back to Tournament
        </Link>
        <button type="button" className="admin-btn admin-btn-secondary" onClick={loadData} disabled={loading || previewing}>
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}