import React, { useState, useEffect } from 'react'
import { attendanceAPI, employeeAPI } from '../api'

function AttendanceForm({ onAttendanceAdded }) {
  const [formData, setFormData] = useState({
    employee_id: '',
    date: '',
    status: 'Present',
  })
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAll()
      setEmployees(response.data)
    } catch (err) {
      console.error('Failed to load employees:', err)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.employee_id || !formData.date) {
      setError('Please select an employee and date')
      return
    }

    setLoading(true)
    try {
      await attendanceAPI.create(formData)
      setSuccess('Attendance marked successfully!')
      setFormData({
        employee_id: '',
        date: '',
        status: 'Present',
      })
      if (onAttendanceAdded) onAttendanceAdded()
      
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Failed to mark attendance'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="form-group">
        <label htmlFor="employee_id">Employee *</label>
        <select
          id="employee_id"
          name="employee_id"
          value={formData.employee_id}
          onChange={handleChange}
          disabled={loading}
        >
          <option value="">-- Select an Employee --</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.employee_id}>
              {emp.employee_id} - {emp.full_name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="date">Date *</label>
        <input
          type="date"
          id="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label htmlFor="status">Status *</label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          disabled={loading}
        >
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
        </select>
      </div>

      <div className="button-group">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Marking...' : 'Mark Attendance'}
        </button>
      </div>
    </form>
  )
}

export default AttendanceForm
