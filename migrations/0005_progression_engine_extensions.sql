-- Migration 0005: Seeding/progression engine extensions
--
-- Extends migration 0004 to support the missing capabilities:
--   * configurable tie-breakers on progression rules
--   * cross-group qualification (top N per group + wildcards from remainder)
--   * multiple sources feeding a stage
--   * group allocation methods
--   * reseeding methods
--   * qualification preview (read-only advance)
--   * progression history (recorded advancement runs)

-- Tie-breakers and wildcard count on progression rules.
ALTER TABLE tournament_progression_rules ADD COLUMN tie_breakers TEXT;
ALTER TABLE tournament_progression_rules ADD COLUMN wildcard_count INTEGER DEFAULT 0 CHECK (wildcard_count >= 0);

-- Multiple sources feeding a to_stage.
CREATE TABLE IF NOT EXISTS tournament_stage_sources (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    rule_id TEXT NOT NULL REFERENCES tournament_progression_rules(id) ON DELETE CASCADE,
    source_type TEXT NOT NULL CHECK (source_type IN ('advancement','seeds','group','explicit')),
    from_stage_id TEXT REFERENCES tournament_stages(id) ON DELETE SET NULL,
    group_id TEXT REFERENCES tournament_groups(id) ON DELETE SET NULL,
    team_ids TEXT,            -- JSON array for explicit sources
    advance_count INTEGER,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    UNIQUE(rule_id, source_type, from_stage_id, group_id)
);
CREATE INDEX idx_tournament_stage_sources_rule ON tournament_stage_sources(rule_id);

-- Recorded group allocations (allocation method used).
CREATE TABLE IF NOT EXISTS tournament_group_allocations (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    stage_id TEXT NOT NULL REFERENCES tournament_stages(id) ON DELETE CASCADE,
    method TEXT NOT NULL CHECK (method IN ('snake','round_robin','randomized','fixed')),
    seed TEXT,
    allocations TEXT NOT NULL, -- JSON array of { team_id, group_id }
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id)
);
CREATE INDEX idx_tournament_group_allocations_stage ON tournament_group_allocations(stage_id);

-- Progression history: each advancement run.
CREATE TABLE IF NOT EXISTS tournament_progression_runs (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    stage_id TEXT NOT NULL REFERENCES tournament_stages(id) ON DELETE CASCADE,
    rule_id TEXT REFERENCES tournament_progression_rules(id) ON DELETE SET NULL,
    advanced_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    advanced_count INTEGER NOT NULL DEFAULT 0,
    preview INTEGER NOT NULL DEFAULT 0,
    created_by TEXT REFERENCES admin_users(id)
);
CREATE INDEX idx_tournament_progression_runs_stage ON tournament_progression_runs(stage_id);
CREATE INDEX idx_tournament_progression_runs_at ON tournament_progression_runs(advanced_at);
