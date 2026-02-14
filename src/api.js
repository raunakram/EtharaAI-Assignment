import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://13.205.64.180:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Employee APIs
export const employeeAPI = {
  getAll: () => api.get('/api/employees'),
  getById: (id) => api.get(`/api/employees/${id}`),
  create: (data) => api.post('/api/employees', data),
  update: (id, data) => api.put(`/api/employees/${id}`, data),
  delete: (id) => api.delete(`/api/employees/${id}`),
}

// Attendance APIs
export const attendanceAPI = {
  getAll: (params) => api.get('/api/attendance', { params }),
  getById: (id) => api.get(`/api/attendance/${id}`),
  create: (data) => api.post('/api/attendance', data),
  update: (id, status) => api.put(`/api/attendance/${id}`, null, { params: { status } }),
  delete: (id) => api.delete(`/api/attendance/${id}`),
  getByEmployee: (employeeId) => api.get('/api/attendance', { params: { employee_id: employeeId } }),
  getSummary: (employeeId) => api.get(`/api/employees/${employeeId}/attendance-summary`),
}

// Dashboard APIs
export const dashboardAPI = {
  get: () => api.get('/api/dashboard'),
}

export default api
