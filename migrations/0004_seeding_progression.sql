-- Migration 0004: Dynamic tournament seeding and progression engine
--
-- Allows administrators to:
--   * assign seed numbers to teams within a tournament stage/group
--   * define progression rules that describe how teams advance from one
--     stage to the next (top N overall, top N per group, or manual)
--   * record which teams advanced, computed from published match results

-- Seed assignments: the seed slot a team occupies in a stage or group.
CREATE TABLE tournament_seeds (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    stage_id TEXT REFERENCES tournament_stages(id) ON DELETE CASCADE,
    group_id TEXT REFERENCES tournament_groups(id) ON DELETE CASCADE,
    team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    seed_number INTEGER NOT NULL CHECK (seed_number > 0),
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    updated_by TEXT REFERENCES admin_users(id),
    -- One team per seed slot within a stage (and optional group).
    UNIQUE(tournament_id, stage_id, group_id, seed_number),
    -- A team occupies at most one seed slot per stage.
    UNIQUE(tournament_id, stage_id, team_id),
    -- A team occupies at most one seed slot per group.
    UNIQUE(tournament_id, group_id, team_id)
);

CREATE INDEX idx_tournament_seeds_tournament ON tournament_seeds(tournament_id);
CREATE INDEX idx_tournament_seeds_stage ON tournament_seeds(stage_id);
CREATE INDEX idx_tournament_seeds_group ON tournament_seeds(group_id);
CREATE INDEX idx_tournament_seeds_team ON tournament_seeds(team_id);

-- Progression rules: how teams advance from one stage to the next.
-- condition_type:
--   'top_n'            - advance_count teams from the overall stage standings
--   'top_n_by_group'   - advance_count teams per group (group_id required)
--   'manual'           - advancement recorded explicitly by an admin
CREATE TABLE tournament_progression_rules (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    from_stage_id TEXT NOT NULL REFERENCES tournament_stages(id) ON DELETE CASCADE,
    to_stage_id TEXT NOT NULL REFERENCES tournament_stages(id) ON DELETE CASCADE,
    advance_count INTEGER NOT NULL CHECK (advance_count > 0),
    condition_type TEXT NOT NULL CHECK (
        condition_type IN ('top_n', 'top_n_by_group', 'manual')
    ),
    group_id TEXT REFERENCES tournament_groups(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    updated_by TEXT REFERENCES admin_users(id),
    UNIQUE(from_stage_id, to_stage_id, group_id)
);

CREATE INDEX idx_tournament_progression_rules_tournament ON tournament_progression_rules(tournament_id);
CREATE INDEX idx_tournament_progression_rules_from ON tournament_progression_rules(from_stage_id);
CREATE INDEX idx_tournament_progression_rules_to ON tournament_progression_rules(to_stage_id);

-- Recorded advancements: which team advanced from which stage to which.
CREATE TABLE tournament_advancement (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    from_stage_id TEXT NOT NULL REFERENCES tournament_stages(id) ON DELETE CASCADE,
    to_stage_id TEXT NOT NULL REFERENCES tournament_stages(id) ON DELETE CASCADE,
    match_id TEXT REFERENCES matches(id) ON DELETE SET NULL,
    advanced_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    UNIQUE(tournament_id, team_id, from_stage_id, to_stage_id)
);

CREATE INDEX idx_tournament_advancement_tournament ON tournament_advancement(tournament_id);
CREATE INDEX idx_tournament_advancement_team ON tournament_advancement(team_id);
CREATE INDEX idx_tournament_advancement_from_to ON tournament_advancement(from_stage_id, to_stage_id);
