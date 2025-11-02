export interface JobApplication {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  source: string;
  appliedDate: string;
  status: 'pending' | 'applied' | 'rejected' | 'interview' | 'offer';
  salary?: string;
  jobType: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
}

export interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  appliedToday: number;
  interviews: number;
}

export interface Resume {
  id: string;
  fileName: string;
  uploadDate: string;
  fileSize: string;
}

