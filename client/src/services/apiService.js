import api from './api';

// Auth endpoints
export const authService = {
  signup: async (data) => {
    const response = await api.post('/auth/signup', data);
    return response.data;
  },

  login: async (data) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, password) => {
    const response = await api.put(`/auth/reset-password/${token}`, { password });
    return response.data;
  },
};

// Notes endpoints
export const notesService = {
  upload: async (formData) => {
    const response = await api.post('/notes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getNotes: async (params) => {
    const response = await api.get('/notes', { params });
    return response.data;
  },

  getNote: async (id) => {
    const response = await api.get(`/notes/${id}`);
    return response.data;
  },

  updateNote: async (id, data) => {
    const response = await api.put(`/notes/${id}`, data);
    return response.data;
  },

  deleteNote: async (id) => {
    const response = await api.delete(`/notes/${id}`);
    return response.data;
  },
};

// Summary endpoints
export const summaryService = {
  generate: async (data) => {
    const response = await api.post('/summary/generate', data);
    return response.data;
  },

  getSummaries: async () => {
    const response = await api.get('/summary');
    return response.data;
  },

  getNoteSummaries: async (noteId) => {
    const response = await api.get(`/summary/note/${noteId}`);
    return response.data;
  },

  getSummary: async (id) => {
    const response = await api.get(`/summary/${id}`);
    return response.data;
  },

  deleteSummary: async (id) => {
    const response = await api.delete(`/summary/${id}`);
    return response.data;
  },
};

// Quiz endpoints
export const quizService = {
  generate: async (data) => {
    const response = await api.post('/quiz/generate', data);
    return response.data;
  },

  getQuizzes: async () => {
    const response = await api.get('/quiz');
    return response.data;
  },

  getQuiz: async (id) => {
    const response = await api.get(`/quiz/${id}`);
    return response.data;
  },

  submitQuiz: async (id, data) => {
    const response = await api.post(`/quiz/${id}/submit`, data);
    return response.data;
  },

  getAttempts: async (id) => {
    const response = await api.get(`/quiz/${id}/attempts`);
    return response.data;
  },

  deleteQuiz: async (id) => {
    const response = await api.delete(`/quiz/${id}`);
    return response.data;
  },
};

// History endpoints
export const historyService = {
  getHistory: async (params) => {
    const response = await api.get('/history', { params });
    return response.data;
  },

  getHistoryItem: async (id) => {
    const response = await api.get(`/history/${id}`);
    return response.data;
  },

  deleteHistoryItem: async (id) => {
    const response = await api.delete(`/history/${id}`);
    return response.data;
  },

  clearHistory: async () => {
    const response = await api.delete('/history');
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/history/stats');
    return response.data;
  },
};

// Profile endpoints
export const profileService = {
  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/profile', data);
    return response.data;
  },

  uploadAvatar: async (formData) => {
    const response = await api.post('/profile/avatar', formData);
    return response.data;
  },

  updatePreferences: async (data) => {
    const response = await api.put('/profile/preferences', data);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/profile/stats');
    return response.data;
  },

  getMotivation: async () => {
    const response = await api.get('/profile/motivation');
    return response.data;
  },

  addAchievement: async (data) => {
    const response = await api.post('/profile/achievement', data);
    return response.data;
  },
};
