import express from 'express';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { run, query } from '../database.js';

const router = express.Router();

// Job search using Adzuna API (free tier available)
// You'll need to sign up at https://developer.adzuna.com/ and get an API key
// Function to get API keys at runtime (not at module load time)
function getAdzunaKeys() {
  const appId = (process.env.ADZUNA_APP_ID || '').trim();
  const appKey = (process.env.ADZUNA_APP_KEY || '').trim();
  return { appId, appKey };
}

interface JobSearchParams {
  keywords?: string;
  location?: string;
  results?: number;
}

// Search jobs from Adzuna API
router.post('/search', async (req, res) => {
  try {
    const { keywords = 'developer', location = 'us', results = 50 }: JobSearchParams = req.body;

    // Get API keys at request time (not module load time)
    const { appId: ADZUNA_APP_ID, appKey: ADZUNA_APP_KEY } = getAdzunaKeys();

    // Check if API keys are properly set
    if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY || 
        ADZUNA_APP_ID === 'your_app_id' || ADZUNA_APP_KEY === 'your_app_key' ||
        ADZUNA_APP_ID === '' || ADZUNA_APP_KEY === '') {
      console.error('❌ API keys not configured properly');
      console.error(`   ADZUNA_APP_ID: ${ADZUNA_APP_ID ? `exists (length: ${ADZUNA_APP_ID.length})` : 'missing'}`);
      console.error(`   ADZUNA_APP_KEY: ${ADZUNA_APP_KEY ? `exists (length: ${ADZUNA_APP_KEY.length})` : 'missing'}`);
      console.error(`   ADZUNA_APP_ID value (first 10 chars): "${ADZUNA_APP_ID ? ADZUNA_APP_ID.substring(0, 10) : ''}"`);
      console.error(`   ADZUNA_APP_KEY value (first 10 chars): "${ADZUNA_APP_KEY ? ADZUNA_APP_KEY.substring(0, 10) : ''}"`);
      
      return res.json({
        results: [],
        message: 'API keys not configured. Please check your .env file:\n' +
                 '1. Make sure .env is in the project root\n' +
                 '2. Format: ADZUNA_APP_ID=your_id (no spaces around =)\n' +
                 '3. Format: ADZUNA_APP_KEY=your_key (no quotes needed)\n' +
                 '4. Restart the server after changing .env',
        mockData: true,
        debug: {
          hasAppId: !!ADZUNA_APP_ID,
          hasAppKey: !!ADZUNA_APP_KEY,
          appIdLength: ADZUNA_APP_ID?.length || 0,
          appKeyLength: ADZUNA_APP_KEY?.length || 0
        }
      });
    }

    console.log(`🔍 Searching jobs: keywords="${keywords}", location="${location}"`);
    
    // Map location to Adzuna country codes
    const countryMap: Record<string, string> = {
      'us': 'us',
      'usa': 'us',
      'united states': 'us',
      'canada': 'ca',
      'ca': 'ca',
      'uk': 'gb',
      'united kingdom': 'gb',
      'australia': 'au',
      'au': 'au',
      'germany': 'de',
      'de': 'de',
      'france': 'fr',
      'fr': 'fr'
    };
    
    const normalizedLocation = location.toLowerCase().trim();
    const countryCode = countryMap[normalizedLocation] || 'us'; // Default to US
    
    console.log(`   Using country code: ${countryCode}`);
    console.log(`   API credentials: app_id=${ADZUNA_APP_ID.substring(0, 4)}..., app_key=${ADZUNA_APP_KEY.substring(0, 4)}...`);
    
    // Adzuna API endpoint format: https://api.adzuna.com/v1/api/jobs/{country}/search/{page}
    const apiUrl = `https://api.adzuna.com/v1/api/jobs/${countryCode}/search/1`;
    
    // Build query parameters - Adzuna requires specific format
    const queryParams: Record<string, string> = {
      app_id: ADZUNA_APP_ID,
      app_key: ADZUNA_APP_KEY,
      results_per_page: Math.min(results, 50).toString(),
      what: keywords,
      content_type: 'json'
    };
    
    // Only add 'where' parameter if it's a city/region, not country code
    // For country-level searches, don't include 'where'
    if (location && location.length > 2 && !['us', 'ca', 'gb', 'au', 'de', 'fr'].includes(location.toLowerCase())) {
      queryParams.where = location;
    }
    
    console.log(`   API URL: ${apiUrl}`);
    console.log(`   Query params:`, { ...queryParams, app_key: '***' });
    
    const response = await axios.get(apiUrl, {
      params: queryParams,
      timeout: 10000, // 10 second timeout
      validateStatus: (status) => status < 500, // Don't throw on 4xx errors
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'JobHunter/1.0'
      }
    });
    
    // Check for error response
    if (response.status === 400 || response.status >= 400) {
      console.error(`❌ Adzuna API returned status ${response.status}`);
      
      // If response is HTML (error page), it's likely invalid credentials or API issue
      if (typeof response.data === 'string' && response.data.includes('<!DOCTYPE')) {
        console.error(`   API returned HTML error page - likely invalid credentials`);
        
        // Verify API keys are the right format
        const isValidFormat = ADZUNA_APP_ID.length >= 8 && ADZUNA_APP_KEY.length >= 32;
        
        if (!isValidFormat) {
          throw new Error(`Invalid API key format. Adzuna API keys should be:\n- APP_ID: 8+ characters\n- APP_KEY: 32+ characters\n\nYour keys: ID=${ADZUNA_APP_ID.length} chars, KEY=${ADZUNA_APP_KEY.length} chars\n\nPlease verify your keys at https://developer.adzuna.com/`);
        }
        
        // Test if the API keys work at all
        const testUrl = `https://api.adzuna.com/v1/api/jobs/us/search/1?app_id=${ADZUNA_APP_ID}&app_key=${ADZUNA_APP_KEY}&what=test&results_per_page=1&content_type=json`;
        
        throw new Error(`❌ Adzuna API credentials appear to be invalid or expired.\n\n🔍 Verification:\n- Your API keys are being sent correctly\n- Adzuna is returning a 400 Bad Request (HTML error page)\n- This typically means: Invalid/expired credentials OR account not activated\n\n✅ Please do the following:\n1. Go to https://developer.adzuna.com/ and log in\n2. Verify your API keys are correct in your dashboard\n3. Check if your account is activated\n4. Regenerate new API keys if needed\n5. Update your .env file with new keys\n6. Restart the server\n\n💡 Alternative: Consider using SerpAPI or another job search API while fixing Adzuna credentials.`);
      }
      
      // Try to parse JSON error if available
      if (response.data && typeof response.data === 'object') {
        throw new Error(`API Error: ${response.status} - ${JSON.stringify(response.data)}`);
      }
      
      throw new Error(`API Error: ${response.status} - ${response.data}`);
    }

    const jobs = response.data.results.map((job: any) => ({
      id: uuidv4(),
      title: job.title,
      company: job.company?.display_name || 'Unknown',
      location: `${job.location?.display_name || ''}`,
      url: job.redirect_url,
      description: job.description || '',
      salary: job.salary_min || job.salary_max 
        ? `$${job.salary_min || ''}${job.salary_min && job.salary_max ? ' - $' : ''}${job.salary_max || ''}`
        : undefined,
      jobType: 'Full-time', // Adzuna doesn't always provide this
      source: 'Adzuna',
      postedDate: job.created || new Date().toISOString()
    }));

    // Log search
    await run(
      `INSERT INTO job_search_logs (id, search_date, keywords, location, total_found, applications_created)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [uuidv4(), new Date().toISOString(), keywords, location, jobs.length, 0]
    );

    console.log(`✅ Found ${jobs.length} jobs`);
    res.json({ results: jobs });
  } catch (error: any) {
    console.error('❌ Job search error:', error.response?.data || error.message);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to search jobs';
    let errorDetails = 'Make sure ADZUNA_APP_ID and ADZUNA_APP_KEY are set correctly';
    
    if (error.response?.status === 401 || error.response?.status === 403) {
      errorMessage = 'Invalid API credentials';
      errorDetails = 'Your API keys may be incorrect. Please check them at https://developer.adzuna.com/';
    } else if (error.response?.data?.error) {
      errorMessage = error.response.data.error;
      errorDetails = error.response.data.message || errorDetails;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    // Provide user-friendly error message
    let userMessage = errorDetails;
    if (error.response?.status === 400) {
      userMessage = 'Bad Request to Adzuna API. This might be due to:\n' +
                   '1. Invalid location format - try "us", "ca", "gb" instead of country names\n' +
                   '2. Invalid API credentials - check your API keys\n' +
                   '3. Invalid search parameters\n' +
                   `\nOriginal error: ${errorMessage}`;
    }
    
    res.status(500).json({ 
      error: errorMessage,
      message: userMessage,
      statusCode: error.response?.status || null,
      responseData: error.response?.data || null
    });
  }
});

// Alternative: Search jobs from SerpAPI (Google Jobs)
router.post('/search-serp', async (req, res) => {
  try {
    const { keywords = 'developer', location = 'United States', results = 20 } = req.body;
    const SERP_API_KEY = process.env.SERP_API_KEY;

    if (!SERP_API_KEY || SERP_API_KEY === 'your_serp_api_key') {
      return res.json({
        results: [],
        message: 'SERP_API_KEY not configured. Get it from https://serpapi.com/',
        mockData: true
      });
    }

    const response = await axios.get('https://serpapi.com/search', {
      params: {
        engine: 'google_jobs',
        q: `${keywords} jobs in ${location}`,
        api_key: SERP_API_KEY,
        num: results
      }
    });

    const jobs = (response.data.jobs_results || []).map((job: any) => ({
      id: uuidv4(),
      title: job.title,
      company: job.company_name || 'Unknown',
      location: job.location || '',
      url: job.link || job.apply_link,
      description: job.description || '',
      salary: job.detected_extensions?.salary || undefined,
      jobType: job.schedule_type || 'Full-time',
      source: 'Google Jobs',
      postedDate: job.detected_extensions?.posted_at || new Date().toISOString()
    }));

    res.json({ results: jobs });
  } catch (error: any) {
    console.error('SerpAPI search error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to search jobs via SerpAPI',
      message: error.response?.data?.error || error.message
    });
  }
});

// Auto-apply to found jobs
router.post('/auto-apply', async (req, res) => {
  try {
    const { keywords = 'developer', location = 'us', maxApplications = 10 } = req.body;

    // Get API keys at request time
    const { appId: ADZUNA_APP_ID, appKey: ADZUNA_APP_KEY } = getAdzunaKeys();

    // Get active resume
    const resumes = await query(`SELECT * FROM resumes WHERE is_active = 1 LIMIT 1`);
    if (resumes.length === 0) {
      return res.status(400).json({ error: 'No active resume found. Please upload a resume first.' });
    }

    const activeResume = resumes[0];

    // Search for jobs
    let jobs: any[] = [];
    try {
      const searchRes = await axios.post(`http://localhost:${process.env.PORT || 3001}/api/jobs/search`, {
        keywords,
        location,
        results: maxApplications * 2 // Get more to filter
      });
      jobs = searchRes.data.results || [];
    } catch (error) {
      console.error('Search failed:', error);
      return res.status(500).json({ 
        error: 'Failed to search for jobs',
        message: 'Please check your API configuration'
      });
    }

    if (jobs.length === 0) {
      return res.json({
        message: 'No jobs found matching your criteria',
        applicationsCreated: 0
      });
    }

    // Create job applications
    const applications = [];
    const limit = Math.min(jobs.length, maxApplications);

    for (let i = 0; i < limit; i++) {
      const job = jobs[i];
      const applicationId = uuidv4();

      await run(
        `INSERT INTO job_applications 
         (id, job_title, company, location, source, job_url, applied_date, status, job_type, description, resume_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          applicationId,
          job.title,
          job.company,
          job.location,
          job.source || 'Unknown',
          job.url || '',
          new Date().toISOString(),
          'pending',
          job.jobType || 'Full-time',
          job.description || '',
          activeResume.id
        ]
      );

      applications.push({
        id: applicationId,
        ...job,
        status: 'pending'
      });
    }

    // Update search log
    await run(
      `UPDATE job_search_logs 
       SET applications_created = ? 
       WHERE id = (SELECT id FROM job_search_logs ORDER BY search_date DESC LIMIT 1)`,
      [applications.length]
    );

    res.json({
      message: `Successfully created ${applications.length} job applications`,
      applicationsCreated: applications.length,
      applications
    });
  } catch (error: any) {
    console.error('Auto-apply error:', error);
    res.status(500).json({ error: error.message || 'Failed to auto-apply' });
  }
});

export const jobRoutes = router;

