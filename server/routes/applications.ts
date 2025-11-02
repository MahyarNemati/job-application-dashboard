import express from 'express';
import { query, run } from '../database.js';

const router = express.Router();

// Get all applications
router.get('/', async (req, res) => {
  try {
    const { status, sortBy = 'applied_date DESC' } = req.query;
    
    let sql = `SELECT * FROM job_applications`;
    const params: any[] = [];

    if (status && status !== 'all') {
      sql += ` WHERE status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY ${sortBy}`;

    const applications = await query(sql, params);

    res.json(applications.map((app: any) => ({
      id: app.id,
      jobTitle: app.job_title,
      company: app.company,
      location: app.location,
      source: app.source,
      appliedDate: app.applied_date,
      status: app.status,
      salary: app.salary,
      jobType: app.job_type,
      jobUrl: app.job_url,
      description: app.description
    })));
  } catch (error: any) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: error.message || 'Failed to get applications' });
  }
});

// Get single application
router.get('/:id', async (req, res) => {
  try {
    const applications = await query(
      `SELECT * FROM job_applications WHERE id = ?`,
      [req.params.id]
    );

    if (applications.length === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const app = applications[0];
    res.json({
      id: app.id,
      jobTitle: app.job_title,
      company: app.company,
      location: app.location,
      source: app.source,
      appliedDate: app.applied_date,
      status: app.status,
      salary: app.salary,
      jobType: app.job_type,
      jobUrl: app.job_url,
      description: app.description
    });
  } catch (error: any) {
    console.error('Get application error:', error);
    res.status(500).json({ error: error.message || 'Failed to get application' });
  }
});

// Update application status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'applied', 'rejected', 'interview', 'offer'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await run(
      `UPDATE job_applications SET status = ? WHERE id = ?`,
      [status, req.params.id]
    );

    res.json({ message: 'Status updated successfully' });
  } catch (error: any) {
    console.error('Update status error:', error);
    res.status(500).json({ error: error.message || 'Failed to update status' });
  }
});

// Delete application
router.delete('/:id', async (req, res) => {
  try {
    await run(`DELETE FROM job_applications WHERE id = ?`, [req.params.id]);
    res.json({ message: 'Application deleted successfully' });
  } catch (error: any) {
    console.error('Delete application error:', error);
    res.status(500).json({ error: error.message || 'Failed to delete application' });
  }
});

// Get dashboard statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const total = await query(`SELECT COUNT(*) as count FROM job_applications`);
    const pending = await query(`SELECT COUNT(*) as count FROM job_applications WHERE status = 'pending'`);
    const applied = await query(`SELECT COUNT(*) as count FROM job_applications WHERE status = 'applied'`);
    const interviews = await query(`SELECT COUNT(*) as count FROM job_applications WHERE status = 'interview'`);
    
    const today = new Date().toISOString().split('T')[0];
    const appliedToday = await query(
      `SELECT COUNT(*) as count FROM job_applications WHERE DATE(applied_date) = ?`,
      [today]
    );

    res.json({
      totalApplications: total[0]?.count || 0,
      pendingApplications: pending[0]?.count || 0,
      appliedToday: appliedToday[0]?.count || 0,
      interviews: interviews[0]?.count || 0,
      applied: applied[0]?.count || 0
    });
  } catch (error: any) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: error.message || 'Failed to get statistics' });
  }
});

export const applicationRoutes = router;

