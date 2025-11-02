import { TrendingUp, Clock, CheckCircle, Calendar } from 'lucide-react';
import { JobApplication } from '../types';
import './Dashboard.css';

interface DashboardProps {
  applications: JobApplication[];
}

function Dashboard({ applications }: DashboardProps) {
  // Calculate statistics
  const totalApplications = applications.length;
  const appliedToday = applications.filter(app => app.appliedDate === new Date().toISOString().split('T')[0]).length;
  const interviews = applications.filter(app => app.status === 'interview').length;
  const pendingApplications = applications.filter(app => app.status === 'pending').length;

  // Get recent applications
  const recentApplications = [...applications]
    .sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime())
    .slice(0, 5);

  // Calculate success rate
  const appliedCount = applications.filter(app => app.status === 'applied' || app.status === 'interview' || app.status === 'offer').length;
  const successRate = totalApplications > 0 ? Math.round((appliedCount / totalApplications) * 100) : 0;

  // Group by source
  const sourceStats = applications.reduce((acc, app) => {
    acc[app.source] = (acc[app.source] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusColors: Record<string, string> = {
    pending: '#ff9800',
    applied: '#2196f3',
    rejected: '#f44336',
    interview: '#4caf50',
    offer: '#9c27b0'
  };

  return (
    <div className="dashboard fade-in">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-subtitle">Track your automated job applications</p>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(107, 126, 249, 0.1)' }}>
            <TrendingUp size={24} color="#6b7ef9" />
          </div>
          <div className="stat-content">
            <h3 className="stat-value">{totalApplications}</h3>
            <p className="stat-label">Total Applications</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(76, 175, 80, 0.1)' }}>
            <Calendar size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3 className="stat-value">{appliedToday}</h3>
            <p className="stat-label">Applied Today</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(255, 152, 0, 0.1)' }}>
            <Clock size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3 className="stat-value">{pendingApplications}</h3>
            <p className="stat-label">Pending</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(33, 150, 243, 0.1)' }}>
            <CheckCircle size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3 className="stat-value">{interviews}</h3>
            <p className="stat-label">Interviews</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Success Rate */}
        <div className="chart-card">
          <h3 className="chart-title">Success Rate</h3>
          <div className="progress-circle">
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="var(--bg-tertiary)" strokeWidth="10" />
              <circle 
                cx="50" 
                cy="50" 
                r="45" 
                fill="none" 
                stroke="var(--accent-primary)" 
                strokeWidth="10"
                strokeDasharray={`${successRate * 2.827} 282.7`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="progress-value">{successRate}%</div>
          </div>
        </div>

        {/* Applications by Source */}
        <div className="chart-card">
          <h3 className="chart-title">Applications by Source</h3>
          <div className="source-list">
            {Object.entries(sourceStats).map(([source, count]) => (
              <div key={source} className="source-item">
                <span className="source-name">{source}</span>
                <div className="source-bar-container">
                  <div 
                    className="source-bar" 
                    style={{ width: `${(count / totalApplications) * 100}%` }}
                  />
                </div>
                <span className="source-count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="recent-section">
        <h2 className="section-title">Recent Applications</h2>
        <div className="recent-list">
          {recentApplications.map(app => (
            <div key={app.id} className="recent-item slide-in">
              <div className="recent-info">
                <h4 className="recent-job-title">{app.jobTitle}</h4>
                <p className="recent-company">{app.company}</p>
                <div className="recent-meta">
                  <span className="recent-location">{app.location}</span>
                  <span className="recent-separator">•</span>
                  <span className="recent-source">{app.source}</span>
                  {app.salary && (
                    <>
                      <span className="recent-separator">•</span>
                      <span className="recent-salary">{app.salary}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="recent-status">
                <span 
                  className="status-badge" 
                  style={{ backgroundColor: statusColors[app.status] }}
                >
                  {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                </span>
                <span className="recent-date">{new Date(app.appliedDate).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

