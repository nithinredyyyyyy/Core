import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Plus,
  Trash2,
  XCircle,
  CheckCircle,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

interface TournamentFormData {
  id: string;
  name: string;
  edition_label: string;
  archive_series: string;
  archive_year: string;
  is_archive_edition: boolean;
  game: string;
  date: string;
  start_date: string;
  end_date: string;
  location: string;
  prize: string;
  status: string;
  color: string;
  source_url: string;
  source_label: string;
  last_verified_at: string;
  data_status: string;
  data_notes: string;
  as_of: string;
  reference_urls: string[];
  teams_count: string;
  tier: string;
  winner: string;
  runner_up: string;
  points: string;
  description: string;
  mark: string;
  logo_url: string;
  organizer: string;
  format: string;
  format_detail: string;
  broadcast: string;
  stages_count: string;
  matches_count: string;
  third_place: string;
  season: string;
  competition_mode: string;
  event_type: string;
  confirmed_teams: string;
  scoring_rules: {
    elimination_points_per_finish: number;
    placement_points_by_rank: Record<string, number>;
    tie_breakers: string[];
    notes: string;
  };
  tabs: TabFormData[];
}

interface TabFormData {
  id: string;
  tab_key: string;
  tab_label: string;
  display_order: number;
  is_visible: boolean;
}

const initialFormData: TournamentFormData = {
  id: "",
  name: "",
  edition_label: "",
  archive_series: "",
  archive_year: "",
  is_archive_edition: false,
  game: "BGMI",
  date: "",
  start_date: "",
  end_date: "",
  location: "",
  prize: "",
  status: "Upcoming",
  color: "#c8102e",
  source_url: "",
  source_label: "",
  last_verified_at: "",
  data_status: "pending_verification",
  data_notes: "",
  as_of: "",
  reference_urls: [],
  teams_count: "",
  tier: "",
  winner: "",
  runner_up: "",
  points: "",
  description: "",
  mark: "",
  logo_url: "",
  organizer: "",
  format: "",
  format_detail: "",
  broadcast: "",
  stages_count: "",
  matches_count: "",
  third_place: "",
  season: "",
  competition_mode: "",
  event_type: "",
  confirmed_teams: "",
  scoring_rules: {
    elimination_points_per_finish: 1,
    placement_points_by_rank: {
      "1": 15, "2": 12, "3": 10, "4": 8, "5": 6,
      "6": 4, "7": 2, "8": 1
    },
    tie_breakers: ["wins", "placementPoints", "eliminations"],
    notes: ""
  },
  tabs: []
};

const GAME_OPTIONS = ["BGMI", "PUBG Mobile", "PUBG Mobile Lite"];
const STATUS_OPTIONS = ["Upcoming", "Live now", "Completed"];
const DATA_STATUS_OPTIONS = ["pending_verification", "partially_verified", "verified"];
const ARCHIVE_SERIES = ["PMWC", "PMGC", "BGIS", "CEGC", "BMPS", "BMSD", "BMIC", "BGMS", "IN-KR"];
const TIER_OPTIONS = ["S-Tier", "A-Tier", "B-Tier", "C-Tier", "D-Tier"];

const DEFAULT_TABS: TabFormData[] = [
  { id: "", tab_key: "about", tab_label: "About", display_order: 10, is_visible: true },
  { id: "", tab_key: "format", tab_label: "Format", display_order: 20, is_visible: true },
  { id: "", tab_key: "schedule", tab_label: "Tournament schedule", display_order: 30, is_visible: true },
  { id: "", tab_key: "prizes", tab_label: "Prize pool", display_order: 40, is_visible: true },
  { id: "", tab_key: "participants", tab_label: "Participants", display_order: 50, is_visible: true },
  { id: "", tab_key: "results", tab_label: "Results", display_order: 60, is_visible: true },
  { id: "", tab_key: "awards", tab_label: "Awards", display_order: 70, is_visible: true },
  { id: "", tab_key: "news", tab_label: "Tournament news", display_order: 80, is_visible: true },
  { id: "", tab_key: "standings", tab_label: "Final standings", display_order: 90, is_visible: true },
];

export function AdminTournamentForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id && id !== "new";
  const [formData, setFormData] = useState<TournamentFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<"basic" | "scoring" | "tabs" | "advanced">("basic");
  const [placementPointsRows, setPlacementPointsRows] = useState<
    { rank: string; points: string }[]
  >([]);
  const [newReferenceUrl, setNewReferenceUrl] = useState("");
  const [tabs, setTabs] = useState<TabFormData[]>([]);

  const fetchTournament = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/tournaments/${id}`, {
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to fetch tournament");
      const data = await res.json();
      const t = data.tournament;

      // Convert placement points to rows
      const placementRows = t.scoring_rules?.placement_points_by_rank
        ? Object.entries(t.scoring_rules.placement_points_by_rank as Record<string, number>).map(([rank, points]) => ({
            rank,
            points: points.toString()
          }))
        : [];

      setFormData({
        ...initialFormData,
        ...t,
        scoring_rules: {
          ...initialFormData.scoring_rules,
          ...t.scoring_rules,
          placement_points_by_rank: t.scoring_rules?.placement_points_by_rank || initialFormData.scoring_rules.placement_points_by_rank,
          tie_breakers: t.scoring_rules?.tie_breakers || initialFormData.scoring_rules.tie_breakers,
        },
        tabs: t.tabs || []
      });
      setPlacementPointsRows(placementRows);
      // Load tabs from API or use defaults
      if (t.tabs && t.tabs.length > 0) {
        setTabs(t.tabs.map((tab: any) => ({
          id: tab.id,
          tab_key: tab.tab_key,
          tab_label: tab.tab_label,
          display_order: tab.display_order,
          is_visible: tab.is_visible === 1
        })));
      } else {
        setTabs(DEFAULT_TABS);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tournament");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (isEdit) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID change
      fetchTournament();
    } else {
      // Initialize default placement points rows
      const defaultPlacement = Object.entries(initialFormData.scoring_rules.placement_points_by_rank)
        .map(([rank, points]) => ({ rank, points: points.toString() }));
      setPlacementPointsRows(defaultPlacement);
      // Initialize default tabs
      setTabs(DEFAULT_TABS);
    }
  }, [fetchTournament, id, isEdit]);

  const handleChange = (field: keyof TournamentFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedChange = (parent: "scoring_rules", field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      } as any
    }));
  };

  const addPlacementRow = () => {
    setPlacementPointsRows(prev => [...prev, { rank: "", points: "" }]);
  };

  const removePlacementRow = (index: number) => {
    setPlacementPointsRows(prev => prev.filter((_, i) => i !== index));
  };

  const updatePlacementRow = (index: number, field: "rank" | "points", value: string) => {
    setPlacementPointsRows(prev => prev.map((row, i) => 
      i === index ? { ...row, [field]: value } : row
    ));
  };

  const addReferenceUrl = () => {
    if (newReferenceUrl.trim()) {
      handleChange("reference_urls", [...formData.reference_urls, newReferenceUrl.trim()]);
      setNewReferenceUrl("");
    }
  };

  const removeReferenceUrl = (index: number) => {
    handleChange("reference_urls", formData.reference_urls.filter((_, i) => i !== index));
  };

  const updateTab = (index: number, field: keyof TabFormData, value: any) => {
    setTabs(prev => prev.map((tab, i) => 
      i === index ? { ...tab, [field]: value } : tab
    ));
  };

  const moveTab = (index: number, direction: number) => {
    setTabs(prev => {
      const newTabs = [...prev];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= newTabs.length) return prev;
      [newTabs[index], newTabs[newIndex]] = [newTabs[newIndex], newTabs[index]];
      // Update display_order to match new positions
      return newTabs.map((tab, i) => ({ ...tab, display_order: (i + 1) * 10 }));
    });
  };

  const handleSubmit = async (e: React.FormEvent, action: "draft" | "publish") => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      // Build placement points object
      const placementPoints: Record<string, number> = {};
      placementPointsRows.forEach(row => {
        if (row.rank && row.points) {
          placementPoints[row.rank] = parseInt(row.points) || 0;
        }
      });

      const submitData = {
        ...formData,
        is_archive_edition: formData.is_archive_edition ? 1 : 0,
        teams_count: formData.teams_count ? parseInt(formData.teams_count) : null,
        points: formData.points ? parseInt(formData.points) : null,
        stages_count: formData.stages_count ? parseInt(formData.stages_count) : null,
        matches_count: formData.matches_count ? parseInt(formData.matches_count) : null,
        confirmed_teams: formData.confirmed_teams ? parseInt(formData.confirmed_teams) : null,
        scoring_rules: {
          elimination_points_per_finish: formData.scoring_rules.elimination_points_per_finish,
          placement_points_by_rank: placementPoints,
          tie_breakers: formData.scoring_rules.tie_breakers,
          notes: formData.scoring_rules.notes
        },
        tabs: tabs.map(t => ({
          id: t.id || `tab-${formData.id}-${t.tab_key}`,
          tab_key: t.tab_key,
          tab_label: t.tab_label,
          display_order: t.display_order,
          is_visible: t.is_visible ? 1 : 0
        })),
        action // 'draft' or 'publish'
      };

      const url = isEdit 
        ? `/api/admin/tournaments/${id}` 
        : "/api/admin/tournaments";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(submitData)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save tournament");
      }

      setSuccess(true);
       setTimeout(async () => {
         if (isEdit) {
           navigate(`/admin/tournaments/${id}`);
         } else {
           const data = await res.json();
           navigate(`/admin/tournaments/${data.id}/edit`);
         }
       }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading tournament...</p>
      </div>
    );
  }

  return (
    <div className="admin-tournament-form-page">
      <div className="admin-page-header">
        <Link to="/admin/tournaments" className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournaments
        </Link>
        <h1 className="admin-page-title">{isEdit ? "Edit Tournament" : "New Tournament"}</h1>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <XCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="admin-alert admin-alert-success">
          <CheckCircle size={20} />
          <span>Tournament saved successfully!</span>
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, "draft")} className="admin-form">
        <div className="admin-form-tabs">
          <button type="button" className={`admin-tab${activeTab === "basic" ? " active" : ""}`} onClick={() => setActiveTab("basic")}>Basic Info</button>
          <button type="button" className={`admin-tab${activeTab === "scoring" ? " active" : ""}`} onClick={() => setActiveTab("scoring")}>Scoring Rules</button>
          <button type="button" className={`admin-tab${activeTab === "tabs" ? " active" : ""}`} onClick={() => setActiveTab("tabs")}>Detail Page Tabs</button>
          <button type="button" className={`admin-tab${activeTab === "advanced" ? " active" : ""}`} onClick={() => setActiveTab("advanced")}>Advanced</button>
        </div>

        {/* Basic Info Tab */}
        <div className={`admin-tab-panel${activeTab === "basic" ? " active" : ""}`}>
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">Tournament Details</h2>
            </div>
            <div className="admin-card-body">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Tournament ID *</label>
                  <input
                    type="text"
                    value={formData.id}
                    onChange={(e) => handleChange("id", e.target.value)}
                    disabled={isEdit}
                    placeholder="e.g., pmgc-2026"
                    required
                  />
                  {isEdit && <span className="admin-form-hint">Cannot be changed after creation</span>}
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="e.g., PUBG Mobile Global Championship 2026"
                    required
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Edition Label</label>
                  <input
                    type="text"
                    value={formData.edition_label}
                    onChange={(e) => handleChange("edition_label", e.target.value)}
                    placeholder="e.g., 2026"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Archive Series</label>
                  <select
                    value={formData.archive_series}
                    onChange={(e) => handleChange("archive_series", e.target.value)}
                    className="admin-select"
                  >
                    <option value="">None</option>
                    {ARCHIVE_SERIES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Archive Year</label>
                  <input
                    type="text"
                    value={formData.archive_year}
                    onChange={(e) => handleChange("archive_year", e.target.value)}
                    placeholder="e.g., 2026"
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Game *</label>
                  <select
                    value={formData.game}
                    onChange={(e) => handleChange("game", e.target.value)}
                    className="admin-select"
                    required
                  >
                    {GAME_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="admin-select"
                    required
                  >
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Tier</label>
                  <select
                    value={formData.tier}
                    onChange={(e) => handleChange("tier", e.target.value)}
                    className="admin-select"
                  >
                    <option value="">Select tier</option>
                    {TIER_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Date *</label>
                  <input
                    type="text"
                    value={formData.date}
                    onChange={(e) => handleChange("date", e.target.value)}
                    placeholder="e.g., Nov 26 - Dec 13, 2026"
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Start Date</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => handleChange("start_date", e.target.value)}
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">End Date</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => handleChange("end_date", e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Location *</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleChange("location", e.target.value)}
                    placeholder="e.g., Istanbul, Turkey"
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Prize Pool *</label>
                  <input
                    type="text"
                    value={formData.prize}
                    onChange={(e) => handleChange("prize", e.target.value)}
                    placeholder="e.g., $3,000,000"
                    required
                  />
                </div>
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label className="admin-label">Description *</label>
                <textarea
                  className="admin-textarea"
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Tournament description..."
                  required
                  rows={4}
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Organizer *</label>
                  <input
                    type="text"
                    value={formData.organizer}
                    onChange={(e) => handleChange("organizer", e.target.value)}
                    placeholder="e.g., KRAFTON"
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Format *</label>
                  <input
                    type="text"
                    value={formData.format}
                    onChange={(e) => handleChange("format", e.target.value)}
                    placeholder="e.g., 39-team global championship"
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Color</label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => handleChange("color", e.target.value)}
                    className="admin-color-input"
                  />
                </div>
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label className="admin-label">Format Detail</label>
                <textarea
                  className="admin-textarea"
                  value={formData.format_detail}
                  onChange={(e) => handleChange("format_detail", e.target.value)}
                  placeholder="Detailed format description..."
                  rows={3}
                />
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label className="admin-label">Broadcast Info</label>
                <textarea
                  className="admin-textarea"
                  value={formData.broadcast}
                  onChange={(e) => handleChange("broadcast", e.target.value)}
                  placeholder="Broadcast channels, streaming platforms..."
                  rows={2}
                />
              </div>
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">Source & Verification</h2>
            </div>
            <div className="admin-card-body">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Source URL *</label>
                  <input
                    type="url"
                    value={formData.source_url}
                    onChange={(e) => handleChange("source_url", e.target.value)}
                    placeholder="https://..."
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Source Label *</label>
                  <input
                    type="text"
                    value={formData.source_label}
                    onChange={(e) => handleChange("source_label", e.target.value)}
                    placeholder="e.g., Liquipedia, EsportsAmaze"
                    required
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Data Status</label>
                  <select
                    value={formData.data_status}
                    onChange={(e) => handleChange("data_status", e.target.value)}
                    className="admin-select"
                  >
                    {DATA_STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Last Verified</label>
                  <input
                    type="date"
                    value={formData.last_verified_at}
                    onChange={(e) => handleChange("last_verified_at", e.target.value)}
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">As Of</label>
                  <input
                    type="text"
                    value={formData.as_of}
                    onChange={(e) => handleChange("as_of", e.target.value)}
                    placeholder="e.g., Group Stage begins - Nov 29, 2026"
                  />
                </div>
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label className="admin-label">Data Notes</label>
                <textarea
                  className="admin-textarea"
                  value={formData.data_notes}
                  onChange={(e) => handleChange("data_notes", e.target.value)}
                  placeholder="Verification notes, data quality info..."
                  rows={2}
                />
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label className="admin-label">Reference URLs</label>
                <div className="admin-reference-urls">
                  {formData.reference_urls.map((url, index) => (
                    <div key={index} className="admin-reference-url-row">
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => {
                          const newUrls = [...formData.reference_urls];
                          newUrls[index] = e.target.value;
                          handleChange("reference_urls", newUrls);
                        }}
                        placeholder="https://..."
                      />
                      <button
                        type="button"
                        className="admin-action-btn delete"
                        onClick={() => removeReferenceUrl(index)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  <div className="admin-reference-url-add">
                    <input
                      type="url"
                      value={newReferenceUrl}
                      onChange={(e) => setNewReferenceUrl(e.target.value)}
                      placeholder="Add reference URL..."
                    />
                    <button type="button" className="admin-btn admin-btn-secondary" onClick={addReferenceUrl}>
                      <Plus size={16} />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">Media & Branding</h2>
            </div>
            <div className="admin-card-body">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Logo URL</label>
                  <input
                    type="url"
                    value={formData.logo_url}
                    onChange={(e) => handleChange("logo_url", e.target.value)}
                    placeholder="https://... or /images/..."
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Mark (Short Code) *</label>
                  <input
                    type="text"
                    value={formData.mark}
                    onChange={(e) => handleChange("mark", e.target.value)}
                    placeholder="e.g., PMGC"
                    required
                    maxLength={10}
                  />
                </div>
              </div>
        </div>
      </div>
    </div>

    {/* Detail Page Tabs Tab */}
    <div className={`admin-tab-panel${activeTab === "tabs" ? " active" : ""}`}>
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Detail Page Tabs Configuration</h2>
          <p className="admin-form-hint">Control the visibility and order of sections on the tournament detail page</p>
        </div>
        <div className="admin-card-body">
          <div className="admin-tabs-table">
            <div className="admin-tabs-header">
              <span style={{ width: "200px" }}>Section</span>
              <span style={{ width: "120px" }}>Display Label</span>
              <span style={{ width: "100px" }}>Order</span>
              <span style={{ width: "100px" }}>Visible</span>
              <span></span>
            </div>
            {tabs.map((tab, index) => (
              <div key={index} className="admin-tabs-row">
                <span style={{ width: "200px", fontWeight: 500 }}>{tab.tab_key}</span>
                <input
                  type="text"
                  style={{ width: "120px" }}
                  value={tab.tab_label}
                  onChange={(e) => updateTab(index, "tab_label", e.target.value)}
                  placeholder="Label"
                />
                <input
                  type="number"
                  style={{ width: "100px" }}
                  value={tab.display_order}
                  onChange={(e) => updateTab(index, "display_order", parseInt(e.target.value) || 0)}
                  min="0"
                />
                <label className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    checked={tab.is_visible}
                    onChange={(e) => updateTab(index, "is_visible", e.target.checked)}
                  />
                  <span>Yes</span>
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    className="admin-action-btn"
                    onClick={() => moveTab(index, -1)}
                    disabled={index === 0}
                    title="Move up"
                  >
                    <ChevronUp size={16} />
                  </button>
                  <button
                    type="button"
                    className="admin-action-btn"
                    onClick={() => moveTab(index, 1)}
                    disabled={index === tabs.length - 1}
                    title="Move down"
                  >
                    <ChevronDown size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="admin-form-hint">Drag to reorder (use Move Up/Down buttons). Changes apply on save.</p>
        </div>
      </div>
    </div>

    {/* Scoring Rules Tab */}
        <div className={`admin-tab-panel${activeTab === "scoring" ? " active" : ""}`}>
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">Scoring Configuration</h2>
              <p className="admin-form-hint">Configure how placement and elimination points are calculated for this tournament</p>
            </div>
            <div className="admin-card-body">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Elimination Points Per Finish</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={formData.scoring_rules.elimination_points_per_finish}
                    onChange={(e) => handleNestedChange("scoring_rules", "elimination_points_per_finish", parseFloat(e.target.value) || 0)}
                    className="admin-select"
                  />
                </div>
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label className="admin-label">Placement Points by Rank</label>
                <div className="admin-placement-points-table">
                  <div className="admin-placement-header">
                    <span>Rank</span>
                    <span>Points</span>
                    <span></span>
                  </div>
                  {placementPointsRows.map((row, index) => (
                    <div key={index} className="admin-placement-row">
                      <input
                        type="text"
                        value={row.rank}
                        onChange={(e) => updatePlacementRow(index, "rank", e.target.value)}
                        placeholder="1"
                        style={{ width: "80px" }}
                      />
                      <input
                        type="number"
                        value={row.points}
                        onChange={(e) => updatePlacementRow(index, "points", e.target.value)}
                        placeholder="15"
                        min="0"
                        style={{ width: "100px" }}
                      />
                      <button
                        type="button"
                        className="admin-action-btn delete"
                        onClick={() => removePlacementRow(index)}
                        disabled={placementPointsRows.length <= 1}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" className="admin-btn admin-btn-secondary" onClick={addPlacementRow}>
                  <Plus size={16} />
                  Add Rank
                </button>
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label className="admin-label">Tie Breakers (in order of priority)</label>
                <div className="admin-tie-breakers">
                  {formData.scoring_rules.tie_breakers.map((breaker, index) => (
                    <div key={index} className="admin-tie-breaker-row">
                      <select
                        value={breaker}
                        onChange={(e) => {
                          const newBreakers = [...formData.scoring_rules.tie_breakers];
                          newBreakers[index] = e.target.value;
                          handleNestedChange("scoring_rules", "tie_breakers", newBreakers);
                        }}
                        className="admin-select"
                        style={{ flex: 1 }}
                      >
                        <option value="wins">Wins (WWCD)</option>
                        <option value="placementPoints">Placement Points</option>
                        <option value="eliminations">Eliminations</option>
                        <option value="lastMatchHeadToHead">Last Match Head-to-Head</option>
                      </select>
                      <button
                        type="button"
                        className="admin-action-btn delete"
                        onClick={() => {
                          const newBreakers = formData.scoring_rules.tie_breakers.filter((_, i) => i !== index);
                          handleNestedChange("scoring_rules", "tie_breakers", newBreakers);
                        }}
                        disabled={formData.scoring_rules.tie_breakers.length <= 1}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  <button type="button" className="admin-btn admin-btn-secondary" onClick={() => {
                    handleNestedChange("scoring_rules", "tie_breakers", [
                      ...formData.scoring_rules.tie_breakers,
                      "wins"
                    ]);
                  }}>
                    <Plus size={16} />
                    Add Tie Breaker
                  </button>
                </div>
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label className="admin-label">Scoring Notes</label>
                <textarea
                  className="admin-textarea"
                  value={formData.scoring_rules.notes}
                  onChange={(e) => handleNestedChange("scoring_rules", "notes", e.target.value)}
                  placeholder="Additional scoring rules or notes..."
                  rows={2}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Tab */}
        <div className={`admin-tab-panel${activeTab === "advanced" ? " active" : ""}`}>
          <div className="admin-card">
            <div className="admin-card-header">
              <h2 className="admin-card-title">Advanced Settings</h2>
            </div>
            <div className="admin-card-body">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Teams Count</label>
                  <input
                    type="number"
                    value={formData.teams_count}
                    onChange={(e) => handleChange("teams_count", e.target.value)}
                    min="0"
                    className="admin-select"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Points</label>
                  <input
                    type="number"
                    value={formData.points}
                    onChange={(e) => handleChange("points", e.target.value)}
                    min="0"
                    className="admin-select"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Winner</label>
                  <input
                    type="text"
                    value={formData.winner}
                    onChange={(e) => handleChange("winner", e.target.value)}
                    placeholder="Team name"
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Runner Up</label>
                  <input
                    type="text"
                    value={formData.runner_up}
                    onChange={(e) => handleChange("runner_up", e.target.value)}
                    placeholder="Team name"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Third Place</label>
                  <input
                    type="text"
                    value={formData.third_place}
                    onChange={(e) => handleChange("third_place", e.target.value)}
                    placeholder="Team name"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Stages Count</label>
                  <input
                    type="number"
                    value={formData.stages_count}
                    onChange={(e) => handleChange("stages_count", e.target.value)}
                    min="0"
                    className="admin-select"
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Matches Count</label>
                  <input
                    type="number"
                    value={formData.matches_count}
                    onChange={(e) => handleChange("matches_count", e.target.value)}
                    min="0"
                    className="admin-select"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Season</label>
                  <input
                    type="text"
                    value={formData.season}
                    onChange={(e) => handleChange("season", e.target.value)}
                    placeholder="e.g., 2026"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Competition Mode</label>
                  <input
                    type="text"
                    value={formData.competition_mode}
                    onChange={(e) => handleChange("competition_mode", e.target.value)}
                    placeholder="e.g., TPP/FPP"
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-label">Event Type</label>
                  <input
                    type="text"
                    value={formData.event_type}
                    onChange={(e) => handleChange("event_type", e.target.value)}
                    placeholder="e.g., LAN, Online"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Confirmed Teams</label>
                  <input
                    type="number"
                    value={formData.confirmed_teams}
                    onChange={(e) => handleChange("confirmed_teams", e.target.value)}
                    min="0"
                    className="admin-select"
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-label">Archive Edition</label>
                  <select
                    value={formData.is_archive_edition ? "true" : "false"}
                    onChange={(e) => handleChange("is_archive_edition", e.target.value === "true")}
                    className="admin-select"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="admin-form-actions">
          <Link to={isEdit ? `/admin/tournaments/${id}` : "/admin/tournaments"} className="admin-btn admin-btn-secondary">
            <ArrowLeft size={18} />
            Cancel
          </Link>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            {saving ? <Loader2 className="spin" size={18} /> : <>Save as Draft</>}
          </button>
          <button type="button" className="admin-btn admin-btn-primary" onClick={(e) => handleSubmit(e, "publish")} disabled={saving}>
            {saving ? <Loader2 className="spin" size={18} /> : <>Save & Publish</>}
          </button>
        </div>
      </form>
    </div>
  );
}
