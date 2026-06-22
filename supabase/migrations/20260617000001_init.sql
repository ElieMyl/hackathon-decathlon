-- ============================================================================
--  Decathlon Seconde Vie — schéma minimal (hackathon, sans login)
--  3 tables : brands, models (pour le select) + diagnostics (enregistrement)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ── Marques ──────────────────────────────────────────────────────────────────
create table brands (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  is_decathlon boolean not null default false
);

-- ── Modèles (liés à une marque, pour le select en cascade) ───────────────────
create table models (
  id        uuid primary key default gen_random_uuid(),
  brand_id  uuid not null references brands(id) on delete cascade,
  category  text,                       -- ville | vtt | enfant | route | electrique
  name      text not null,
  msrp      numeric(10,2)               -- prix neuf indicatif (optionnel)
);
create index idx_models_brand on models(brand_id);

-- ── Diagnostics (un enregistrement à plat par diagnostic terminé) ────────────
create table diagnostics (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  vendeur       text,                   -- nom du vendeur (saisi dans le parcours)
  client_email  text,                   -- email client (pour l'envoi du diagnostic)
  categorie     text,
  marque        text,
  modele        text,
  age           text,
  prix_achat    numeric(10,2),
  etat_general  text,                   -- bon | usure | endommage
  composants    jsonb not null default '{}'::jsonb,  -- {"freins":"bon","pneus":"reviser",...}
  score         int,
  prix_ref      numeric(10,2),
  cout_remise   numeric(10,2),
  prix_final    numeric(10,2),
  decision      text                    -- accepte | conditionnel | refuse
);

-- ── RLS : pas de login, on autorise la clé anon ──────────────────────────────
alter table brands      enable row level security;
alter table models      enable row level security;
alter table diagnostics enable row level security;

create policy "read_brands"  on brands      for select using (true);
create policy "read_models"  on models      for select using (true);
create policy "insert_diag"  on diagnostics for insert with check (true);
create policy "read_diag"    on diagnostics for select using (true);
create policy "update_diag"  on diagnostics for update using (true) with check (true);

-- ────────────────────────────────────────────────────────────────────────────
--  PHOTO du vélo : colonne + bucket de stockage public
-- ────────────────────────────────────────────────────────────────────────────
alter table diagnostics add column if not exists photo_url text;
alter table diagnostics add column if not exists facture_url text;
alter table diagnostics add column if not exists photos jsonb not null default '[]'::jsonb;

insert into storage.buckets (id, name, public)
values ('diagnostic-photos', 'diagnostic-photos', true)
on conflict (id) do nothing;

-- Upload autorisé (pas de login → clé anon), lecture publique via l'URL du bucket
create policy "upload_photos" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'diagnostic-photos');
create policy "read_photos" on storage.objects
  for select using (bucket_id = 'diagnostic-photos');

-- ────────────────────────────────────────────────────────────────────────────
--  PDF du compte rendu : bucket public (le QR code pointe vers cette URL)
-- ────────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('diagnostic-pdfs', 'diagnostic-pdfs', true)
on conflict (id) do nothing;

create policy "upload_pdfs" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'diagnostic-pdfs');
create policy "read_pdfs" on storage.objects
  for select using (bucket_id = 'diagnostic-pdfs');
