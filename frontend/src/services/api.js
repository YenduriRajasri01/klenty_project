import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const projectService = {
  getProjects: async (params = {}) => {
    const response = await API.get('/projects', { params });
    return response.data;
  },

  getProject: async (id) => {
    const response = await API.get(`/projects/${id}`);
    return response.data;
  },

  createProject: async (projectData) => {
    const response = await API.post('/projects', projectData);
    return response.data;
  },

  updateProject: async (id, projectData) => {
    const response = await API.put(`/projects/${id}`, projectData);
    return response.data;
  },

  deleteProject: async (id) => {
    const response = await API.delete(`/projects/${id}`);
    return response.data;
  },

  getStats: async () => {
    const response = await API.get('/projects/stats');
    return response.data;
  },

  addComment: async (id, commentData) => {
    const response = await API.post(`/projects/${id}/comments`, commentData);
    return response.data;
  }
};

export default API;
