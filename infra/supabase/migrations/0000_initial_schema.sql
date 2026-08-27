-- FASE 1: Database Migration Schema for Supabase PostgreSQL

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Player cards master data
CREATE TABLE IF NOT EXISTS public.player_cards_master (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 99),
  position TEXT NOT NULL,
  club TEXT NOT NULL,
  league TEXT NOT NULL,
  nation TEXT NOT NULL,
  pac INTEGER NOT NULL,
  sho INTEGER NOT NULL,
  pas INTEGER NOT NULL,
  dri INTEGER NOT NULL,
  def INTEGER NOT NULL,
  phy INTEGER NOT NULL,
  face_url TEXT,
  rarity TEXT NOT NULL DEFAULT 'COMMON',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS player_master_rating_idx ON public.player_cards_master(rating);
CREATE INDEX IF NOT EXISTS player_master_position_idx ON public.player_cards_master(position);
CREATE INDEX IF NOT EXISTS player_master_club_idx ON public.player_cards_master(club);
CREATE INDEX IF NOT EXISTS player_master_league_idx ON public.player_cards_master(league);
CREATE INDEX IF NOT EXISTS player_master_nation_idx ON public.player_cards_master(nation);

-- 3. Player ownership (user_cards)
CREATE TABLE IF NOT EXISTS public.user_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  master_card_id TEXT NOT NULL REFERENCES public.player_cards_master(id) ON DELETE CASCADE,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS user_cards_user_idx ON public.user_cards(user_id);
CREATE INDEX IF NOT EXISTS user_cards_master_idx ON public.user_cards(master_card_id);

-- 4. Manager master data
CREATE TABLE IF NOT EXISTS public.managers_master (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tactical_style TEXT NOT NULL,
  league TEXT NOT NULL,
  nation TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Manager ownership (user_managers)
CREATE TABLE IF NOT EXISTS public.user_managers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  master_manager_id TEXT NOT NULL REFERENCES public.managers_master(id) ON DELETE CASCADE,
  acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS user_managers_user_idx ON public.user_managers(user_id);

-- 6. Squads
CREATE TABLE IF NOT EXISTS public.squads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'My Squad',
  formation_id TEXT NOT NULL DEFAULT '4-3-3',
  user_manager_id UUID REFERENCES public.user_managers(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS squads_user_idx ON public.squads(user_id);

-- 7. Squad players (squad_positions)
CREATE TABLE IF NOT EXISTS public.squad_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  squad_id UUID NOT NULL REFERENCES public.squads(id) ON DELETE CASCADE,
  user_card_id UUID NOT NULL REFERENCES public.user_cards(id) ON DELETE CASCADE,
  position_code TEXT NOT NULL,
  slot_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT squad_slot_uniq UNIQUE(squad_id, slot_index),
  CONSTRAINT squad_card_uniq UNIQUE(squad_id, user_card_id)
);

CREATE INDEX IF NOT EXISTS squad_positions_squad_idx ON public.squad_positions(squad_id);

-- 8. Currency (user_wallets & wallet_ledger)
CREATE TABLE IF NOT EXISTS public.user_wallets (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  coins INTEGER NOT NULL DEFAULT 1000 CHECK (coins >= 0),
  gems INTEGER NOT NULL DEFAULT 50 CHECK (gems >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wallet_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  currency_type TEXT NOT NULL,
  reason TEXT NOT NULL,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS wallet_ledger_user_idx ON public.wallet_ledger(user_id);
CREATE INDEX IF NOT EXISTS wallet_ledger_idempotency_idx ON public.wallet_ledger(idempotency_key);

-- 9. Player shards
CREATE TABLE IF NOT EXISTS public.user_player_shards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  master_card_id TEXT NOT NULL REFERENCES public.player_cards_master(id) ON DELETE CASCADE,
  shard_amount INTEGER NOT NULL DEFAULT 0 CHECK (shard_amount >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_shard_card_uniq UNIQUE(user_id, master_card_id)
);

CREATE INDEX IF NOT EXISTS user_shards_user_idx ON public.user_player_shards(user_id);

-- 10. Match history
CREATE TABLE IF NOT EXISTS public.match_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  home_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  away_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  is_bot_match BOOLEAN NOT NULL DEFAULT false,
  bot_level TEXT,
  home_score INTEGER NOT NULL DEFAULT 0,
  away_score INTEGER NOT NULL DEFAULT 0,
  seed TEXT NOT NULL,
  events_log_json TEXT,
  status TEXT NOT NULL DEFAULT 'COMPLETED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS match_history_home_idx ON public.match_history(home_user_id);
CREATE INDEX IF NOT EXISTS match_history_away_idx ON public.match_history(away_user_id);

-- Dummy health table
CREATE TABLE IF NOT EXISTS public.dummy_health_check (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
