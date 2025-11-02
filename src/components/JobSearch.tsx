import { useState } from 'react';
import { Search, Briefcase, MapPin, DollarSign, ExternalLink, Zap } from 'lucide-react';
import { jobsAPI } from '../services/api';
import './JobSearch.css';

function JobSearch() {
  const [keywords, setKeywords] = useState('developer');
  const [location, setLocation] = useState('us');
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!keywords.trim()) {
      setError('Please enter job keywords');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSearched(true);

      const result = await jobsAPI.search(keywords, location, 20);
      
      if (result.mockData || result.message) {
        setError(result.message || 'API keys not configured. Please set up API keys in .env file');
        setJobs([]);
      } else if (result.error || result.statusCode === 400) {
        // Handle API errors
        const errorMsg = result.message || result.error || 'API request failed';
        setError(`❌ ${errorMsg}\n\n💡 Tips:\n- Use location codes: "us", "ca", "gb", "au" instead of country names\n- Check your API keys are valid\n- Try simpler keywords`);
        setJobs([]);
      } else {
        setJobs(result.results || []);
        if (result.results?.length === 0) {
          setError('No jobs found. Try different keywords or location.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to search for jobs. Make sure the server is running and API keys are configured.');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-search fade-in">
      <div className="job-search-header">
        <h1 className="job-search-title">Job Search</h1>
        <p className="job-search-subtitle">Search for jobs before applying</p>
      </div>

      <div className="search-form">
        <div className="search-inputs">
          <div className="input-group">
            <label>Job Keywords</label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g., developer, engineer, designer"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          
          <div className="input-group">
            <label>Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., us, ca, gb, au (country codes)"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
              Use country codes: us, ca, gb, au, de, fr
            </small>
          </div>
          
          <button className="search-button" onClick={handleSearch} disabled={loading}>
            {loading ? (
              <>
                <div className="spinner-small"></div>
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Search size={20} />
                <span>Search Jobs</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <p>{error}</p>
          {error.includes('API keys') && (
            <div className="api-setup-help">
              <p><strong>To set up API keys:</strong></p>
              <ol>
                <li>Get a free API key from <a href="https://developer.adzuna.com/" target="_blank" rel="noopener noreferrer">Adzuna</a></li>
                <li>Create a <code>.env</code> file in the project root</li>
                <li>Add your keys:
                  <pre>ADZUNA_APP_ID=your_app_id_here{'\n'}ADZUNA_APP_KEY=your_app_key_here</pre>
                </li>
                <li>Restart the server</li>
              </ol>
            </div>
          )}
        </div>
      )}

      {searched && jobs.length > 0 && (
        <div className="search-results">
          <h2 className="results-title">Found {jobs.length} jobs</h2>
          <div className="jobs-list">
            {jobs.map((job) => (
              <div key={job.id} className="job-card">
                <div className="job-header">
                  <h3 className="job-title">{job.title}</h3>
                  <span className="job-source">{job.source}</span>
                </div>
                
                <div className="job-company">{job.company}</div>
                
                <div className="job-details">
                  <div className="job-detail">
                    <MapPin size={16} />
                    <span>{job.location}</span>
                  </div>
                  {job.salary && (
                    <div className="job-detail">
                      <DollarSign size={16} />
                      <span>{job.salary}</span>
                    </div>
                  )}
                  <div className="job-detail">
                    <Briefcase size={16} />
                    <span>{job.jobType || 'Full-time'}</span>
                  </div>
                </div>
                
                {job.description && (
                  <p className="job-description">
                    {job.description.substring(0, 200)}...
                  </p>
                )}
                
                {job.url && (
                  <a 
                    href={job.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="job-link"
                  >
                    <ExternalLink size={16} />
                    <span>View Job</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {searched && jobs.length === 0 && !loading && !error && (
        <div className="no-results">
          <Briefcase size={64} className="no-results-icon" />
          <h3>No jobs found</h3>
          <p>Try adjusting your search keywords or location</p>
        </div>
      )}
    </div>
  );
}

export default JobSearch;

