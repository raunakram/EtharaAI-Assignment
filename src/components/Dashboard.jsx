import React, { useState, useEffect } from 'react'
import { dashboardAPI, employeeAPI, attendanceAPI } from '../api'
import './Dashboard.css'

function Dashboard({ refreshKey }) {
  const [stats, setStats] = useState({
    total_employees: 0,
    total_attendance_records: 0,
  })
  const [employees, setEmployees] = useState([])
  const [summaries, setSummaries] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboardData()
  }, [refreshKey])

  const fetchDashboardData = async () => {
    setLoading(true)
    setError('')
    try {
      const [dashboardRes, employeesRes] = await Promise.all([
        dashboardAPI.get(),
        employeeAPI.getAll(),
      ])

      setStats(dashboardRes.data)
      setEmployees(employeesRes.data)

      // Fetch attendance summaries for each employee
      const newSummaries = {}
      for (const emp of employeesRes.data) {
        try {
          const summaryRes = await attendanceAPI.getSummary(emp.employee_id)
          newSummaries[emp.employee_id] = summaryRes.data
        } catch (err) {
          newSummaries[emp.employee_id] = {
            present_days: 0,
            absent_days: 0,
            total_records: 0,
          }
        }
      }
      setSummaries(newSummaries)
    } catch (err) {
      setError('Failed to load dashboard. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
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
    <div className="dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-value">{stats.total_employees}</div>
            <div className="stat-label">Total Employees</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <div className="stat-value">{stats.total_attendance_records}</div>
            <div className="stat-label">Attendance Records</div>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <h3>Employee Attendance Summary</h3>
        {employees.length === 0 ? (
          <div className="empty-state">
            <p>📊 No employee data available</p>
            <p>Add employees to see their attendance summary.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Department</th>
                  <th>Present Days</th>
                  <th>Absent Days</th>
                  <th>Total Records</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => {
                  const summary = summaries[emp.employee_id] || {
                    present_days: 0,
                    absent_days: 0,
                    total_records: 0,
                  }
                  return (
                    <tr key={emp.id}>
                      <td>{emp.employee_id}</td>
                      <td>{emp.full_name}</td>
                      <td>{emp.department}</td>
                      <td>
                        <span className="badge badge-success">
                          {summary.present_days}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-danger">
                          {summary.absent_days}
                        </span>
                      </td>
                      <td>{summary.total_records}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
