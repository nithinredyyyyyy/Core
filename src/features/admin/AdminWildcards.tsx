import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Save,
  RefreshCw,
  Star,
  Zap,
} from "lucide-react";

interface Stage { id: string; stage_name: string; display_order?: number }
interface Group { id: string; group_name: string; stage_id?: string; display_order?: number }
interface ProgressionRule {
  id: string;
  from_stage_id: string;
  to_stage_id: string;
  advance_count: number;
  condition_type: string;
  group_id: string | null;
  wildcard_count: number | null;
  tie_breakers: any[] | null;
  sources: any[] | null;
}

export function AdminWildcards() {
  const { id } = useParams<{ id: string }>();
  const [tournamentId] = useState(id ?? "");

  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [rules, setRules] = useState<ProgressionRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [stagesRes, groupsRes, rulesRes] = await Promise.all([
        fetch(`/api/admin/tournaments/${tournamentId}/stages`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/groups`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/progression`, { credentials: "include" }),
      ]);

      if (!stagesRes.ok || !groupsRes.ok || !rulesRes.ok) {
        throw new Error("Failed to load wildcard data");
      }

      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const rulesData = await rulesRes.json();

      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setGroups((groupsData.groups ?? []).sort((a: Group, b: Group) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setRules((rulesData.progression_rules ?? rulesData.rules ?? []).map((r: any) => ({
        ...r,
        wildcard_count: r.wildcard_count ?? 0,
      })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load wildcard data");
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID change
    loadData();
  }, [tournamentId, loadData]);

  const updateWildcardCount = (ruleId: string, count: number) => {
    setRules(prev => prev.map(r => r.id !== ruleId ? r : r.condition_type === "cross_group_wildcards" ? { ...r, advance_count: Math.max(1, count) } : { ...r, wildcard_count: Math.max(0, count) }));
  };

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/tournaments/${tournamentId}/progression`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rules: rules.map(r => ({
          id: r.id,
          from_stage_id: r.from_stage_id,
          to_stage_id: r.to_stage_id,
          advance_count: r.advance_count,
          condition_type: r.condition_type,
          group_id: r.group_id,
          wildcard_count: r.wildcard_count,
          tie_breakers: r.tie_breakers,
          sources: r.sources,
        })) }),
      });
      if (!response.ok) throw new Error((await response.json()).error ?? "Failed to save wildcards");
      setSuccess("Wildcard configuration saved");
      setTimeout(() => { loadData(); setSuccess(""); }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const wildcardRules = rules.filter(r => 
    r.condition_type === "top_n_by_group_plus_wildcards" || 
    r.condition_type === "cross_group_wildcards"
  );

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading wildcard data...</p>
      </div>
    );
  }

  return (
    <div className="admin-wildcards-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <Star size={22} aria-hidden="true" />
          Wildcards
        </h1>
        <p className="admin-page-subtitle">
          Configure wildcard slots for cross-group qualification. Wildcards allow additional teams 
          to advance from the overall pool after per-group qualifiers.
        </p>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="admin-alert admin-alert-success">
          <Save size={20} />
          <span>{success}</span>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Wildcard Configuration</h2>
          <p className="admin-form-hint">
            Only rules with condition types <code>top_n_by_group_plus_wildcards</code> or 
            <code>cross_group_wildcards</code> support wildcards. 
            For <code>top_n_by_group_plus_wildcards</code>, wildcards are drawn from the remaining 
            pool after per-group qualifiers. For <code>cross_group_wildcards</code>, all advancement 
            is from the cross-group pool.
          </p>
        </div>
        <div className="admin-card-body">
          {wildcardRules.length === 0 ? (
            <div className="admin-empty">
              <Zap size={48} />
              <h3>No Wildcard Rules</h3>
              <p>Create progression rules with wildcard-compatible condition types in <Link to={`/admin/tournaments/${tournamentId}/progression`}>Progression</Link>.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>From → To</th>
                    <th style={{ width: "180px" }}>Condition</th>
                    <th style={{ width: "120px" }}>Group</th>
                    <th style={{ width: "100px" }}>Direct Advance</th>
                    <th style={{ width: "140px" }}>Wildcard Count</th>
                    <th style={{ width: "140px" }}>Total Advance</th>
                  </tr>
                </thead>
                <tbody>
                  {wildcardRules.map((r) => {
                    const from = stages.find(s => s.id === r.from_stage_id);
                    const to = stages.find(s => s.id === r.to_stage_id);
                    const group = groups.find(g => g.id === r.group_id);
                    const direct = r.condition_type === "top_n_by_group_plus_wildcards" ? r.advance_count : 0;
                    const wildcards = r.condition_type === "cross_group_wildcards" ? r.advance_count : r.wildcard_count ?? 0;
                    const total = direct + wildcards;
                    return (
                      <tr key={r.id}>
                        <td>
                          <span>{from ? from.stage_name : r.from_stage_id}</span>
                          <span className="admin-text-muted"> → </span>
                          <span>{to ? to.stage_name : r.to_stage_id}</span>
                        </td>
                        <td>{r.condition_type.replace(/_/g, " ")}</td>
                        <td>{group ? group.group_name : "—"}</td>
                        <td>{direct}</td>
                        <td>
                          <input
                            type="number"
                            aria-label={"Wildcards from " + (group?.group_name ?? from?.stage_name ?? r.from_stage_id)}
                            min={r.condition_type === "cross_group_wildcards" ? 1 : 0}
                            max="64"
                            className="admin-select"
                            style={{ width: "100px" }}
                            value={wildcards}
                            onChange={(e) => updateWildcardCount(r.id, parseInt(e.target.value) || 0)}
                          />
                        </td>
                        <td><b>{total}</b></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Wildcard Behavior Reference</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-wildcard-reference">
            <h4>top_n_by_group_plus_wildcards</h4>
            <ul>
              <li>Advances <code>advance_count</code> teams from the specified group (per-group qualification)</li>
              <li>Then advances <code>wildcard_count</code> teams from the <strong>remaining pool across all groups</strong></li>
              <li>Wildcards are ranked using the same tie-breakers</li>
              <li>Teams already qualified via per-group are excluded from wildcard pool</li>
            </ul>
            <h4>cross_group_wildcards</h4>
            <ul>
              <li>Advances <code>advance_count</code> teams from the <strong>overall stage standings</strong> (cross-group)</li>
              <li>No per-group qualification; all teams compete in single pool</li>
              <li><code>wildcard_count</code> is not used for this condition type</li>
            </ul>
            <h4>Important Notes</h4>
            <ul>
              <li>Multiple rules from the same <code>from_stage</code> are processed in order</li>
              <li>Teams advanced by earlier rules are excluded from later rules' pools</li>
              <li>This prevents a team from advancing twice from the same stage</li>
              <li>Wildcard count of 0 means no additional teams beyond direct qualifiers</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-btn admin-btn-secondary">
          <ArrowLeft size={18} />
          Back to Tournament
        </Link>
        <button type="button" className="admin-btn admin-btn-primary" onClick={handleSave} disabled={saving || wildcardRules.length === 0}>
          {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />} Save Wildcard Config
        </button>
        <button type="button" className="admin-btn admin-btn-secondary" onClick={loadData} disabled={loading || saving}>
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}