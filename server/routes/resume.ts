import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { run, query } from '../database.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', '..', 'uploads', 'resumes');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and Word documents are allowed.'));
    }
  }
});

// Upload resume
router.post('/upload', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const resumeId = uuidv4();
    const filePath = `/uploads/resumes/${req.file.filename}`;

    await run(
      `INSERT INTO resumes (id, file_name, file_path, file_size, upload_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        resumeId,
        req.file.originalname,
        filePath,
        req.file.size,
        new Date().toISOString(),
        1
      ]
    );

    // Deactivate other resumes
    await run(
      `UPDATE resumes SET is_active = 0 WHERE id != ?`,
      [resumeId]
    );

    res.json({
      id: resumeId,
      fileName: req.file.originalname,
      uploadDate: new Date().toISOString(),
      fileSize: formatFileSize(req.file.size),
      filePath
    });
  } catch (error: any) {
    console.error('Resume upload error:', error);
    res.status(500).json({ error: error.message || 'Failed to upload resume' });
  }
});

// Get current active resume
router.get('/current', async (req, res) => {
  try {
    const resumes = await query(
      `SELECT * FROM resumes WHERE is_active = 1 ORDER BY upload_date DESC LIMIT 1`
    );

    if (resumes.length === 0) {
      return res.json(null);
    }

    const resume = resumes[0];
    res.json({
      id: resume.id,
      fileName: resume.file_name,
      uploadDate: resume.upload_date,
      fileSize: formatFileSize(resume.file_size),
      filePath: resume.file_path
    });
  } catch (error: any) {
    console.error('Get resume error:', error);
    res.status(500).json({ error: error.message || 'Failed to get resume' });
  }
});

// Delete resume
router.delete('/:id', async (req, res) => {
  try {
    const resume = await query(`SELECT * FROM resumes WHERE id = ?`, [req.params.id]);
    
    if (resume.length === 0) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '..', '..', resume[0].file_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await run(`DELETE FROM resumes WHERE id = ?`, [req.params.id]);

    res.json({ message: 'Resume deleted successfully' });
  } catch (error: any) {
    console.error('Delete resume error:', error);
    res.status(500).json({ error: error.message || 'Failed to delete resume' });
  }
});

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export const resumeRoutes = router;

