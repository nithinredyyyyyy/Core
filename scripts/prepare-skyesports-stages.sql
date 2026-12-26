-- Manual review only. Insert the complete schedule into an empty event.
-- If a stage already exists, reconcile manually instead of overwriting it.
WITH schedule(position, name, starts, ends) AS (VALUES
  (1, 'The Gauntlet', '2026-12-27', '2026-12-30'),
  (2, 'The Vanguard', '2027-01-02', '2027-01-03'),
  (3, 'The Conquest', '2027-01-04', '2027-01-06'),
  (4, 'The Final Survival', '2027-01-07', '2027-01-07'),
  (5, 'The Grand Finals', '2027-01-11', '2027-01-14')
)
INSERT INTO tournament_stages (id, tournament_id, stage_name, start_date, end_date, display_order)
SELECT t.id || '-stage-' || s.position, t.id, s.name, s.starts, s.ends, s.position
FROM tournaments t CROSS JOIN schedule s
WHERE t.id = 'skyesports-championship-2026' AND t.stages_count = 5
  AND t.status IN ('Upcoming', 'Live now')
  AND NOT EXISTS (SELECT 1 FROM tournament_stages WHERE tournament_id = 'skyesports-championship-2026');
