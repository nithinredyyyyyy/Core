-- Migration 0006: BGIS 2026 seed (tournament, stages, teams, scoring, tabs, prizes, awards, finals standings)

INSERT OR IGNORE INTO tournaments (id,name,game,date,start_date,end_date,location,prize,status,color,source_url,source_label,description,mark,organizer,format,format_detail,broadcast,tier,season,winner,runner_up,third_place,teams_count,stages_count,published,data_status)
VALUES ('bgis-2026','Battlegrounds Mobile India Series 2026','BGMI','Jan 26 - Mar 29, 2026','2026-01-26','2026-03-29','Chennai / Hyderabad, India','₹4,00,00,000','Completed','rose','https://example.com/bgis-2026','Liquipedia','The fifth edition of the Battlegrounds Mobile India Series, organized by KRAFTON, with 24 teams competing across the national circuit. Break Boundaries.','BGIS','KRAFTON, Tesseract Esports','Squads TPP','Online & Offline - Round 1 to Grand Finals','Liquipedia / BGIS broadcast','A-Tier','2026','Team SouL','Genesis Esports','Orangutan',24,9,1,'verified');

INSERT OR IGNORE INTO tournament_scoring_rules (tournament_id,elimination_points_per_finish,placement_points_by_rank,tie_breakers,notes)
VALUES ('bgis-2026',1,'{"1":10,"2":6,"3":5,"4":4,"5":3,"6":2,"7":1,"8":1}','[{"field":"total_points","direction":"desc"},{"field":"placement_points","direction":"desc"},{"field":"eliminations","direction":"desc"},{"field":"wwcd","direction":"desc"}]','BGIS 2026 placement points; 1 per elimination');

INSERT OR IGNORE INTO tournament_stages (id,tournament_id,stage_name,start_date,end_date,date_label,detail,display_order) VALUES
('bgis2026-round-1','bgis-2026','Round 1','2026-01-26','2026-02-01','Jan 26 - Feb 1','Online - 1,024 teams. 1,016 teams from In-Game Qualifiers and the bottom eight from The Grind Group D. Teams are split into 64 groups of 16 and play six matches each. The top seven from every group plus the next 48 teams qualify for Round 2 (496 teams total).',10),
('bgis2026-round-2','bgis-2026','Round 2','2026-02-05','2026-02-08','Feb 5 - Feb 8','Online - 512 teams. 496 teams from Round 1 join the top eight from The Grind Group D and bottom eight from Group C. Teams are split into 32 groups of 16 and play six matches each. The top seven from every group plus the next 16 teams (240 total) qualify for Round 3.',20),
('bgis2026-round-3','bgis-2026','Round 3','2026-02-12','2026-02-15','Feb 12 - Feb 15','Online - 256 teams. 240 teams from Round 2 join the top eight from The Grind Group C and bottom eight from Group B. Teams are split into 16 groups of 16 and play six matches each. The top six from every group plus the next 16 teams (112 total) qualify for Round 4.',30),
('bgis2026-round-4','bgis-2026','Round 4','2026-02-19','2026-02-22','Feb 19 - Feb 22','Online - 128 teams. 112 teams from Round 3 join the top eight from The Grind Group B and bottom eight from Group A. Teams are split into eight groups of 16 and play six matches each. The top seven from each group advance to Quarter Finals; the next eight teams enter Wildcard.',40),
('bgis2026-quarter-finals','bgis-2026','Quarter Finals','2026-02-26','2026-03-01','Feb 26 - Mar 1','Online - 64 teams. 56 teams from Round 4 join the top eight from The Grind Group A. Four groups of 16 play six matches each. The top 16 teams advance to Semi Finals; teams ranked 17th-40th enter Wildcard.',50),
('bgis2026-wildcard','bgis-2026','Wildcard','2026-03-05','2026-03-08','Mar 5 - Mar 8','Online - 32 teams. 24 teams from Quarter Finals join eight teams from Round 4. Four groups of eight play a round-robin schedule of 12 matches per team. The top eight teams advance to Semi Finals.',60),
('bgis2026-semi-finals','bgis-2026','Semi Finals','2026-03-12','2026-03-15','Mar 12 - Mar 15','Sandhya Convention Center, Hyderabad - 24 teams. Sixteen teams from Quarter Finals and eight from Wildcard are divided into three groups of eight. Double round-robin; each team plays 16 matches. Top eight advance to Grand Finals; the remaining 16 proceed to Survival Stage.',70),
('bgis2026-survival-stage','bgis-2026','Survival Stage','2026-03-16','2026-03-17','Mar 16 - Mar 17','Sandhya Convention Center, Hyderabad - 16 teams. Two matchdays and 12 matches. The top eight teams advance to Grand Finals.',80),
('bgis2026-grand-finals','bgis-2026','Grand Finals','2026-03-27','2026-03-29','Mar 27 - Mar 29','Chennai Trade Centre, Chennai - 16 teams. Three matchdays and 18 matches. Eight teams qualify from Semi Finals and eight from Survival Stage.',90);

INSERT OR IGNORE INTO tournament_groups (id,tournament_id,stage_id,group_name,display_order) VALUES
('bgis2026-semi-a','bgis-2026','bgis2026-semi-finals','Group A',10),
('bgis2026-semi-b','bgis-2026','bgis2026-semi-finals','Group B',20),
('bgis2026-semi-c','bgis-2026','bgis2026-semi-finals','Group C',30);

INSERT OR IGNORE INTO teams (id,name,game,region,rank,points,initials,accent,published) VALUES
('team-soul','Team SouL','BGMI','India',1,173,'TS','rose',1),
('genesis-esports','Genesis Esports','BGMI','India',2,169,'GE','blue',1),
('orangutan','Orangutan','BGMI','India',3,132,'OR','emerald',1),
('victores-sumus','Victores Sumus','BGMI','India',4,128,'VS','amber',1),
('godlike-esports','GodLike Esports','BGMI','India',5,118,'GL','violet',1),
('k9-esports','K9 Esports','BGMI','India',6,117,'K9','cyan',1),
('rntx','RNTX','BGMI','India',7,114,'RN','rose',1),
('wyld-fangs','Wyld Fangs','BGMI','India',8,112,'WF','blue',1),
('vasista-esports','Vasista Esports','BGMI','India',9,103,'VE','emerald',1),
('nebula-esports','Nebula Esports','BGMI','India',10,100,'NE','amber',1),
('learn-from-past','Learn From Past','BGMI','India',11,97,'LF','violet',1),
('meta-ninza','Meta Ninza','BGMI','India',12,95,'MN','cyan',1),
('myth-official','Myth Official','BGMI','India',13,90,'MO','rose',1),
('reckoning-esports','Reckoning Esports','BGMI','India',14,89,'RE','blue',1),
('team-tamilas','Team Tamilas','BGMI','India',15,81,'TT','emerald',1),
('welt-esports','Welt Esports','BGMI','India',16,62,'WE','amber',1),
('troy-tamilans','Troy Tamilans','BGMI','India',17,104,'TT','violet',1),
('evox-esports','EvoX Esports','BGMI','India',18,101,'EX','cyan',1),
('phoenix','Phoenix','BGMI','India',19,77,'PX','rose',1),
('sinewy-esports','Sinewy Esports','BGMI','India',20,67,'SE','blue',1),
('vanguard-esports','Vanguard Esports','BGMI','India',21,84,'VA','emerald',1),
('madkings-esports','Madkings Esports','BGMI','India',22,60,'MK','amber',1),
('4wolf-x-dod','4Wolf x DoD','BGMI','India',23,42,'4W','violet',1),
('nonx-esports','NoNx Esports','BGMI','India',24,108,'NX','cyan',1),
('revenant-xspark','Revenant XSpark','BGMI','India',NULL,0,'RX','rose',1);

INSERT OR IGNORE INTO overall_standings (id,tournament_id,team_id,rank,matches_played,wwcd_count,placement_points_total,elimination_points_total,total_points) VALUES
('os-bgis2026-team-soul','bgis-2026','team-soul',1,18,0,0,0,173),
('os-bgis2026-genesis-esports','bgis-2026','genesis-esports',2,18,0,0,0,169),
('os-bgis2026-orangutan','bgis-2026','orangutan',3,18,0,0,0,132),
('os-bgis2026-victores-sumus','bgis-2026','victores-sumus',4,18,0,0,0,128),
('os-bgis2026-godlike-esports','bgis-2026','godlike-esports',5,18,0,0,0,118),
('os-bgis2026-k9-esports','bgis-2026','k9-esports',6,18,0,0,0,117),
('os-bgis2026-rntx','bgis-2026','rntx',7,18,0,0,0,114),
('os-bgis2026-wyld-fangs','bgis-2026','wyld-fangs',8,18,0,0,0,112),
('os-bgis2026-vasista-esports','bgis-2026','vasista-esports',9,18,0,0,0,103),
('os-bgis2026-nebula-esports','bgis-2026','nebula-esports',10,18,0,0,0,100),
('os-bgis2026-learn-from-past','bgis-2026','learn-from-past',11,18,0,0,0,97),
('os-bgis2026-meta-ninza','bgis-2026','meta-ninza',12,18,0,0,0,95),
('os-bgis2026-myth-official','bgis-2026','myth-official',13,18,0,0,0,90),
('os-bgis2026-reckoning-esports','bgis-2026','reckoning-esports',14,18,0,0,0,89),
('os-bgis2026-team-tamilas','bgis-2026','team-tamilas',15,18,0,0,0,81),
('os-bgis2026-welt-esports','bgis-2026','welt-esports',16,18,0,0,0,62);

INSERT OR IGNORE INTO tournament_prizes (id,tournament_id,place,amount,team_id) VALUES
('prize-bgis2026-1','bgis-2026','1st','₹10000000','team-soul'),
('prize-bgis2026-2','bgis-2026','2nd','₹5000000','genesis-esports'),
('prize-bgis2026-3','bgis-2026','3rd','₹3500000','orangutan'),
('prize-bgis2026-4','bgis-2026','4th','₹2500000','victores-sumus'),
('prize-bgis2026-5','bgis-2026','5th','₹2050000','godlike-esports'),
('prize-bgis2026-6','bgis-2026','6th','₹1600000','k9-esports'),
('prize-bgis2026-7','bgis-2026','7th','₹1400000','revenant-xspark'),
('prize-bgis2026-8','bgis-2026','8th','₹1400000','wyld-fangs'),
('prize-bgis2026-9','bgis-2026','9th','₹1150000','vasista-esports'),
('prize-bgis2026-10','bgis-2026','10th','₹1150000','nebula-esports'),
('prize-bgis2026-11','bgis-2026','11th','₹1000000','learn-from-past'),
('prize-bgis2026-12','bgis-2026','12th','₹1000000','meta-ninza'),
('prize-bgis2026-13','bgis-2026','13th','₹900000','myth-official'),
('prize-bgis2026-14','bgis-2026','14th','₹900000','reckoning-esports'),
('prize-bgis2026-15','bgis-2026','15th','₹800000','team-tamilas'),
('prize-bgis2026-16','bgis-2026','16th','₹800000','welt-esports'),
('prize-bgis2026-17','bgis-2026','17th','₹550000','evox-esports'),
('prize-bgis2026-18','bgis-2026','18th','₹550000','nonx-esports'),
('prize-bgis2026-19','bgis-2026','19th','₹500000','sinewy-esports'),
('prize-bgis2026-20','bgis-2026','20th','₹500000','phoenix'),
('prize-bgis2026-21','bgis-2026','21st','₹500000','troy-tamilans'),
('prize-bgis2026-22','bgis-2026','22nd','₹500000','4wolf-x-dod'),
('prize-bgis2026-23','bgis-2026','23rd','₹400000','madkings-esports'),
('prize-bgis2026-24','bgis-2026','24th','₹400000','vanguard-esports');

INSERT OR IGNORE INTO tournament_awards (id,tournament_id,award,team_id,prize) VALUES
('award-bgis2026-mvp','bgis-2026','MVP','genesis-esports','₹300000'),
('award-bgis2026-fmvp','bgis-2026','Finals MVP','team-soul','₹150000'),
('award-bgis2026-igl','bgis-2026','Best IGL','team-soul','₹200000'),
('award-bgis2026-emerging','bgis-2026','Emerging Star','myth-official','₹100000'),
('award-bgis2026-clutch','bgis-2026','Best Clutch','learn-from-past','₹100000'),
('award-bgis2026-fanfav','bgis-2026','Fan Favorite Team','team-soul','₹100000');

INSERT OR IGNORE INTO tournament_tabs (id,tournament_id,tab_key,tab_label,display_order,is_visible) VALUES
('tab-bgis2026-about','bgis-2026','about','About',10,1),
('tab-bgis2026-format','bgis-2026','format','Format',20,1),
('tab-bgis2026-schedule','bgis-2026','schedule','Tournament schedule',30,1),
('tab-bgis2026-prizes','bgis-2026','prizes','Prize pool',40,1),
('tab-bgis2026-participants','bgis-2026','participants','Participants',50,1),
('tab-bgis2026-results','bgis-2026','results','Results',60,1),
('tab-bgis2026-awards','bgis-2026','awards','Awards',70,1),
('tab-bgis2026-news','bgis-2026','news','Tournament news',80,1),
('tab-bgis2026-standings','bgis-2026','standings','Final standings',90,1);
