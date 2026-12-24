import { useCallback, useEffect, useState } from "react";
import { Check, Newspaper, RefreshCw, ScanSearch } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

type NewsDraft = {
  id: string;
  title: string;
  category: string;
  date: string;
  read_time: string | null;
  summary: string;
  content: string | null;
  source_url: string;
  source_label: string;
  image_url: string | null;
  published: number;
};

type FormState = Omit<NewsDraft, "published" | "content" | "image_url"> & {
  content: string;
  image_url: string;
};

const toForm = (draft: NewsDraft): FormState => ({
  id: draft.id,
  title: draft.title || "",
  category: draft.category || "BGMI & PUBG Mobile",
  date: (draft.date || new Date().toISOString()).slice(0, 10),
  read_time: draft.read_time || "3 min read",
  summary: draft.summary || "",
  content: draft.content || "",
  source_url: draft.source_url || "",
  source_label: draft.source_label || "",
  image_url: draft.image_url || "",
});

export function AdminNewsReview() {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState<NewsDraft[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [checks, setChecks] = useState<{ key: string; label: string; count: number; status: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [newsResponse, healthResponse] = await Promise.all([
        fetch("/api/admin/news?published=false&limit=100", { credentials: "include" }),
        fetch("/api/admin/automation", { credentials: "include" }),
      ]);
      if (!newsResponse.ok || !healthResponse.ok) throw new Error("Could not load automation data");
      const newsData = await newsResponse.json() as { articles?: NewsDraft[] };
      const healthData = await healthResponse.json() as { checks?: typeof checks };
      const nextDrafts = newsData.articles ?? [];
      setDrafts(nextDrafts);
      setChecks(healthData.checks ?? []);
      const selected = nextDrafts.find((draft) => draft.id === selectedId) ?? nextDrafts[0];
      setSelectedId(selected?.id ?? "");
      setForm(selected ? toForm(selected) : null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load automation data");
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    // Intentionally loads drafts on mount/selection change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function selectDraft(draft: NewsDraft) {
    setSelectedId(draft.id);
    setForm(toForm(draft));
    setMessage("");
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => current ? { ...current, [key]: value } : current);
  }

  async function runScan() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/automation", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await response.json() as { error?: string; insertedDrafts?: number };
      if (!response.ok) throw new Error(data.error || "News scan failed");
      setMessage(`Scan complete. ${data.insertedDrafts ?? 0} new draft${data.insertedDrafts === 1 ? "" : "s"} added.`);
      await load();
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "News scan failed");
    } finally {
      setBusy(false);
    }
  }

  async function save(publish: boolean) {
    if (!form) return;
    if (publish && form.content.trim().length < 300) {
      setError("Add a detailed report of at least 300 characters before publishing.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/news", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, published: publish }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save article");
      setMessage(publish ? "News published with its detailed report." : "Draft saved.");
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save article");
    } finally {
      setBusy(false);
    }
  }

  const canPublish = ["admin", "publisher"].includes(user?.role.toLowerCase() ?? "");

  return (
    <div className="admin-automation-page">
      <div className="admin-page-header">
        <div>
          <div className="admin-breadcrumb">Automation / News</div>
          <h1 className="admin-page-title">Automation & review</h1>
          <p className="admin-page-subtitle">RSS scans run every six hours. New stories wait here for an editor to complete the report before publication.</p>
        </div>
        <button className="admin-btn admin-btn-secondary" onClick={() => void load()} disabled={loading || busy}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Automated data checks</h2>
          {user?.role.toLowerCase() === "admin" && (
            <button className="admin-btn admin-btn-primary" onClick={() => void runScan()} disabled={busy}>
              <ScanSearch size={16} /> {busy ? "Scanning…" : "Run news scan now"}
            </button>
          )}
        </div>
        <div className="admin-card-body">
          {loading ? <p>Checking data…</p> : (
            <div className="automation-check-grid">
              {checks.map((check) => (
                <div className={`automation-check ${check.status}`} key={check.key}>
                  <span>{check.label}</span>
                  <b>{check.count}</b>
                  <small>{check.status === "ok" ? "Clear" : "Needs review"}</small>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title"><Newspaper size={18} /> News review queue</h2>
          <span className="automation-queue-count">{drafts.length} drafts</span>
        </div>
        <div className="automation-review-layout">
          <aside className="automation-draft-list">
            {drafts.map((draft) => (
              <button key={draft.id} className={draft.id === selectedId ? "selected" : ""} onClick={() => selectDraft(draft)}>
                <b>{draft.title}</b>
                <small>{draft.source_label} · {draft.date}</small>
              </button>
            ))}
            {!loading && drafts.length === 0 && <p className="automation-empty">No drafts waiting for review.</p>}
          </aside>
          {form ? (
            <section className="automation-editor">
              <label className="admin-form-group">Headline<input className="admin-input" value={form.title} onChange={(event) => updateField("title", event.target.value)} maxLength={240} /></label>
              <div className="admin-form-row">
                <label className="admin-form-group">Category<input className="admin-input" value={form.category} onChange={(event) => updateField("category", event.target.value)} maxLength={80} /></label>
                <label className="admin-form-group">Date<input className="admin-input" type="date" value={form.date} onChange={(event) => updateField("date", event.target.value)} /></label>
              </div>
              <label className="admin-form-group">Summary<textarea className="admin-textarea" rows={3} value={form.summary} onChange={(event) => updateField("summary", event.target.value)} maxLength={1200} /></label>
              <label className="admin-form-group">Detailed report · {form.content.trim().length}/300 minimum<textarea className="admin-textarea automation-report" rows={12} value={form.content} onChange={(event) => updateField("content", event.target.value)} maxLength={12000} placeholder="Write the complete report here. Include confirmed facts, context, results or roster details, and what happens next." /></label>
              <div className="admin-form-row">
                <label className="admin-form-group">Source URL<input className="admin-input" type="url" value={form.source_url} onChange={(event) => updateField("source_url", event.target.value)} /></label>
                <label className="admin-form-group">Source name<input className="admin-input" value={form.source_label} onChange={(event) => updateField("source_label", event.target.value)} maxLength={120} /></label>
              </div>
              <div className="admin-form-actions">
                <button className="admin-btn admin-btn-secondary" onClick={() => void save(false)} disabled={busy}>Save draft</button>
                {canPublish && <button className="admin-btn admin-btn-primary" onClick={() => void save(true)} disabled={busy || form.content.trim().length < 300}><Check size={16} /> Publish report</button>}
              </div>
            </section>
          ) : (
            <div className="automation-editor automation-empty">Select a draft to review, or run a news scan to collect new stories.</div>
          )}
        </div>
      </div>
    </div>
  );
}
