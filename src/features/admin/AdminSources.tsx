import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Save,
  RefreshCw,
  Plus,
  Trash2,
  Database,
  GitBranch,
  Users,
  Hash,
  ChevronUp,
  ChevronDown,
  GripVertical,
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
  sources: StageSource[] | null;
}

interface StageSource {
  type: "advancement" | "seeds" | "group" | "explicit";
  from_stage_id: string | null;
  group_id: string | null;
  team_ids: string[] | null;
  advance_count: number | null;
}

const SOURCE_TYPES = [
  { value: "advancement", label: "Advancement", icon: GitBranch, description: "Teams that advanced from a previous stage" },
  { value: "seeds", label: "Seeds", icon: Database, description: "Teams from seed assignments of a stage" },
  { value: "group", label: "Group", icon: Users, description: "Teams from a specific group in a stage" },
  { value: "explicit", label: "Explicit", icon: Hash, description: "Manually specified team IDs" },
];

export function AdminSources() {
  const { id } = useParams<{ id: string }>();
  const [tournamentId] = useState(id ?? "");

  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [rules, setRules] = useState<ProgressionRule[]>([]);
  const [teams, setTeams] = useState<{ id: string; name: string }[]>([]);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [newSource, setNewSource] = useState<Partial<StageSource>>({ type: "advancement" });
  const [explicitTeamIds, setExplicitTeamIds] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [stagesRes, groupsRes, rulesRes, teamsRes] = await Promise.all([
        fetch(`/api/admin/tournaments/${tournamentId}/stages`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/groups`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/progression`, { credentials: "include" }),
        fetch(`/api/teams?limit=200`),
      ]);

      if (!stagesRes.ok || !groupsRes.ok || !rulesRes.ok || !teamsRes.ok) {
        throw new Error("Failed to load sources data");
      }

      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const rulesData = await rulesRes.json();
      const teamsData = await teamsRes.json();

      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setGroups((groupsData.groups ?? []).sort((a: Group, b: Group) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setRules((rulesData.rules ?? []).map((r: any) => ({
        ...r,
        sources: r.sources ? JSON.parse(r.sources) : [],
      })));
      setTeams((teamsData.teams ?? []).map((t: any) => ({ id: t.id, name: t.name })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sources data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tournamentId]);

  const selectedRule = rules.find(r => r.id === selectedRuleId);
  const sources = selectedRule?.sources ?? [];

  const updateSource = (index: number, field: string, value: any) => {
    if (!selectedRule) return;
    const newSources = [...sources];
    newSources[index] = { ...newSources[index], [field]: value };
    setRules(prev => prev.map(r => r.id === selectedRuleId ? { ...r, sources: newSources } : r));
  };

  const addSource = () => {
    if (!selectedRule) return;
    const source: StageSource = {
      type: newSource.type as StageSource["type"],
      from_stage_id: newSource.from_stage_id || null,
      group_id: newSource.group_id || null,
      team_ids: newSource.type === "explicit" ? explicitTeamIds.split(",").map(s => s.trim()).filter(Boolean) : null,
      advance_count: newSource.advance_count || null,
    };
    setRules(prev => prev.map(r => r.id === selectedRuleId ? { ...r, sources: [...sources, source] } : r));
    setNewSource({ type: "advancement" });
    setExplicitTeamIds("");
  };

  const removeSource = (index: number) => {
    if (!selectedRule) return;
    const newSources = sources.filter((_, i) => i !== index);
    setRules(prev => prev.map(r => r.id === selectedRuleId ? { ...r, sources: newSources } : r));
  };

  const moveSource = (index: number, direction: number) => {
    if (!selectedRule) return;
    const newSources = [...sources];
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= newSources.length) return;
    [newSources[index], newSources[newIndex]] = [newSources[newIndex], newSources[index]];
    setRules(prev => prev.map(r => r.id === selectedRuleId ? { ...r, sources: newSources } : r));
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
      if (!response.ok) throw new Error("Failed to save sources");
      setSuccess("Sources saved");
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
        <p>Loading sources data...</p>
      </div>
    );
  }

  return (
    <div className="admin-sources-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <Database size={22} aria-hidden="true" />
          Stage Sources
        </h1>
        <p className="admin-page-subtitle">
          Define multiple sources feeding into a stage. Sources are processed in order; 
          duplicates are removed keeping the first occurrence.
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
                    <th>To Stage</th>
                    <th style={{ width: "180px" }}>Condition</th>
                    <th style={{ width: "120px" }}>Group</th>
                    <th style={{ width: "100px" }}>Advance</th>
                    <th style={{ width: "140px" }}>Sources</th>
                    <th style={{ width: "80px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((r) => {
                    const to = stages.find(s => s.id === r.to_stage_id);
                    const from = stages.find(s => s.id === r.from_stage_id);
                    const group = groups.find(g => g.id === r.group_id);
                    return (
                      <tr key={r.id} style={{ cursor: "pointer" }} onClick={() => setSelectedRuleId(r.id)} className={selectedRuleId === r.id ? "admin-table-row-selected" : ""}>
                        <td>{to ? to.stage_name : r.to_stage_id}</td>
                        <td>{r.condition_type.replace(/_/g, " ")}</td>
                        <td>{group ? group.group_name : "—"}</td>
                        <td>{r.advance_count}</td>
                        <td>
                          {sources.length === 0 ? (
                            <span className="admin-text-muted">No sources configured</span>
                          ) : (
                            sources.map((src, i) => (
                              <span key={i} className="admin-badge admin-badge-draft" style={{ marginRight: "4px", fontSize: "10px" }}>
                                {SOURCE_TYPES.find(t => t.value === src.type)?.label || src.type}
                              </span>
                            ))
                          )}
                        </td>
                        <td>
                          <button type="button" className="admin-action-btn" onClick={(e) => { e.stopPropagation(); setSelectedRuleId(r.id); }} title="Configure">
                            <Database size={16} />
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
              Configure Sources: {stages.find(s => s.id === selectedRule.to_stage_id)?.stage_name}
            </h2>
            <p className="admin-form-hint">Sources are evaluated in order. First occurrence of a team is kept.</p>
          </div>
          <div className="admin-card-body">
            <div className="admin-card">
              <div className="admin-card-header">
                <h3 className="admin-card-title" style={{ fontSize: "14px" }}>Add Source</h3>
              </div>
              <div className="admin-card-body">
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-label">Source Type *</label>
                    <select className="admin-select" value={newSource.type} onChange={(e) => { setNewSource({ type: e.target.value as StageSource["type"] }); }}>
                      {SOURCE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                </div>
                {(newSource.type === "advancement" || newSource.type === "seeds" || newSource.type === "group") && (
                  <div className="admin-form-row">
                    <div className="admin-form-group">
                      <label className="admin-label">From Stage *</label>
                      <select className="admin-select" value={newSource.from_stage_id ?? ""} onChange={(e) => { setNewSource({ ...newSource, from_stage_id: e.target.value || null }); }}>
                        <option value="">Select stage</option>
                        {stages.map(s => <option key={s.id} value={s.id}>{s.stage_name}</option>)}
                      </select>
                    </div>
                    {newSource.type === "group" && (
                      <div className="admin-form-group">
                        <label className="admin-label">Group</label>
                        <select className="admin-select" value={newSource.group_id ?? ""} onChange={(e) => { setNewSource({ ...newSource, group_id: e.target.value || null }); }}>
                          <option value="">All groups</option>
                          {groups.filter(g => g.stage_id === newSource.from_stage_id).map(g => <option key={g.id} value={g.id}>{g.group_name}</option>)}
                        </select>
                      </div>
                    )}
                    <div className="admin-form-group">
                      <label className="admin-label">Advance Count (optional)</label>
                      <input type="number" min="1" className="admin-select" value={newSource.advance_count ?? ""} onChange={(e) => { setNewSource({ ...newSource, advance_count: e.target.value ? parseInt(e.target.value) : null }); }} placeholder="All" />
                    </div>
                  </div>
                )}
                {newSource.type === "explicit" && (
                  <div className="admin-form-row">
                    <div className="admin-form-group admin-form-group-full">
                      <label className="admin-label">Team IDs (comma-separated) *</label>
                      <input type="text" className="admin-select" value={explicitTeamIds} onChange={(e) => setExplicitTeamIds(e.target.value)} placeholder="team-1, team-2, team-3" />
                      <p className="admin-form-hint">Enter team IDs separated by commas. Use the team IDs from the database.</p>
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-label">Advance Count (optional)</label>
                      <input type="number" min="1" className="admin-select" value={newSource.advance_count ?? ""} onChange={(e) => { setNewSource({ ...newSource, advance_count: e.target.value ? parseInt(e.target.value) : null }); }} placeholder="All" />
                    </div>
                  </div>
                )}
                <div className="admin-actions">
                  <button type="button" className="admin-btn admin-btn-primary" onClick={addSource} disabled={!newSource.type || (newSource.type !== "explicit" && !newSource.from_stage_id) || (newSource.type === "explicit" && !explicitTeamIds.trim())}>
                    <Plus size={18} /> Add Source
                  </button>
                </div>
              </div>
            </div>

            {sources.length === 0 ? (
              <div className="admin-empty">
                <p>No sources configured for this rule.</p>
              </div>
            ) : (
              <div className="admin-source-list">
                {sources.map((src, index) => {
                  const typeInfo = SOURCE_TYPES.find(t => t.value === src.type);
                  const fromStage = src.from_stage_id ? stages.find(s => s.id === src.from_stage_id) : null;
                  const fromGroup = src.group_id ? groups.find(g => g.id === src.group_id) : null;
                  return (
                    <div key={index} className="admin-source-row">
                      <div className="admin-source-drag">
                        <GripVertical size={18} className="admin-text-muted" />
                      </div>
                      <div className="admin-source-info">
                        <span className="admin-source-type-badge">
                          {typeInfo?.icon && <typeInfo.icon size={14} />}
                          {typeInfo?.label || src.type}
                        </span>
                        <div className="admin-source-details">
                          {fromStage && <span>From: {fromStage.stage_name}</span>}
                          {fromGroup && <span>Group: {fromGroup.group_name}</span>}
                          {src.advance_count && <span>Limit: {src.advance_count}</span>}
                          {src.type === "explicit" && src.team_ids && <span>Teams: {src.team_ids.length} ({src.team_ids.join(", ")})</span>}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          className="admin-action-btn"
                          onClick={() => moveSource(index, -1)}
                          disabled={index === 0}
                          title="Move up"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button
                          type="button"
                          className="admin-action-btn"
                          onClick={() => moveSource(index, 1)}
                          disabled={index === sources.length - 1}
                          title="Move down"
                        >
                          <ChevronDown size={16} />
                        </button>
                        <button
                          type="button"
                          className="admin-action-btn delete"
                          onClick={() => removeSource(index)}
                          title="Remove"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Source Type Reference</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-source-reference">
            {SOURCE_TYPES.map(t => (
              <div key={t.value} className="admin-source-ref-item">
                <div className="admin-source-ref-header">
                  {t.icon && <t.icon size={18} />}
                  <strong>{t.label}</strong>
                </div>
                <p>{t.description}</p>
                <ul>
                  {t.value === "advancement" && (
                    <>
                      <li>Uses recorded advancements from <code>tournament_advancement</code></li>
                      <li>Filters by <code>from_stage_id</code></li>
                      <li>Optional <code>advance_count</code> limits how many teams to take</li>
                    </>
                  )}
                  {t.value === "seeds" && (
                    <>
                      <li>Uses seed assignments from <code>tournament_seeds</code></li>
                      <li>Filters by <code>stage_id</code> (from_stage_id field)</li>
                      <li>Ordered by seed_number</li>
                    </>
                  )}
                  {t.value === "group" && (
                    <>
                      <li>Uses advancements filtered by group from a stage</li>
                      <li>Requires both <code>from_stage_id</code> and <code>group_id</code></li>
                      <li>Useful for group-specific qualification paths</li>
                    </>
                  )}
                  {t.value === "explicit" && (
                    <>
                      <li>Manually specify team IDs as comma-separated list</li>
                      <li>Useful for invites, hosts, or special entries</li>
                      <li>Teams must exist in the tournament</li>
                    </>
                  )}
                </ul>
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
          {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />} Save Sources
        </button>
        <button type="button" className="admin-btn admin-btn-secondary" onClick={loadData} disabled={loading || saving}>
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}