import React, { useState, useEffect } from 'react'
import { employeeAPI } from '../api'

function EmployeeList({ refreshKey }) {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    fetchEmployees()
  }, [refreshKey])

  const fetchEmployees = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await employeeAPI.getAll()
      setEmployees(response.data)
    } catch (err) {
      setError('Failed to load employees. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (employeeId) => {
    if (!window.confirm(`Are you sure you want to delete employee ${employeeId}?`)) {
      return
    }

    setDeleteError('')
    try {
      await employeeAPI.delete(employeeId)
      setEmployees(employees.filter(emp => emp.employee_id !== employeeId))
    } catch (err) {
      setDeleteError('Failed to delete employee. Please try again.')
      console.error(err)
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

  if (employees.length === 0) {
    return (
      <div className="empty-state">
        <p>📋 No employees found</p>
        <p>Add your first employee using the form above.</p>
      </div>
    )
  }

  return (
    <div>
      {deleteError && <div className="alert alert-error">{deleteError}</div>}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(employee => (
              <tr key={employee.id}>
                <td>{employee.employee_id}</td>
                <td>{employee.full_name}</td>
                <td>{employee.email}</td>
                <td>{employee.department}</td>
                <td>{new Date(employee.created_at).toLocaleDateString()}</td>
                <td>
                  <div className="table-actions">
                    <button
                      onClick={() => handleDelete(employee.employee_id)}
                      className="btn-danger btn-small"
                      title="Delete employee"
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
    </div>
  )
}

export default EmployeeList
