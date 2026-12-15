-- Migration 0003: Add tournament_tabs table for configurable detail page sections
-- Allows admins to control visibility and order of sections on tournament detail pages

CREATE TABLE tournament_tabs (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    tab_key TEXT NOT NULL, -- 'about', 'format', 'schedule', 'prizes', 'participants', 'results', 'awards', 'news', 'standings'
    tab_label TEXT NOT NULL, -- Display label
    display_order INTEGER NOT NULL DEFAULT 0,
    is_visible INTEGER NOT NULL DEFAULT 1, -- 1 = visible, 0 = hidden
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    UNIQUE(tournament_id, tab_key)
);

CREATE INDEX idx_tournament_tabs_tournament ON tournament_tabs(tournament_id);
CREATE INDEX idx_tournament_tabs_order ON tournament_tabs(tournament_id, display_order);

-- Seed default tabs for existing tournaments
INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-about' as id,
    t.id as tournament_id,
    'about' as tab_key,
    'About' as tab_label,
    10 as display_order,
    1 as is_visible
FROM tournaments t;

INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-format' as id,
    t.id as tournament_id,
    'format' as tab_key,
    'Format' as tab_label,
    20 as display_order,
    1 as is_visible
FROM tournaments t;

INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-schedule' as id,
    t.id as tournament_id,
    'schedule' as tab_key,
    'Tournament schedule' as tab_label,
    30 as display_order,
    1 as is_visible
FROM tournaments t;

INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-prizes' as id,
    t.id as tournament_id,
    'prizes' as tab_key,
    'Prize pool' as tab_label,
    40 as display_order,
    1 as is_visible
FROM tournaments t;

INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-participants' as id,
    t.id as tournament_id,
    'participants' as tab_key,
    'Participants' as tab_label,
    50 as display_order,
    1 as is_visible
FROM tournaments t;

INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-results' as id,
    t.id as tournament_id,
    'results' as tab_key,
    'Results' as tab_label,
    60 as display_order,
    1 as is_visible
FROM tournaments t;

INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-awards' as id,
    t.id as tournament_id,
    'awards' as tab_key,
    'Awards' as tab_label,
    70 as display_order,
    1 as is_visible
FROM tournaments t;

INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-news' as id,
    t.id as tournament_id,
    'news' as tab_key,
    'Tournament news' as tab_label,
    80 as display_order,
    1 as is_visible
FROM tournaments t;

INSERT INTO tournament_tabs (id, tournament_id, tab_key, tab_label, display_order, is_visible)
SELECT 
    'tab-' || t.id || '-standings' as id,
    t.id as tournament_id,
    'standings' as tab_key,
    'Final standings' as tab_label,
    90 as display_order,
    1 as is_visible
FROM tournaments t;