import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Plus,
  Trash2,
  Save,
  Play,
  RefreshCw,
} from "lucide-react";

interface Stage { id: string; stage_name: string; display_order?: number }
interface Group { id: string; group_name: string; stage_id?: string; display_order?: number }
interface Advancement {
  team_id: string;
  team_name: string;
  rank: number;
}

export function AdminProgression() {
  const { id } = useParams<{ id: string }>();
  const tournamentId = id ?? "";

  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [draftRules, setDraftRules] = useState<{
    id?: string;
    wildcard_count?: number;
    from_stage_id: string;
    to_stage_id: string;
    advance_count: number;
    condition_type: "top_n" | "top_n_by_group" | "manual" | "top_n_by_group_plus_wildcards" | "cross_group_wildcards";
    group_id: string | null;
  }[]>([]);
  const [newRule, setNewRule] = useState({
    from_stage_id: "",
    to_stage_id: "",
    advance_count: 1,
    condition_type: "top_n" as "top_n" | "top_n_by_group" | "manual" | "top_n_by_group_plus_wildcards" | "cross_group_wildcards",
    group_id: null as string | null,
  });
  const [running, setRunning] = useState<string | null>(null);
  const [runResults, setRunResults] = useState<{ [stageId: string]: Advancement[] }>({});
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
        throw new Error("Failed to load progression data");
      }

      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const rulesData = await rulesRes.json();

      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setGroups((groupsData.groups ?? []).sort((a: Group, b: Group) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setRemovedIds([]);
      setDraftRules((rulesData.progression_rules ?? rulesData.rules ?? []).map((r: any) => ({
        id: r.id,
        wildcard_count: r.wildcard_count,
        from_stage_id: r.from_stage_id,
        to_stage_id: r.to_stage_id,
        advance_count: r.advance_count,
        condition_type: r.condition_type,
        group_id: r.group_id ?? null,
      })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load progression data");
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID change
    loadData();
  }, [tournamentId, loadData]);

  const updateNewRule = (field: string, value: any) => {
    setNewRule(prev => ({ ...prev, [field]: value, ...(["from_stage_id", "condition_type"].includes(field) ? { group_id: null } : {}) }));
  };

  const addRule = () => {
    if (!newRule.from_stage_id || !newRule.to_stage_id) {
      setError("Select both stages");
      return;
    }
    if (newRule.from_stage_id === newRule.to_stage_id) {
      setError("From and to stages must differ");
      return;
    }
    if (newRule.advance_count < 1) {
      setError("Advance count must be positive");
      return;
    }
    if (["top_n_by_group","top_n_by_group_plus_wildcards"].includes(newRule.condition_type) && !newRule.group_id) {
      setError("Select a group for top_n_by_group");
      return;
    }
    const duplicate = draftRules.some(r =>
      r.from_stage_id === newRule.from_stage_id &&
      r.to_stage_id === newRule.to_stage_id &&
      r.group_id === newRule.group_id
    );
    if (duplicate) {
      setError("A rule for this stage pair and group already exists");
      return;
    }
    setDraftRules(prev => [...prev, { ...newRule }]);
    setNewRule({
      from_stage_id: "",
      to_stage_id: "",
      advance_count: 1,
      condition_type: "top_n",
      group_id: null,
    });
    setError("");
  };

  const removeDraftRule = (index: number) => {
    const savedId = draftRules[index]?.id;
    if (savedId) setRemovedIds(ids => [...ids, savedId]);
    setDraftRules(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/tournaments/${tournamentId}/progression`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rules: draftRules, removed_rule_ids: removedIds }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save progression rules");
      }
      setSuccess("Progression rules saved");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save progression rules");
    } finally {
      setSaving(false);
    }
  };

  const runAdvancement = async (stageId: string) => {
    if (removedIds.length || draftRules.some(rule => !rule.id)) {
      setError("Save pending rule changes before computing advancement");
      return;
    }
    setRunning(stageId);
    try {
      const res = await fetch(`/api/admin/tournaments/${tournamentId}/advance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ stage_id: stageId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Advancement failed");
      }
      const data = await res.json();
      setRunResults(prev => ({ ...prev, [stageId]: data.advanced?.flatMap((a: any) => a.teams) ?? [] }));
      setSuccess("Advancement computed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Advancement failed");
    } finally {
      setRunning(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading progression data...</p>
      </div>
    );
  }

  return (
    <div className="admin-progression-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <Play size={22} aria-hidden="true" />
          Progression
        </h1>
        <p className="admin-page-subtitle">
          Define how teams advance between stages, then compute advancement
          from published match results.
        </p>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <Trash2 size={20} />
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
          <h2 className="admin-card-title">Add Progression Rule</h2>
          <p className="admin-form-hint">
            top_n advances the best N teams; top_n_by_group advances the best N
            teams within the chosen group; manual requires admin entry.
          </p>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label htmlFor="progression-from-stage" className="admin-label">From Stage</label>
              <select
                id="progression-from-stage"
                className="admin-select"
                value={newRule.from_stage_id}
                onChange={(e) => updateNewRule("from_stage_id", e.target.value)}
              >
                <option value="">Select from stage</option>
                {stages.map(s => (
                  <option key={s.id} value={s.id}>{s.stage_name}</option>
                ))}
              </select>
            </div>
            <div className="admin-form-group">
              <label htmlFor="progression-to-stage" className="admin-label">To Stage</label>
              <select
                id="progression-to-stage"
                className="admin-select"
                value={newRule.to_stage_id}
                onChange={(e) => updateNewRule("to_stage_id", e.target.value)}
              >
                <option value="">Select to stage</option>
                {stages.map(s => (
                  <option key={s.id} value={s.id}>{s.stage_name}</option>
                ))}
              </select>
            </div>
            <div className="admin-form-group">
              <label htmlFor="progression-advance-count" className="admin-label">Advance Count</label>
              <input
                id="progression-advance-count"
                type="number"
                min="1"
                className="admin-select"
                value={newRule.advance_count}
                onChange={(e) => updateNewRule("advance_count", parseInt(e.target.value) || 1)}
              />
            </div>
            <div className="admin-form-group">
              <label htmlFor="progression-condition" className="admin-label">Condition</label>
              <select
                id="progression-condition"
                className="admin-select"
                value={newRule.condition_type}
                onChange={(e) => updateNewRule("condition_type", e.target.value)}
              >
                <option value="top_n">Top N (stage standings)</option>
                <option value="top_n_by_group">Top N from selected group</option>
                <option value="top_n_by_group_plus_wildcards">Selected group + extra wildcards</option>
                <option value="cross_group_wildcards">Cross-group wildcards</option>
                <option value="manual">Manual</option>
              </select>
            </div>
            {["top_n_by_group","top_n_by_group_plus_wildcards"].includes(newRule.condition_type) && (
              <div className="admin-form-group">
                <label htmlFor="progression-group" className="admin-label">Group</label>
                <select
                  id="progression-group"
                  className="admin-select"
                  value={newRule.group_id ?? ""}
                  onChange={(e) => updateNewRule("group_id", e.target.value || null)}
                >
                  <option value="">Select group</option>
                  {groups.filter(g => g.stage_id === newRule.from_stage_id).map(g => (
                    <option key={g.id} value={g.id}>{g.group_name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={addRule}
            disabled={!newRule.from_stage_id || !newRule.to_stage_id || saving}
          >
            <Plus size={18} />
            Add Rule
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Progression Rules</h2>
        </div>
        <div className="admin-card-body">
          {draftRules.length === 0 ? (
            <div className="admin-empty">
              <p>No progression rules defined yet.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>From → To</th>
                    <th style={{ width: "140px" }}>Condition</th>
                    <th style={{ width: "120px" }}>Group</th>
                    <th style={{ width: "100px" }}>Advance</th>
                    <th style={{ width: "180px" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {draftRules.map((r, index) => {
                    const from = stages.find(s => s.id === r.from_stage_id);
                    const to = stages.find(s => s.id === r.to_stage_id);
                    const group = groups.find(g => g.id === r.group_id);
                    return (
                      <tr key={index}>
                        <td>
                          <span>{from ? from.stage_name : r.from_stage_id}</span>
                          <span className="admin-text-muted"> → </span>
                          <span>{to ? to.stage_name : r.to_stage_id}</span>
                        </td>
                        <td>{r.condition_type.replace(/_/g, " ")}</td>
                        <td>{group ? group.group_name : "—"}</td>
                        <td>{r.advance_count}</td>
                        <td>
                          <button
                            type="button"
                            className="admin-action-btn delete"
                            onClick={() => removeDraftRule(index)}
                            title="Remove"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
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
          <h2 className="admin-card-title">Compute Advancement</h2>
          <p className="admin-form-hint">
            Runs published match results through the progression rules above and
            records which teams advance to the next stage.
          </p>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-row">
            {stages.map((s) => {
              const hasRules = draftRules.some(r => r.from_stage_id === s.id);
              const results = runResults[s.id];
              return (
                <div key={s.id} className="admin-form-group admin-form-group-full">
                  <label className="admin-label">{s.stage_name}</label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    {!hasRules && (
                      <span className="admin-text-muted">No rules defined</span>
                    )}
                    {hasRules && (
                      <>
                        <button
                          type="button"
                          className="admin-btn admin-btn-primary"
                          aria-label={"Compute advancement for " + s.stage_name}
                          onClick={() => runAdvancement(s.id)}
                          disabled={running === s.id || saving}
                        >
                          {running === s.id ? <Loader2 className="spin" size={18} /> : <Play size={18} />}
                          Compute
                        </button>
                        {results && (
                          <div style={{ marginLeft: "10px", fontSize: "13px", color: "#333" }}>
                            {results.length === 0
                              ? "No teams advanced"
                              : results.map(t => ` #{t.rank} ${t.team_name}`).join("")}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-btn admin-btn-secondary">
          <ArrowLeft size={18} />
          Cancel
        </Link>
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />}
          Save Progression Rules
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-secondary"
          onClick={loadData}
          disabled={loading || saving}
        >
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}
