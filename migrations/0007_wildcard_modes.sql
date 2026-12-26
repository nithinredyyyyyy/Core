-- Keep 0004's condition_type constraint and all existing rule/history references.
-- Older readers see a manual rule and cannot auto-advance the wrong teams.
ALTER TABLE tournament_progression_rules ADD COLUMN wildcard_mode TEXT
CHECK (wildcard_mode IS NULL OR (
  condition_type = 'manual' AND (
    (wildcard_mode = 'top_n_by_group_plus_wildcards' AND group_id IS NOT NULL)
    OR (wildcard_mode = 'cross_group_wildcards' AND group_id IS NULL)
  )
));
