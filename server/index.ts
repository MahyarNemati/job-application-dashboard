import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';
import { initDatabase } from './database.js';
import { resumeRoutes } from './routes/resume.js';
import { jobRoutes } from './routes/jobs.js';
import { applicationRoutes } from './routes/applications.js';

// Load environment variables - explicitly specify the path
const envPath = path.join(process.cwd(), '.env');
dotenv.config({ path: envPath });

// Log environment variable status (without exposing the actual keys)
const appId = (process.env.ADZUNA_APP_ID || '').trim();
const appKey = (process.env.ADZUNA_APP_KEY || '').trim();

console.log('📋 Environment Variables Status:');
console.log(`   ADZUNA_APP_ID: ${appId ? `✅ Set (length: ${appId.length})` : '❌ Not set'}`);
console.log(`   ADZUNA_APP_KEY: ${appKey ? `✅ Set (length: ${appKey.length})` : '❌ Not set'}`);
console.log(`   .env file path: ${envPath}`);
console.log(`   .env file exists: ${fs.existsSync(envPath) ? '✅ Yes' : '❌ No'}`);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '..', 'uploads', 'resumes');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Initialize database
initDatabase().then(() => {
  console.log('Database initialized');
}).catch(err => {
  console.error('Database initialization error:', err);
});

// Routes
app.use('/api/resume', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Debug endpoint to check environment variables (without exposing keys)
app.get('/api/debug/env', (req, res) => {
  res.json({
    hasAppId: !!process.env.ADZUNA_APP_ID,
    hasAppKey: !!process.env.ADZUNA_APP_KEY,
    appIdLength: process.env.ADZUNA_APP_ID?.length || 0,
    appKeyLength: process.env.ADZUNA_APP_KEY?.length || 0,
    appIdPrefix: process.env.ADZUNA_APP_ID?.substring(0, 5) + '...' || 'not set',
    appKeyPrefix: process.env.ADZUNA_APP_KEY?.substring(0, 5) + '...' || 'not set',
    envFilePath: path.join(process.cwd(), '.env'),
    envFileExists: fs.existsSync(path.join(process.cwd(), '.env'))
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

