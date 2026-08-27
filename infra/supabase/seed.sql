-- FASE 1: Minimal Seed Data for Testing & Verification

-- 1. Insert sample users
INSERT INTO public.users (id, username, avatar_url)
VALUES 
  ('11111111-1111-4111-a111-111111111111', 'ManagerAlpha', 'https://example.com/avatar1.png'),
  ('22222222-2222-4222-a222-222222222222', 'RivalBeta', 'https://example.com/avatar2.png')
ON CONFLICT (id) DO NOTHING;

-- 2. Insert sample master players (EA FC style dataset sample)
INSERT INTO public.player_cards_master (id, name, rating, position, club, league, nation, pac, sho, pas, dri, def, phy, rarity)
VALUES
  ('p_mbappe_91', 'Kylian Mbappé', 91, 'ST', 'Real Madrid', 'La Liga', 'France', 97, 90, 80, 92, 36, 78, 'LEGENDARY'),
  ('p_haaland_91', 'Erling Haaland', 91, 'ST', 'Manchester City', 'Premier League', 'Norway', 89, 93, 70, 80, 45, 88, 'LEGENDARY'),
  ('p_debruyne_90', 'Kevin De Bruyne', 90, 'CM', 'Manchester City', 'Premier League', 'Belgium', 72, 88, 94, 87, 65, 75, 'EPIC'),
  ('p_vandijk_89', 'Virgil van Dijk', 89, 'CB', 'Liverpool', 'Premier League', 'Netherlands', 78, 60, 71, 72, 89, 86, 'EPIC'),
  ('p_alisson_89', 'Alisson Becker', 89, 'GK', 'Liverpool', 'Premier League', 'Brazil', 86, 85, 85, 89, 54, 90, 'RARE')
ON CONFLICT (id) DO NOTHING;

-- 3. Insert sample master managers
INSERT INTO public.managers_master (id, name, tactical_style, league, nation)
VALUES
  ('m_guardiola', 'Pep Guardiola', 'TIKI_TAKA', 'Premier League', 'Spain'),
  ('m_ancelotti', 'Carlo Ancelotti', 'COUNTER', 'La Liga', 'Italy')
ON CONFLICT (id) DO NOTHING;

-- 4. Insert user wallets & initial ledger entries
INSERT INTO public.user_wallets (user_id, coins, gems)
VALUES
  ('11111111-1111-4111-a111-111111111111', 5000, 100),
  ('22222222-2222-4222-a222-222222222222', 2000, 20)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.wallet_ledger (id, user_id, amount, currency_type, reason, idempotency_key)
VALUES
  ('a1111111-1111-4111-a111-111111111111', '11111111-1111-4111-a111-111111111111', 5000, 'COIN', 'INITIAL_BONUS', 'init_coins_u1'),
  ('a2222222-1111-4111-a111-111111111111', '11111111-1111-4111-a111-111111111111', 100, 'GEM', 'INITIAL_BONUS', 'init_gems_u1')
ON CONFLICT (id) DO NOTHING;

-- 5. Insert sample user cards for User Alpha
INSERT INTO public.user_cards (id, user_id, master_card_id, xp, level)
VALUES
  ('c1111111-1111-4111-a111-111111111111', '11111111-1111-4111-a111-111111111111', 'p_mbappe_91', 120, 2),
  ('c2222222-1111-4111-a111-111111111111', '11111111-1111-4111-a111-111111111111', 'p_debruyne_90', 50, 1)
ON CONFLICT (id) DO NOTHING;

-- 6. Insert sample manager ownership
INSERT INTO public.user_managers (id, user_id, master_manager_id)
VALUES
  ('m1111111-1111-4111-a111-111111111111', '11111111-1111-4111-a111-111111111111', 'm_guardiola')
ON CONFLICT (id) DO NOTHING;

-- 7. Insert sample squad for User Alpha
INSERT INTO public.squads (id, user_id, name, formation_id, user_manager_id, is_active)
VALUES
  ('s1111111-1111-4111-a111-111111111111', '11111111-1111-4111-a111-111111111111', 'Alpha Dream Team', '4-3-3', 'm1111111-1111-4111-a111-111111111111', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.squad_positions (id, squad_id, user_card_id, position_code, slot_index)
VALUES
  ('p1111111-1111-4111-a111-111111111111', 's1111111-1111-4111-a111-111111111111', 'c1111111-1111-4111-a111-111111111111', 'ST', 0),
  ('p2222222-1111-4111-a111-111111111111', 's1111111-1111-4111-a111-111111111111', 'c2222222-1111-4111-a111-111111111111', 'CM', 1)
ON CONFLICT (id) DO NOTHING;
