import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Save,
  RefreshCw,
  Plus,
  Trash2,
  GripVertical,
  ChevronUp,
  ChevronDown,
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
  tie_breakers: { key: string; direction: "asc" | "desc" }[] | null;
  sources: any[] | null;
}

const TIE_BREAKER_OPTIONS = [
  { key: "placement_points_total", label: "Placement Points (Total)", defaultDirection: "desc" },
  { key: "eliminations_total", label: "Eliminations (Total)", defaultDirection: "desc" },
  { key: "best_placement", label: "Best Placement", defaultDirection: "asc" },
  { key: "matches_played", label: "Matches Played", defaultDirection: "desc" },
  { key: "wwcd_count", label: "WWCD Count", defaultDirection: "desc" },
  { key: "total_points", label: "Total Points", defaultDirection: "desc" },
];

export function AdminTieBreakers() {
  const { id } = useParams<{ id: string }>();
  const [tournamentId] = useState(id ?? "");

  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [rules, setRules] = useState<ProgressionRule[]>([]);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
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
        throw new Error("Failed to load tie-breaker data");
      }

      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const rulesData = await rulesRes.json();

      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setGroups((groupsData.groups ?? []).sort((a: Group, b: Group) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setRules((rulesData.rules ?? []).map((r: any) => ({
        ...r,
        tie_breakers: r.tie_breakers ? JSON.parse(r.tie_breakers) : null,
        sources: r.sources ? JSON.parse(r.sources) : null,
      })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tie-breaker data");
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID change
    loadData();
  }, [tournamentId, loadData]);

  const selectedRule = rules.find(r => r.id === selectedRuleId);
  const ruleTieBreakers = selectedRule?.tie_breakers ?? [];

  const updateTieBreakers = (newTieBreakers: { key: string; direction: "asc" | "desc" }[]) => {
    if (!selectedRule) return;
    setRules(prev => prev.map(r => r.id === selectedRuleId ? { ...r, tie_breakers: newTieBreakers } : r));
  };

  const addTieBreaker = () => {
    const newTb = { key: "placement_points_total", direction: "desc" as "asc" | "desc" };
    updateTieBreakers([...ruleTieBreakers, newTb]);
  };

  const removeTieBreaker = (index: number) => {
    updateTieBreakers(ruleTieBreakers.filter((_, i) => i !== index));
  };

  const updateTieBreakerKey = (index: number, key: string) => {
    const newTbs = [...ruleTieBreakers];
    newTbs[index] = { ...newTbs[index], key };
    updateTieBreakers(newTbs);
  };

  const updateTieBreakerDirection = (index: number, direction: "asc" | "desc") => {
    const newTbs = [...ruleTieBreakers];
    newTbs[index] = { ...newTbs[index], direction };
    updateTieBreakers(newTbs);
  };

  const moveTieBreaker = (index: number, direction: number) => {
    const newTbs = [...ruleTieBreakers];
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= newTbs.length) return;
    [newTbs[index], newTbs[newIndex]] = [newTbs[newIndex], newTbs[index]];
    updateTieBreakers(newTbs);
  };

  const handleSave = async () => {
    if (!selectedRule) return;
    setError("");
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/tournaments/${tournamentId}/progression`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rules: rules.map(r => ({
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
      if (!response.ok) throw new Error("Failed to save tie-breakers");
      setSuccess("Tie-breakers saved");
      setTimeout(() => { loadData(); setSuccess(""); }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading tie-breaker data...</p>
      </div>
    );
  }

  return (
    <div className="admin-tiebreakers-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <GripVertical size={22} aria-hidden="true" />
          Tie-Breakers
        </h1>
        <p className="admin-page-subtitle">
          Configure tie-breaking rules for progression. Priority is top-to-bottom.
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
          <h2 className="admin-card-title">Select Progression Rule</h2>
        </div>
        <div className="admin-card-body">
          {rules.length === 0 ? (
            <div className="admin-empty">
              <p>No progression rules defined. Create rules in <Link to={`/admin/tournaments/${tournamentId}/progression`}>Progression</Link> first.</p>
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
                    <th style={{ width: "140px" }}>Tie-Breakers</th>
                    <th style={{ width: "80px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((r) => {
                    const from = stages.find(s => s.id === r.from_stage_id);
                    const to = stages.find(s => s.id === r.to_stage_id);
                    const group = groups.find(g => g.id === r.group_id);
                    const tbs = r.tie_breakers ?? [];
                    return (
                      <tr key={r.id} style={{ cursor: "pointer" }} onClick={() => setSelectedRuleId(r.id)} className={selectedRuleId === r.id ? "admin-table-row-selected" : ""}>
                        <td>
                          <span>{from ? from.stage_name : r.from_stage_id}</span>
                          <span className="admin-text-muted"> → </span>
                          <span>{to ? to.stage_name : r.to_stage_id}</span>
                        </td>
                        <td>{r.condition_type.replace(/_/g, " ")}</td>
                        <td>{group ? group.group_name : "—"}</td>
                        <td>{r.advance_count}</td>
                        <td>
                          {tbs.length === 0 ? (
                            <span className="admin-text-muted">Default (placement pts, elims, best place, matches)</span>
                          ) : (
                            tbs.map((tb, i) => (
                              <span key={i} className="admin-badge admin-badge-draft" style={{ marginRight: "4px", fontSize: "10px" }}>
                                {TIE_BREAKER_OPTIONS.find(o => o.key === tb.key)?.label || tb.key} ({tb.direction})
                              </span>
                            ))
                          )}
                        </td>
                        <td>
                          <button type="button" className="admin-action-btn" onClick={(e) => { e.stopPropagation(); setSelectedRuleId(r.id); }} title="Configure">
                            <GripVertical size={16} />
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

      {selectedRule && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">
              Configure Tie-Breakers: {stages.find(s => s.id === selectedRule.from_stage_id)?.stage_name} → {stages.find(s => s.id === selectedRule.to_stage_id)?.stage_name}
            </h2>
            <p className="admin-form-hint">Drag to reorder. Higher priority tie-breakers are applied first.</p>
          </div>
          <div className="admin-card-body">
            {ruleTieBreakers.length === 0 ? (
              <div className="admin-empty">
                <p>No custom tie-breakers configured. Using defaults.</p>
                <button type="button" className="admin-btn admin-btn-primary" onClick={addTieBreaker}>
                  <Plus size={18} /> Add First Tie-Breaker
                </button>
              </div>
            ) : (
              <div className="admin-tiebreaker-list">
                {ruleTieBreakers.map((tb, index) => (
                  <div key={index} className="admin-tiebreaker-row">
                    <div className="admin-tiebreaker-drag">
                      <GripVertical size={18} className="admin-text-muted" />
                    </div>
                    <select
                      className="admin-select"
                      style={{ flex: 1, maxWidth: "300px" }}
                      value={tb.key}
                      onChange={(e) => updateTieBreakerKey(index, e.target.value)}
                    >
                      {TIE_BREAKER_OPTIONS.map(opt => (
                        <option key={opt.key} value={opt.key}>{opt.label}</option>
                      ))}
                    </select>
                    <select
                      className="admin-select"
                      style={{ width: "120px" }}
                      value={tb.direction}
                      onChange={(e) => updateTieBreakerDirection(index, e.target.value as "asc" | "desc")}
                    >
                      <option value="desc">Descending (higher wins)</option>
                      <option value="asc">Ascending (lower wins)</option>
                    </select>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="admin-action-btn"
                        onClick={() => moveTieBreaker(index, -1)}
                        disabled={index === 0}
                        title="Move up"
                      >
                        <ChevronUp size={16} />
                      </button>
                      <button
                        type="button"
                        className="admin-action-btn"
                        onClick={() => moveTieBreaker(index, 1)}
                        disabled={index === ruleTieBreakers.length - 1}
                        title="Move down"
                      >
                        <ChevronDown size={16} />
                      </button>
                      <button
                        type="button"
                        className="admin-action-btn delete"
                        onClick={() => removeTieBreaker(index)}
                        title="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button type="button" className="admin-btn admin-btn-secondary" onClick={addTieBreaker}>
              <Plus size={18} />
              Add Tie-Breaker
            </button>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Default Tie-Breaker Order</h2>
        </div>
        <div className="admin-card-body">
          <p className="admin-form-hint">When no custom tie-breakers are configured, this default order is used:</p>
          <div className="admin-tiebreaker-defaults">
            {TIE_BREAKER_OPTIONS.map((opt, index) => (
              <div key={opt.key} className="admin-tiebreaker-default-row">
                <span className="admin-tiebreaker-index">{index + 1}.</span>
                <span>{opt.label}</span>
                <span className={`admin-badge ${opt.defaultDirection === "desc" ? "admin-badge-live" : "admin-badge-upcoming"}`}>
                  {opt.defaultDirection === "desc" ? "Higher wins" : "Lower wins"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-btn admin-btn-secondary">
          <ArrowLeft size={18} />
          Back to Tournament
        </Link>
        <button type="button" className="admin-btn admin-btn-primary" onClick={handleSave} disabled={saving || !selectedRule}>
          {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />} Save Tie-Breakers
        </button>
        <button type="button" className="admin-btn admin-btn-secondary" onClick={loadData} disabled={loading || saving}>
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}