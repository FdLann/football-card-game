-- FASE 1: Row Level Security (RLS) Policies for Supabase PostgreSQL

-- Enable RLS on all user-owned and master data tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_cards_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.managers_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_managers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.squads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.squad_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_player_shards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_history ENABLE ROW LEVEL SECURITY;

-- 1. Users table policies
CREATE POLICY "Allow authenticated read users" ON public.users
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow user update own profile" ON public.users
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- 2. Master Data policies (Read-only for public/authenticated)
CREATE POLICY "Allow public read player_cards_master" ON public.player_cards_master
  FOR SELECT USING (true);

CREATE POLICY "Allow public read managers_master" ON public.managers_master
  FOR SELECT USING (true);

-- 3. User Cards policies (Read own cards only)
CREATE POLICY "Allow user read own cards" ON public.user_cards
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 4. User Managers policies (Read own managers only)
CREATE POLICY "Allow user read own managers" ON public.user_managers
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 5. Squads policies (Read own or active opponent squads; Mutate own squads)
CREATE POLICY "Allow read own or active squads" ON public.squads
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR is_active = true);

CREATE POLICY "Allow user insert own squad" ON public.squads
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow user update own squad" ON public.squads
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Allow user delete own squad" ON public.squads
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 6. Squad Positions policies
CREATE POLICY "Allow read squad positions" ON public.squad_positions
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.squads 
      WHERE squads.id = squad_positions.squad_id 
      AND (squads.user_id = auth.uid() OR squads.is_active = true)
    )
  );

CREATE POLICY "Allow owner mutate squad positions" ON public.squad_positions
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.squads 
      WHERE squads.id = squad_positions.squad_id 
      AND squads.user_id = auth.uid()
    )
  );

-- 7. User Wallets policies (CRITICAL SECURITY: SELECT ONLY for owner, NO client WRITE)
CREATE POLICY "Allow user read own wallet" ON public.user_wallets
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
-- NOTE: No INSERT/UPDATE/DELETE policy for authenticated role! Client CANNOT mutate Coins/Gems directly.

-- 8. Wallet Ledger policies (SELECT ONLY for owner, NO client WRITE)
CREATE POLICY "Allow user read own ledger" ON public.wallet_ledger
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 9. User Player Shards policies (SELECT ONLY for owner)
CREATE POLICY "Allow user read own shards" ON public.user_player_shards
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 10. Match History policies (Read own matches)
CREATE POLICY "Allow user read own match history" ON public.match_history
  FOR SELECT TO authenticated USING (auth.uid() = home_user_id OR auth.uid() = away_user_id);
