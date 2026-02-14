import React, { useState, useEffect } from 'react'
import { attendanceAPI } from '../api'

function AttendanceList({ refreshKey }) {
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [filterEmployeeId, setFilterEmployeeId] = useState('')

  useEffect(() => {
    fetchAttendance()
  }, [refreshKey])

  const fetchAttendance = async () => {
    setLoading(true)
    setError('')
    try {
      const params = filterEmployeeId ? { employee_id: filterEmployeeId } : {}
      const response = await attendanceAPI.getAll(params)
      setAttendance(response.data.sort((a, b) => new Date(b.date) - new Date(a.date)))
    } catch (err) {
      setError('Failed to load attendance records. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (attendanceId) => {
    if (!window.confirm('Are you sure you want to delete this attendance record?')) {
      return
    }

    setDeleteError('')
    try {
      await attendanceAPI.delete(attendanceId)
      setAttendance(attendance.filter(record => record.id !== attendanceId))
    } catch (err) {
      setDeleteError('Failed to delete attendance record. Please try again.')
      console.error(err)
    }
  }

  const getStatusBadge = (status) => {
    return (
      <span className={`status-badge status-${status.toLowerCase()}`}>
        {status}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>
  }

  return (
    <div>
      {deleteError && <div className="alert alert-error">{deleteError}</div>}
      
      <div className="form-group" style={{ marginBottom: '1rem', maxWidth: '300px' }}>
        <label htmlFor="filter">Filter by Employee ID</label>
        <input
          type="text"
          id="filter"
          value={filterEmployeeId}
          onChange={(e) => setFilterEmployeeId(e.target.value)}
          placeholder="Leave empty to see all"
          onKeyUp={fetchAttendance}
        />
      </div>

      {attendance.length === 0 ? (
        <div className="empty-state">
          <p>📋 No attendance records found</p>
          <p>Mark attendance using the form above.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Date</th>
                <th>Status</th>
                <th>Marked At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map(record => (
                <tr key={record.id}>
                  <td>{record.employee_id}</td>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>{getStatusBadge(record.status)}</td>
                  <td>{new Date(record.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="btn-danger btn-small"
                        title="Delete record"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AttendanceList
