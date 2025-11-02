import { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import ResumeUpload from './components/ResumeUpload';
import JobApplications from './components/JobApplications';
import JobSearch from './components/JobSearch';
import { Resume, JobApplication } from './types';
import { applicationsAPI, resumeAPI } from './services/api';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'applications' | 'resume' | 'search'>('dashboard');
  const [resume, setResume] = useState<Resume | null>(null);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load resume
      const resumeData = await resumeAPI.getCurrent();
      setResume(resumeData);
      
      // Load applications
      const appsData = await applicationsAPI.getAll();
      setApplications(appsData.map((app: any) => ({
        id: app.id,
        jobTitle: app.jobTitle,
        company: app.company,
        location: app.location,
        source: app.source,
        appliedDate: app.appliedDate,
        status: app.status,
        salary: app.salary,
        jobType: app.jobType
      })));
    } catch (err: any) {
      console.error('Failed to load data:', err);
      setError('Failed to load data. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUpload = (newResume: Resume) => {
    setResume(newResume);
    loadData(); // Reload applications if needed
  };

  const handleApplicationsChange = () => {
    loadData(); // Reload applications
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="error-screen">
          <p style={{ color: 'var(--error)' }}>{error}</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '1rem' }}>
            Make sure to run: <code>npm run dev:all</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="main-content">
        {currentView === 'dashboard' && <Dashboard applications={applications} />}
        {currentView === 'applications' && (
          <JobApplications applications={applications} onApplicationsChange={handleApplicationsChange} />
        )}
        {currentView === 'resume' && (
          <ResumeUpload resume={resume} onResumeUpload={handleResumeUpload} />
        )}
        {currentView === 'search' && <JobSearch />}
      </main>
    </div>
  );
}

export default App;

