import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { parse } from 'csv-parse/sync';
import { PlayerCardMasterSchema, PlayerCardMaster, PlayerRarity } from '@game/shared-types';
import { getRarityFromOvr, PROPOSED_RARITY_THRESHOLDS } from '@game/game-config';
import { createDbClient, playerCardsMaster } from '../src/index.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load apps/server/.env environment variables automatically
dotenv.config({ path: path.resolve(__dirname, '../../../apps/server/.env') });
dotenv.config();

// Parse command line arguments
const args = process.argv.slice(2);
const modeArg = args.find((a) => a.startsWith('--mode='))?.split('=')[1] || 'real';
const limitArg = parseInt(args.find((a) => a.startsWith('--limit='))?.split('=')[1] || '500', 10);
const printHeadersOnly = args.includes('--print-headers-only');

// Paths (resolved relative to workspace root)
const WORKSPACE_ROOT = path.resolve(__dirname, '../../..');
const CSV_PATH = path.resolve(WORKSPACE_ROOT, 'infra/dataset/FC26_20250921.csv');
const ALT_CSV_PATH = path.resolve(WORKSPACE_ROOT, 'packages/db/scripts/data/fc26-players.csv');
const DATA_DIR = path.resolve(WORKSPACE_ROOT, 'packages/db/scripts/data');
const MAPPING_JSON_PATH = path.join(DATA_DIR, 'fc26-name-mappings.json');
const LOG_PATH = path.join(DATA_DIR, 'import-skipped.log');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Fictional name pools for realistic generation
const FIRST_NAMES = [
  'Lucas', 'Mateo', 'Julian', 'Gabriel', 'Leo', 'Marcus', 'Ethan', 'Oliver', 'Kai', 'Noah',
  'Victor', 'Hugo', 'Adrian', 'Oscar', 'Arthur', 'Felix', 'Diego', 'Bruno', 'Xavier', 'Rafael',
  'Sandro', 'Milan', 'Dante', 'Roman', 'Enzo', 'Leon', 'Nico', 'Tomas', 'Robin', 'Jonas'
];

const LAST_NAMES = [
  'Vance', 'Sterling', 'Thorne', 'Mercer', 'Vane', 'Cross', 'Novak', 'Sutton', 'Sinclair', 'Wilder',
  'Vanguard', 'Kensington', 'Valence', 'Belmont', 'Hawk', 'Davenport', 'Storm', 'Winter', 'Ritter', 'Castillo',
  'Moreno', 'Silva', 'Santos', 'Fontana', 'Rossi', 'Lindqvist', 'Bauer', 'Dupont', 'Kovac', 'Jansen'
];

function generateFictionalName(originalName: string, id: string, nameMap: Record<string, string>): string {
  if (nameMap[originalName]) {
    return nameMap[originalName];
  }
  
  // Deterministic seed based on player ID/name to keep name generation consistent across runs
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);
  const first = FIRST_NAMES[absHash % FIRST_NAMES.length];
  const last = LAST_NAMES[(absHash + 7) % LAST_NAMES.length];
  const fictional = `${first} ${last}`;

  nameMap[originalName] = fictional;
  return fictional;
}

async function main() {
  console.log('\n======================================================');
  console.log('⚽ EA FC 26 DATA IMPORT PIPELINE — FASE 1.5');
  console.log('======================================================\n');

  const targetPath = fs.existsSync(CSV_PATH) ? CSV_PATH : ALT_CSV_PATH;
  if (!fs.existsSync(targetPath)) {
    console.error(`❌ CSV File not found at: ${CSV_PATH} or ${ALT_CSV_PATH}`);
    console.error('Please place your Kaggle CSV file in infra/dataset/FC26_20250921.csv or packages/db/scripts/data/fc26-players.csv');
    process.exit(1);
  }

  console.log(`📁 Loading CSV File: ${targetPath}`);
  const fileContent = fs.readFileSync(targetPath, 'utf-8');

  // 1. Read CSV Records
  const records: Record<string, string>[] = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  if (records.length === 0) {
    console.error('❌ CSV File is empty.');
    process.exit(1);
  }

  // Print Headers
  const csvHeaders = Object.keys(records[0]);
  console.log('\n📋 CSV HEADERS FOUND IN DATASET:');
  console.log('------------------------------------------------------');
  console.log(csvHeaders.join(', '));
  console.log('------------------------------------------------------');
  console.log(`Total Rows Read from CSV: ${records.length}\n`);

  if (printHeadersOnly) {
    console.log('ℹ️ --print-headers-only flag detected. Exiting before import.');
    return;
  }

  // Load existing name mappings if fictional mode
  let nameMap: Record<string, string> = {};
  if (fs.existsSync(MAPPING_JSON_PATH)) {
    try {
      nameMap = JSON.parse(fs.readFileSync(MAPPING_JSON_PATH, 'utf-8'));
    } catch {
      nameMap = {};
    }
  }

  // 2. Mapping Column Table Definition
  console.log('🎯 PROPOSED FIELD MAPPING & SCHEMAS:');
  console.table([
    { SchemaField: 'id', CSVColumn: 'player_id', Transform: 'Prefix with p_' },
    { SchemaField: 'name', CSVColumn: 'short_name / long_name', Transform: modeArg === 'real' ? 'Real Name' : 'Fictional Name Generator' },
    { SchemaField: 'rating (OVR)', CSVColumn: 'overall', Transform: 'Integer (1-99)' },
    { SchemaField: 'position', CSVColumn: 'player_positions', Transform: 'First position from comma-separated list' },
    { SchemaField: 'club', CSVColumn: 'club_name', Transform: 'Default "Free Agent" if empty' },
    { SchemaField: 'league', CSVColumn: 'league_name', Transform: 'Default "Unknown League" if empty' },
    { SchemaField: 'nation', CSVColumn: 'nationality_name', Transform: 'Default "Unknown Nation" if empty' },
    { SchemaField: 'pac', CSVColumn: 'pace', Transform: 'Integer (Fallback 50 for GK)' },
    { SchemaField: 'sho', CSVColumn: 'shooting', Transform: 'Integer (Fallback 50 for GK)' },
    { SchemaField: 'pas', CSVColumn: 'passing', Transform: 'Integer (Fallback 50 for GK)' },
    { SchemaField: 'dri', CSVColumn: 'dribbling', Transform: 'Integer (Fallback 50 for GK)' },
    { SchemaField: 'def', CSVColumn: 'defending', Transform: 'Integer (Fallback 50 for GK)' },
    { SchemaField: 'phy', CSVColumn: 'physic', Transform: 'Integer (Fallback 50 for GK)' },
    { SchemaField: 'faceUrl', CSVColumn: 'player_face_url', Transform: 'Nullable String URL' },
    { SchemaField: 'rarity', CSVColumn: 'overall (OVR)', Transform: 'Calculated from OVR Rarity Thresholds' },
  ]);

  console.log('\n💎 PROPOSED RARITY THRESHOLDS (packages/game-config):');
  console.table(PROPOSED_RARITY_THRESHOLDS);

  // 3. Process & Validate Records
  const sliceRecords = limitArg > 0 ? records.slice(0, limitArg) : records;
  console.log(`\n⏳ Processing ${sliceRecords.length} records (Mode: ${modeArg.toUpperCase()}, Limit: ${limitArg})...\n`);

  const validCards: PlayerCardMaster[] = [];
  const skippedLogs: string[] = [];
  const rarityDist: Record<string, number> = { COMMON: 0, RARE: 0, EPIC: 0, LEGENDARY: 0 };
  const posDist: Record<string, number> = {};

  for (const row of sliceRecords) {
    const rawId = row['player_id'] || Math.random().toString(36).substring(7);
    const cardId = `p_${rawId}`;
    const rawName = row['short_name'] || row['long_name'] || 'Unknown Player';

    const displayName = modeArg === 'real' ? rawName : generateFictionalName(rawName, rawId, nameMap);
    
    // Positions parsing (take primary position)
    const positionsRaw = row['player_positions'] || 'CM';
    const primaryPosition = positionsRaw.split(',')[0].trim().toUpperCase();

    const ovr = parseInt(row['overall'] || '60', 10);
    const rarity = getRarityFromOvr(ovr);

    const parseStat = (val: string, fallback = 50) => {
      const parsed = parseInt(val, 10);
      return isNaN(parsed) ? fallback : Math.max(1, Math.min(99, parsed));
    };

    const candidate = {
      id: cardId,
      name: displayName,
      rating: Math.max(1, Math.min(99, ovr)),
      position: primaryPosition,
      club: row['club_name'] || 'Free Agent',
      league: row['league_name'] || 'Unknown League',
      nation: row['nationality_name'] || 'Unknown Nation',
      pac: parseStat(row['pace']),
      sho: parseStat(row['shooting']),
      pas: parseStat(row['passing']),
      dri: parseStat(row['dribbling']),
      def: parseStat(row['defending']),
      phy: parseStat(row['physic']),
      faceUrl: row['player_face_url'] || null,
      rarity: rarity,
      createdAt: new Date(),
    };

    // Zod validation
    const validationResult = PlayerCardMasterSchema.safeParse(candidate);
    if (!validationResult.success) {
      const errMsg = `Row ID ${cardId} (${rawName}): ${validationResult.error.message}`;
      skippedLogs.push(errMsg);
      continue;
    }

    validCards.push(validationResult.data);
    rarityDist[rarity] = (rarityDist[rarity] || 0) + 1;
    posDist[primaryPosition] = (posDist[primaryPosition] || 0) + 1;
  }

  // Save updated name map if in fictional mode
  if (modeArg === 'fictional') {
    fs.writeFileSync(MAPPING_JSON_PATH, JSON.stringify(nameMap, null, 2), 'utf-8');
    console.log(`💾 Saved Fictional Name Mappings to: ${MAPPING_JSON_PATH}`);
  }

  // Write skipped logs
  if (skippedLogs.length > 0) {
    fs.writeFileSync(LOG_PATH, skippedLogs.join('\n'), 'utf-8');
    console.log(`⚠️ Logged ${skippedLogs.length} skipped rows to: ${LOG_PATH}`);
  }

  // 4. DB Batch Upsert (if DATABASE_URL is available)
  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl) {
    console.log('\n🗄️ Database Connection URL detected. Executing Drizzle Batch Upsert...');
    const { db, queryClient } = createDbClient(dbUrl);

    try {
      // Upsert in batches of 100
      const BATCH_SIZE = 100;
      for (let i = 0; i < validCards.length; i += BATCH_SIZE) {
        const batch = validCards.slice(i, i + BATCH_SIZE);
        await db
          .insert(playerCardsMaster)
          .values(batch)
          .onConflictDoUpdate({
            target: playerCardsMaster.id,
            set: {
              name: playerCardsMaster.name,
              rating: playerCardsMaster.rating,
              position: playerCardsMaster.position,
              club: playerCardsMaster.club,
              league: playerCardsMaster.league,
              nation: playerCardsMaster.nation,
              pac: playerCardsMaster.pac,
              sho: playerCardsMaster.sho,
              pas: playerCardsMaster.pas,
              dri: playerCardsMaster.dri,
              def: playerCardsMaster.def,
              phy: playerCardsMaster.phy,
              faceUrl: playerCardsMaster.faceUrl,
              rarity: playerCardsMaster.rarity,
            },
          });
      }
      console.log(`✅ Successfully upserted ${validCards.length} player cards into Supabase PostgreSQL.`);
    } catch (err: any) {
      console.error(`❌ DB Upsert Error: ${err?.message || String(err)}`);
    } finally {
      await queryClient.end();
    }
  } else {
    console.log('\nℹ️ No DATABASE_URL set in env. Validation & Mapping complete (DB insertion skipped).');
  }

  // 5. Final Report
  console.log('\n======================================================');
  console.log('📊 IMPORT SUMMARY REPORT');
  console.log('======================================================');
  console.log(`• Total Rows Read:        ${sliceRecords.length}`);
  console.log(`• Valid Cards Processed:  ${validCards.length}`);
  console.log(`• Skipped Rows:           ${skippedLogs.length}`);

  console.log('\n💎 Rarity Distribution:');
  console.table(rarityDist);

  console.log('⚽ Position Distribution:');
  console.table(posDist);

  console.log('🔎 Sample 5 Imported Cards:');
  console.table(
    validCards.slice(0, 5).map((c) => ({
      ID: c.id,
      Name: c.name,
      OVR: c.rating,
      Pos: c.position,
      Club: c.club,
      Nation: c.nation,
      Rarity: c.rarity,
      PAC: c.pac,
      SHO: c.sho,
      PAS: c.pas,
      DRI: c.dri,
      DEF: c.def,
      PHY: c.phy,
    }))
  );

  console.log('======================================================\n');
}

main().catch(console.error);
