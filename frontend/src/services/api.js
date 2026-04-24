import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const jobsAPI = {
  getAll: (params) => api.get('/jobs', { params }),
  getById: (id) => api.get(`/jobs/${id}`),
  create: (data) => api.post('/jobs', data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
  getEmployerJobs: (params) => api.get('/jobs/employer/my-jobs', { params }),
  getMatchScore: (id) => api.get(`/jobs/${id}/match`),
  getAIScores: (id) => api.get(`/jobs/${id}/ai-scores`),
};

export const applicationsAPI = {
  submit: (data) => api.post('/applications', data),
  getMyApplications: (params) => api.get('/applications/my-applications', { params }),
  getJobApplications: (jobId, params) => api.get(`/applications/job/${jobId}`, { params }),
  accept: (id) => api.put(`/applications/${id}/accept`),
  reject: (id, data) => api.put(`/applications/${id}/reject`, data),
};

export const usersAPI = {
  getById: (id) => api.get(`/users/${id}`),
  getFreelancers: (params) => api.get('/users/freelancers', { params }),
  addSkill: (data) => api.post('/users/skills', data),
  updateSkill: (skillId, data) => api.put(`/users/skills/${skillId}`, data),
  deleteSkill: (skillId) => api.delete(`/users/skills/${skillId}`),
};

export const mlAPI = {
  parseResume: (data) => api.post('/ml/parse-resume', data),
  assessSkill: (data) => api.post('/ml/assess-skill', data),
  health: () => api.get('/ml/health'),
};

export default api;