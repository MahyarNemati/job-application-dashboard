import { useState } from 'react';
import { Search, Filter, ExternalLink, MapPin, Briefcase, DollarSign } from 'lucide-react';
import { JobApplication } from '../types';
import './JobApplications.css';

interface JobApplicationsProps {
  applications: JobApplication[];
  onApplicationsChange?: () => void;
}

function JobApplications({ applications }: JobApplicationsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'company'>('date');

  // Filter and sort applications
  const filteredApplications = applications
    .filter(app => {
      const matchesSearch = 
        app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterStatus === 'all' || app.status === filterStatus;
      
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime();
      } else {
        return a.company.localeCompare(b.company);
      }
    });

  const statusColors: Record<string, string> = {
    pending: '#ff9800',
    applied: '#2196f3',
    rejected: '#f44336',
    interview: '#4caf50',
    offer: '#9c27b0'
  };

  const statusLabels: Record<string, string> = {
    pending: 'Pending',
    applied: 'Applied',
    rejected: 'Rejected',
    interview: 'Interview',
    offer: 'Offer'
  };

  return (
    <div className="job-applications fade-in">
      <div className="applications-header">
        <h1 className="applications-title">Job Applications</h1>
        <p className="applications-subtitle">
          Manage and track all your job applications
        </p>
      </div>

      {/* Filters and Search */}
      <div className="filters-section">
        <div className="search-container">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search jobs, companies, locations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          <div className="filter-group">
            <Filter size={16} />
            <select
              className="filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="rejected">Rejected</option>
              <option value="offer">Offer</option>
            </select>
          </div>

          <div className="filter-group">
            <span className="filter-label">Sort by:</span>
            <select
              className="filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'company')}
            >
              <option value="date">Date</option>
              <option value="company">Company</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="summary-bar">
        <div className="summary-item">
          <span className="summary-label">Total:</span>
          <span className="summary-value">{filteredApplications.length}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Pending:</span>
          <span className="summary-value" style={{ color: statusColors.pending }}>
            {filteredApplications.filter(app => app.status === 'pending').length}
          </span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Applied:</span>
          <span className="summary-value" style={{ color: statusColors.applied }}>
            {filteredApplications.filter(app => app.status === 'applied').length}
          </span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Interviews:</span>
          <span className="summary-value" style={{ color: statusColors.interview }}>
            {filteredApplications.filter(app => app.status === 'interview').length}
          </span>
        </div>
      </div>

      {/* Applications List */}
      <div className="applications-list">
        {filteredApplications.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={64} className="empty-icon" />
            <h3 className="empty-title">No applications found</h3>
            <p className="empty-text">
              {searchTerm || filterStatus !== 'all'
                ? 'Try adjusting your filters'
                : 'Upload your resume to start applying to jobs'}
            </p>
          </div>
        ) : (
          filteredApplications.map((app, index) => (
            <div 
              key={app.id} 
              className="application-card slide-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="application-header">
                <div className="application-main">
                  <h3 className="application-job-title">{app.jobTitle}</h3>
                  <p className="application-company">{app.company}</p>
                </div>
                <span 
                  className="application-status-badge" 
                  style={{ backgroundColor: statusColors[app.status] }}
                >
                  {statusLabels[app.status]}
                </span>
              </div>

              <div className="application-details">
                <div className="detail-item">
                  <MapPin size={16} />
                  <span>{app.location}</span>
                </div>
                <div className="detail-item">
                  <Briefcase size={16} />
                  <span>{app.jobType}</span>
                </div>
                {app.salary && (
                  <div className="detail-item">
                    <DollarSign size={16} />
                    <span>{app.salary}</span>
                  </div>
                )}
              </div>

              <div className="application-footer">
                <div className="application-meta">
                  <span className="meta-source">Source: {app.source}</span>
                  <span className="meta-separator">•</span>
                  <span className="meta-date">
                    Applied: {new Date(app.appliedDate).toLocaleDateString()}
                  </span>
                </div>
                <button className="view-button">
                  <span>View Details</span>
                  <ExternalLink size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default JobApplications;

