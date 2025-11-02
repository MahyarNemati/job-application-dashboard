# 🚀 Setup Guide - Real Working Application

This guide will help you set up the full working application with real data.

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up API Keys (Optional but Recommended)

To get real job data, you'll need API keys from one of these services:

### Option 1: Adzuna (Recommended - Free tier available)
1. Go to https://developer.adzuna.com/
2. Sign up for a free account
3. Get your `APP_ID` and `APP_KEY`
4. Add them to `.env`:

```bash
ADZUNA_APP_ID=your_app_id_here
ADZUNA_APP_KEY=your_app_key_here
```

### Option 2: SerpAPI (Alternative)
1. Go to https://serpapi.com/
2. Sign up and get your API key
3. Add to `.env`:

```bash
SERP_API_KEY=your_serp_api_key_here
```

**Note:** The app will work without API keys, but you won't get real job search results.

## Step 3: Create .env File

Copy the example file and add your API keys:

```bash
cp .env.example .env
```

Then edit `.env` with your API keys.

## Step 4: Start the Application

You have two options:

### Option A: Run Both Frontend and Backend (Recommended)

```bash
npm run dev:all
```

This starts both the backend server (port 3001) and frontend (port 5173) simultaneously.

### Option B: Run Separately

**Terminal 1 - Backend:**
```bash
npm run dev:server
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## Step 5: Access the Application

Open your browser and go to:
```
http://localhost:5173
```

## How to Use

### 1. Upload Your Resume
- Go to the "Resume" section
- Drag and drop your PDF or Word resume, or click to browse
- Your resume will be saved to the server

### 2. Configure Job Search
- Set your job keywords (e.g., "developer", "engineer")
- Set location (e.g., "us", "remote", "new york")
- Set maximum number of applications

### 3. Start Auto-Apply
- Click the "Start Auto-Apply Now" button
- The system will:
  1. Search for jobs matching your criteria
  2. Create application records in the database
  3. Link them to your uploaded resume
  4. Display them in your dashboard

### 4. View Applications
- Go to "Applications" to see all your job applications
- Filter by status, search by keyword
- Update status manually if needed

### 5. Track Progress
- Check the Dashboard for statistics
- See success rates and source distribution
- Monitor recent applications

## Database

The application uses SQLite for simplicity. The database file is created automatically at:
```
data/jobhunter.db
```

Your data persists between restarts.

## File Storage

Uploaded resumes are stored in:
```
uploads/resumes/
```

## Troubleshooting

### "Failed to load data"
- Make sure the backend server is running on port 3001
- Check the terminal for error messages

### "API keys not configured"
- The app works without API keys, but won't fetch real jobs
- Add API keys to `.env` for real job search

### "Failed to upload resume"
- Check file size (max 10MB)
- Ensure file is PDF or Word document
- Check server logs for errors

### Port Already in Use
- Change the PORT in `.env` if 3001 is taken
- Or stop the process using that port

## Development

### Backend Structure
```
server/
├── index.ts          # Main server file
├── database.ts       # Database setup
└── routes/
    ├── resume.ts     # Resume upload endpoints
    ├── jobs.ts       # Job search endpoints
    └── applications.ts # Application tracking endpoints
```

### Frontend Structure
```
src/
├── components/       # React components
├── services/
│   └── api.ts       # API client functions
└── types.ts         # TypeScript types
```

## Next Steps

1. **Add more job sources** - Integrate additional job board APIs
2. **Add email notifications** - Get notified when applications are created
3. **Add resume parsing** - Extract skills and experience automatically
4. **Add cover letter generation** - AI-powered cover letters per job
5. **Add scheduling** - Schedule automatic daily searches

## Important Notes

⚠️ **Automated Job Applications:** This tool creates application records in your database. Actual submission to job boards may require:
- Manual review before submitting
- Integration with job board APIs (many don't allow automation)
- Compliance with each site's Terms of Service

This tool is designed to help you **track and manage** job applications efficiently. For actual submission, you may need to review and approve applications first, or integrate with job board APIs that support automation.

---

**Happy Job Hunting!** 🎯

