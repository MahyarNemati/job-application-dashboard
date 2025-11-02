import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '..', 'data', 'jobhunter.db');

// Create data directory if it doesn't exist
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let db: sqlite3.Database | null = null;

export async function getDb(): Promise<sqlite3.Database> {
  if (db) {
    return db;
  }

  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve(db!);
      }
    });
  });
}

export async function initDatabase(): Promise<void> {
  const database = await getDb();
  
  const run = promisify(database.run.bind(database));

  // Create resumes table
  await run(`
    CREATE TABLE IF NOT EXISTS resumes (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      upload_date TEXT NOT NULL,
      is_active INTEGER DEFAULT 1
    )
  `);

  // Create job_applications table
  await run(`
    CREATE TABLE IF NOT EXISTS job_applications (
      id TEXT PRIMARY KEY,
      job_title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      source TEXT NOT NULL,
      job_url TEXT,
      applied_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      salary TEXT,
      job_type TEXT,
      description TEXT,
      resume_id TEXT,
      FOREIGN KEY (resume_id) REFERENCES resumes(id)
    )
  `);

  // Create job_search_logs table
  await run(`
    CREATE TABLE IF NOT EXISTS job_search_logs (
      id TEXT PRIMARY KEY,
      search_date TEXT NOT NULL,
      keywords TEXT,
      location TEXT,
      total_found INTEGER,
      applications_created INTEGER
    )
  `);

  console.log('Database tables initialized');
}

export async function query(sql: string, params: any[] = []): Promise<any[]> {
  const database = await getDb();
  const all = promisify(database.all.bind(database));
  return all(sql, params);
}

export async function run(sql: string, params: any[] = []): Promise<any> {
  const database = await getDb();
  const runDb = promisify(database.run.bind(database));
  return runDb(sql, params);
}

