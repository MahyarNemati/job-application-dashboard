const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || error.message || 'API request failed');
  }

  return response.json();
}

// Resume API
export const resumeAPI = {
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);

    const response = await fetch(`${API_BASE_URL}/resume/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(error.error || 'Failed to upload resume');
    }

    return response.json();
  },

  getCurrent: async () => {
    return fetchAPI('/resume/current');
  },

  delete: async (id: string) => {
    return fetchAPI(`/resume/${id}`, { method: 'DELETE' });
  },
};

// Jobs API
export const jobsAPI = {
  search: async (keywords: string, location: string, results: number = 50) => {
    return fetchAPI('/jobs/search', {
      method: 'POST',
      body: JSON.stringify({ keywords, location, results }),
    });
  },

  autoApply: async (keywords: string, location: string, maxApplications: number = 10) => {
    return fetchAPI('/jobs/auto-apply', {
      method: 'POST',
      body: JSON.stringify({ keywords, location, maxApplications }),
    });
  },
};

// Applications API
export const applicationsAPI = {
  getAll: async (status?: string, sortBy?: string) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (sortBy) params.append('sortBy', sortBy);
    
    const query = params.toString();
    return fetchAPI(`/applications${query ? `?${query}` : ''}`);
  },

  getById: async (id: string) => {
    return fetchAPI(`/applications/${id}`);
  },

  updateStatus: async (id: string, status: string) => {
    return fetchAPI(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  delete: async (id: string) => {
    return fetchAPI(`/applications/${id}`, { method: 'DELETE' });
  },

  getStats: async () => {
    return fetchAPI('/applications/stats/summary');
  },
};

