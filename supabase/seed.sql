-- ============================================================================
--  SEED — catalogue réaliste (marques réelles + vraies gammes/modèles)
--  Réinitialise le catalogue puis réinsère. N'affecte PAS la table diagnostics
--  (qui stocke marque/modèle en texte, sans clé étrangère).
-- ============================================================================

-- Contraintes d'unicité (idempotent)
do $$ begin
  alter table brands add constraint brands_name_key unique (name);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table models add constraint models_brand_name_key unique (brand_id, name);
exception when duplicate_object then null; end $$;

-- Repart d'un catalogue propre (cascade : vide aussi models)
truncate table models, brands restart identity cascade;

-- ── Marques ──────────────────────────────────────────────────────────────────
insert into brands (name, is_decathlon) values
  ('B''Twin',          true),   -- enfant (Decathlon)
  ('Elops',            true),   -- ville (Decathlon)
  ('Riverside',        true),   -- ville/trekking (Decathlon)
  ('Rockrider',        true),   -- VTT (Decathlon)
  ('Triban',           true),   -- route entrée de gamme (Decathlon)
  ('Van Rysel',        true),   -- route performance (Decathlon)
  ('Trek',             false),
  ('Giant',            false),
  ('Specialized',      false),
  ('Cannondale',       false),
  ('Cube',             false),
  ('Scott',            false),
  ('Lapierre',         false),
  ('Autre / inconnue', false);

-- ── Modèles (marque, catégorie, nom, prix neuf indicatif) ────────────────────
insert into models (brand_id, category, name, msrp)
select b.id, m.category, m.name, m.msrp
from (values
  -- Elops — ville (Decathlon)
  ('Elops',       'ville',      '100',                 199.00),
  ('Elops',       'ville',      '120',                 259.00),
  ('Elops',       'ville',      '500',                 399.00),
  ('Elops',       'ville',      '520',                 449.00),
  ('Elops',       'ville',      '540',                 499.00),
  ('Elops',       'ville',      '900',                 599.00),
  -- Riverside — ville/trekking (Decathlon)
  ('Riverside',   'ville',      '100',                 279.00),
  ('Riverside',   'ville',      '500',                 449.00),
  ('Riverside',   'ville',      '540',                 549.00),
  ('Riverside',   'ville',      '900',                 799.00),
  -- Rockrider — VTT (Decathlon)
  ('Rockrider',   'vtt',        'ST 100',              249.00),
  ('Rockrider',   'vtt',        'ST 120',              299.00),
  ('Rockrider',   'vtt',        'ST 530',              449.00),
  ('Rockrider',   'vtt',        'EXPL 500',            599.00),
  ('Rockrider',   'vtt',        'EXPL 700',            899.00),
  ('Rockrider',   'vtt',        'Race 900',           1499.00),
  -- B'Twin — enfant (Decathlon)
  ('B''Twin',     'enfant',     'Original 100',         89.00),
  ('B''Twin',     'enfant',     '100 — 14"',            99.00),
  ('B''Twin',     'enfant',     '500 — 16"',           159.00),
  ('B''Twin',     'enfant',     '900 — 20"',           229.00),
  ('B''Twin',     'enfant',     'Racingboy 500 — 24"', 279.00),
  -- Triban / Van Rysel — route (Decathlon)
  ('Triban',      'route',      'RC 120',              549.00),
  ('Triban',      'route',      'RC 500',              749.00),
  ('Triban',      'route',      'GRVL 120',            599.00),
  ('Van Rysel',   'route',      'RCR',                 899.00),
  ('Van Rysel',   'route',      'EDR AF',             1299.00),
  ('Van Rysel',   'route',      'EDR CF',             2199.00),
  ('Van Rysel',   'route',      'NCR CF',             1799.00),
  -- Électriques (Decathlon)
  ('Elops',       'electrique', '120 E',               899.00),
  ('Elops',       'electrique', '900 E',              1299.00),
  ('Elops',       'electrique', 'LD 920 E',           1999.00),
  ('Rockrider',   'electrique', 'E-ST 100',           1499.00),
  ('Rockrider',   'electrique', 'E-ST 500',           2299.00),
  ('Rockrider',   'electrique', 'E-EXPL 700',         2799.00),
  -- Trek
  ('Trek',        'ville',      'FX 1 Disc',           549.00),
  ('Trek',        'ville',      'FX 2 Disc',           699.00),
  ('Trek',        'ville',      'Verve 2',             749.00),
  ('Trek',        'vtt',        'Marlin 4',            549.00),
  ('Trek',        'vtt',        'Marlin 5',            599.00),
  ('Trek',        'vtt',        'Marlin 7',            899.00),
  ('Trek',        'route',      'Domane AL 2',        1099.00),
  ('Trek',        'route',      'Émonda ALR 5',       1899.00),
  ('Trek',        'enfant',     'Précaliber 20',       379.00),
  ('Trek',        'electrique', 'Powerfly 4',         2999.00),
  -- Giant
  ('Giant',       'ville',      'Escape 3',            499.00),
  ('Giant',       'ville',      'Escape 2',            599.00),
  ('Giant',       'vtt',        'Talon 3',             649.00),
  ('Giant',       'vtt',        'Talon 1',             899.00),
  ('Giant',       'route',      'Contend 3',           949.00),
  ('Giant',       'route',      'Defy Advanced 3',    2199.00),
  ('Giant',       'electrique', 'Explore E+ 3',       2799.00),
  -- Specialized
  ('Specialized', 'ville',      'Sirrus 2.0',          749.00),
  ('Specialized', 'ville',      'Sirrus X 3.0',       1099.00),
  ('Specialized', 'vtt',        'Rockhopper 27.5',     699.00),
  ('Specialized', 'vtt',        'Stumpjumper Alloy',  2999.00),
  ('Specialized', 'route',      'Allez',              1099.00),
  ('Specialized', 'enfant',     'Hotwalk',             250.00),
  ('Specialized', 'electrique', 'Turbo Vado 3.0',     3200.00),
  -- Cannondale
  ('Cannondale',  'ville',      'Quick 4',             699.00),
  ('Cannondale',  'ville',      'Treadwell 2',         799.00),
  ('Cannondale',  'vtt',        'Trail 6',             749.00),
  ('Cannondale',  'route',      'Synapse 3',          1299.00),
  ('Cannondale',  'route',      'Topstone 4',         1499.00),
  -- Cube
  ('Cube',        'ville',      'Nature',              699.00),
  ('Cube',        'vtt',        'Aim Pro',             599.00),
  ('Cube',        'vtt',        'Reaction C:62',      1999.00),
  ('Cube',        'route',      'Attain',              899.00),
  ('Cube',        'electrique', 'Kathmandu Hybrid One', 2999.00),
  -- Scott
  ('Scott',       'ville',      'Sub Cross 40',        599.00),
  ('Scott',       'ville',      'Contessa Active 50',  599.00),
  ('Scott',       'vtt',        'Aspect 950',          699.00),
  ('Scott',       'route',      'Speedster 30',       1199.00),
  -- Lapierre
  ('Lapierre',    'vtt',        'Edge 3.7',            599.00),
  ('Lapierre',    'route',      'Sensium 3.0',        1299.00),
  ('Lapierre',    'route',      'Xelius SL 5.0',      2999.00),
  ('Lapierre',    'electrique', 'Overvolt TR 3.5',    3499.00)
) as m(brand_name, category, name, msrp)
join brands b on b.name = m.brand_name;
