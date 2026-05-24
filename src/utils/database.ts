import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';
import { LoveMessage, Memory } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('lumiere_ashwaq_final.db');
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT);
      CREATE TABLE IF NOT EXISTS imported_tracks (id INTEGER PRIMARY KEY AUTOINCREMENT, uri TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS favorites (track_id TEXT PRIMARY KEY NOT NULL);
      CREATE TABLE IF NOT EXISTS love_messages (id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, content TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS memories (id TEXT PRIMARY KEY NOT NULL, uri TEXT NOT NULL, caption TEXT);
    `);
  }
  return db;
}

export async function initDatabase() {
  await getDb();
  if (!(await getSetting('partner_name'))) await saveSetting('partner_name', 'أشواق');
  if (!(await getSetting('anniversary'))) await saveSetting('anniversary', '2024-02-14');
  if (!(await SecureStore.getItemAsync('use_biometrics'))) await SecureStore.setItemAsync('use_biometrics', 'false');
}

export async function getSetting(key: string): Promise<string | null> {
  const d = await getDb();
  const row = await d.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
  return row?.value ?? null;
}
export async function saveSetting(key: string, value: string): Promise<void> {
  const d = await getDb();
  await d.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value]);
}
export async function getSettings(): Promise<{ name: string; anniversary: string }> {
  const name = (await getSetting('partner_name')) || 'أشواق';
  const anniversary = (await getSetting('anniversary')) || '2024-02-14';
  return { name, anniversary };
}
export async function saveSettings(name: string, anniversary: string): Promise<void> {
  await saveSetting('partner_name', name);
  await saveSetting('anniversary', anniversary);
}

export async function getPassword(): Promise<string | null> { return await SecureStore.getItemAsync('password'); }
export async function savePassword(pass: string): Promise<void> { await SecureStore.setItemAsync('password', pass); }
export async function removePassword(): Promise<void> { await SecureStore.deleteItemAsync('password'); }
export async function getUseBiometrics(): Promise<boolean> { const v = await SecureStore.getItemAsync('use_biometrics'); return v === 'true'; }
export async function saveUseBiometrics(v: boolean): Promise<void> { await SecureStore.setItemAsync('use_biometrics', v ? 'true' : 'false'); }

export async function getAlbumArt(): Promise<string | null> { return await getSetting('album_art'); }
export async function saveAlbumArt(uri: string): Promise<void> { await saveSetting('album_art', uri); }

export async function getFavorites(): Promise<string[]> {
  const d = await getDb();
  const rows = await d.getAllAsync<{ track_id: string }>('SELECT track_id FROM favorites');
  return rows.map(r => r.track_id);
}
export async function addFavorite(id: string): Promise<void> { const d = await getDb(); await d.runAsync('INSERT OR IGNORE INTO favorites (track_id) VALUES (?)', [id]); }
export async function removeFavorite(id: string): Promise<void> { const d = await getDb(); await d.runAsync('DELETE FROM favorites WHERE track_id = ?', [id]); }

export async function getLoveMessages(): Promise<LoveMessage[]> {
  const d = await getDb();
  return await d.getAllAsync<LoveMessage>('SELECT * FROM love_messages ORDER BY id DESC');
}
export async function addLoveMessage(title: string, content: string): Promise<void> {
  const d = await getDb();
  await d.runAsync('INSERT INTO love_messages (id, title, content) VALUES (?, ?, ?)', [Date.now().toString(), title, content]);
}
export async function deleteLoveMessage(id: string): Promise<void> { const d = await getDb(); await d.runAsync('DELETE FROM love_messages WHERE id = ?', [id]); }

export async function getMemories(): Promise<Memory[]> {
  const d = await getDb();
  return await d.getAllAsync<Memory>('SELECT * FROM memories ORDER BY id DESC');
}
export async function addMemory(uri: string, caption?: string): Promise<void> {
  const d = await getDb();
  await d.runAsync('INSERT INTO memories (id, uri, caption) VALUES (?, ?, ?)', [Date.now().toString(), uri, caption || '']);
}
export async function removeMemory(id: string): Promise<void> { const d = await getDb(); await d.runAsync('DELETE FROM memories WHERE id = ?', [id]); }