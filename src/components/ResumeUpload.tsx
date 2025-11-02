import { useState, useRef } from 'react';
import { Upload, FileText, Check, X, Zap, Loader } from 'lucide-react';
import { Resume } from '../types';
import { resumeAPI, jobsAPI } from '../services/api';
import './ResumeUpload.css';

interface ResumeUploadProps {
  resume: Resume | null;
  onResumeUpload: (resume: Resume) => void;
}

function ResumeUpload({ resume, onResumeUpload }: ResumeUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState<string | null>(null);
  const [keywords, setKeywords] = useState('developer');
  const [location, setLocation] = useState('us');
  const [maxApplications, setMaxApplications] = useState(10);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    // Validate file type
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a PDF or Word document');
      return;
    }

    try {
      setUploading(true);
      const newResume = await resumeAPI.upload(file);
      onResumeUpload(newResume);
    } catch (error: any) {
      alert(error.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteResume = async () => {
    if (!resume || !confirm('Are you sure you want to delete this resume?')) return;
    
    try {
      await resumeAPI.delete(resume.id);
      onResumeUpload(null as any);
    } catch (error: any) {
      alert(error.message || 'Failed to delete resume');
    }
  };

  const handleAutoApply = async () => {
    if (!resume) {
      alert('Please upload a resume first');
      return;
    }

    try {
      setApplying(true);
      setApplyMessage(null);
      
      const result = await jobsAPI.autoApply(keywords, location, maxApplications);
      
      setApplyMessage(
        result.message || 
        `Successfully created ${result.applicationsCreated} job applications!`
      );
      
      // Refresh the page data after a short delay
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error: any) {
      setApplyMessage(error.message || 'Failed to auto-apply. Make sure your API keys are configured.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="resume-upload fade-in">
      <div className="resume-header">
        <h1 className="resume-title">Resume Management</h1>
        <p className="resume-subtitle">Upload your resume to start auto-applying to jobs</p>
      </div>

      {uploading && (
        <div className="upload-progress">
          <Loader size={48} className="upload-spinner spinning" />
          <p>Uploading resume...</p>
        </div>
      )}
      
      {!resume && !uploading ? (
        <div
          className={`upload-zone ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleUploadClick}
        >
          <Upload size={48} className="upload-icon" />
          <h3 className="upload-title">Drop your resume here</h3>
          <p className="upload-subtitle">or click to browse</p>
          <p className="upload-formats">Supported formats: PDF, DOC, DOCX</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileInput}
            style={{ display: 'none' }}
          />
        </div>
      ) : !uploading && resume ? (
        <div className="resume-card slide-in">
          <div className="resume-icon-container">
            <FileText size={48} className="resume-icon" />
            <div className="resume-badge">
              <Check size={16} />
            </div>
          </div>
          <div className="resume-details">
            <h3 className="resume-filename">{resume.fileName}</h3>
            <div className="resume-meta">
              <span>Uploaded: {new Date(resume.uploadDate).toLocaleDateString()}</span>
              <span className="meta-separator">•</span>
              <span>Size: {resume.fileSize}</span>
            </div>
          </div>
          <button className="remove-button" onClick={handleDeleteResume}>
            <X size={20} />
          </button>
        </div>
      ) : null}

      {/* Instructions */}
      <div className="instructions-section">
        <h2 className="instructions-title">How It Works</h2>
        <div className="instructions-grid">
          <div className="instruction-card">
            <div className="instruction-number">1</div>
            <h3 className="instruction-heading">Upload Resume</h3>
            <p className="instruction-text">
              Upload your resume in PDF or Word format. Make sure it's up-to-date with your latest experience.
            </p>
          </div>
          
          <div className="instruction-card">
            <div className="instruction-number">2</div>
            <h3 className="instruction-heading">Auto-Search</h3>
            <p className="instruction-text">
              Our AI searches multiple job boards (LinkedIn, Indeed, Glassdoor, Monster) for relevant positions.
            </p>
          </div>
          
          <div className="instruction-card">
            <div className="instruction-number">3</div>
            <h3 className="instruction-heading">Smart Apply</h3>
            <p className="instruction-text">
              The system automatically applies to matching jobs using your resume and tailored cover letters.
            </p>
          </div>
          
          <div className="instruction-card">
            <div className="instruction-number">4</div>
            <h3 className="instruction-heading">Track Progress</h3>
            <p className="instruction-text">
              Monitor your applications, interviews, and responses all from your dashboard.
            </p>
          </div>
        </div>
      </div>

      {/* Settings */}
      {resume && (
        <div className="settings-section">
          <h2 className="settings-title">Auto-Apply Settings</h2>
          <div className="settings-card">
            <div className="setting-item">
              <div className="setting-info">
                <h4 className="setting-name">Job Keywords</h4>
                <p className="setting-description">Search terms for job matching (e.g., "developer", "engineer")</p>
              </div>
              <input 
                type="text" 
                className="setting-input" 
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="developer"
                style={{ width: '200px' }}
              />
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <h4 className="setting-name">Location</h4>
                <p className="setting-description">Job location (e.g., "us", "remote", "new york")</p>
              </div>
              <input 
                type="text" 
                className="setting-input" 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="us"
                style={{ width: '200px' }}
              />
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <h4 className="setting-name">Max Applications</h4>
                <p className="setting-description">Maximum number of applications to create</p>
              </div>
              <input 
                type="number" 
                className="setting-input" 
                value={maxApplications}
                onChange={(e) => setMaxApplications(Number(e.target.value))}
                min="1" 
                max="50" 
              />
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <h4 className="setting-name">Job Sources</h4>
                <p className="setting-description">Select which job boards to search</p>
              </div>
              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input type="checkbox" defaultChecked />
                  <span>LinkedIn</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" defaultChecked />
                  <span>Indeed</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" defaultChecked />
                  <span>Glassdoor</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" defaultChecked />
                  <span>Monster</span>
                </label>
              </div>
            </div>
            
          </div>
          
          <div className="auto-apply-section">
            <button 
              className="auto-apply-button"
              onClick={handleAutoApply}
              disabled={applying}
            >
              {applying ? (
                <>
                  <Loader size={20} className="spinning" />
                  <span>Searching and Applying...</span>
                </>
              ) : (
                <>
                  <Zap size={20} />
                  <span>Start Auto-Apply Now</span>
                </>
              )}
            </button>
            
            {applyMessage && (
              <div className={`apply-message ${applyMessage.includes('Successfully') || applyMessage.includes('created') ? 'success' : 'error'}`}>
                {applyMessage}
                {applyMessage.includes('API') && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                    <p>💡 <strong>Tip:</strong> Go to the "Search Jobs" section first to test your API keys and see available jobs!</p>
                  </div>
                )}
              </div>
            )}
            
            <p className="auto-apply-note">
              <strong>How it works:</strong> This will search for jobs matching your keywords, 
              create applications for each job, and link them to your uploaded resume. 
              Applications will appear in your dashboard.
            </p>
            
            <p className="api-note">
              <strong>⚠️ Important:</strong> If you're getting 400 errors, your Adzuna API keys may be invalid or expired.
              <br />
              1. Verify your keys at <a href="https://developer.adzuna.com/" target="_blank" rel="noopener noreferrer">https://developer.adzuna.com/</a>
              <br />
              2. Check your account is activated
              <br />
              3. Regenerate keys if needed and update your .env file
              <br />
              4. Restart the server after updating .env
              <br />
              <br />
              <strong>Alternative:</strong> Consider <a href="https://serpapi.com/" target="_blank" rel="noopener noreferrer">SerpAPI</a> for Google Jobs search.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResumeUpload;

