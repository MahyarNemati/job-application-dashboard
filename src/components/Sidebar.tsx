import { LayoutDashboard, FileText, Upload, Briefcase, Search } from 'lucide-react';
import './Sidebar.css';

interface SidebarProps {
  currentView: 'dashboard' | 'applications' | 'resume' | 'search';
  onViewChange: (view: 'dashboard' | 'applications' | 'resume' | 'search') => void;
}

function Sidebar({ currentView, onViewChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Briefcase size={32} className="logo-icon" />
        <h1 className="sidebar-title">JobHunter</h1>
      </div>
      
      <nav className="sidebar-nav">
        <button
          className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
          onClick={() => onViewChange('dashboard')}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </button>
        
        <button
          className={`nav-item ${currentView === 'applications' ? 'active' : ''}`}
          onClick={() => onViewChange('applications')}
        >
          <FileText size={20} />
          <span>Applications</span>
        </button>
        
        <button
          className={`nav-item ${currentView === 'resume' ? 'active' : ''}`}
          onClick={() => onViewChange('resume')}
        >
          <Upload size={20} />
          <span>Resume</span>
        </button>
        
        <button
          className={`nav-item ${currentView === 'search' ? 'active' : ''}`}
          onClick={() => onViewChange('search')}
        >
          <Search size={20} />
          <span>Search Jobs</span>
        </button>
      </nav>
      
      <div className="sidebar-footer">
        <div className="status-indicator">
          <span className="status-dot active"></span>
          <span className="status-text">Auto-applying active</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

