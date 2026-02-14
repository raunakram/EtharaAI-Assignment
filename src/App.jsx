import React, { useState, useEffect } from 'react'
import './App.css'
import EmployeeList from './components/EmployeeList'
import EmployeeForm from './components/EmployeeForm'
import AttendanceList from './components/AttendanceList'
import AttendanceForm from './components/AttendanceForm'
import Dashboard from './components/Dashboard'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [refreshEmployees, setRefreshEmployees] = useState(0)
  const [refreshAttendance, setRefreshAttendance] = useState(0)
  const [refreshDashboard, setRefreshDashboard] = useState(0)

  const handleEmployeeAdded = () => {
    setRefreshEmployees(prev => prev + 1)
    setRefreshDashboard(prev => prev + 1)
  }

  const handleAttendanceAdded = () => {
    setRefreshAttendance(prev => prev + 1)
    setRefreshDashboard(prev => prev + 1)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1 className="logo">
            <span className="logo-icon">📊</span> HRMS Lite
          </h1>
          <p className="tagline">Human Resource Management System</p>
        </div>
      </header>

      <nav className="navigation">
        <button
          className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📈 Dashboard
        </button>
        <button
          className={`nav-tab ${activeTab === 'employees' ? 'active' : ''}`}
          onClick={() => setActiveTab('employees')}
        >
          👥 Employees
        </button>
        <button
          className={`nav-tab ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          📋 Attendance
        </button>
      </nav>

      <main className="main-content">
        <div className="container">
          {activeTab === 'dashboard' && (
            <Dashboard refreshKey={refreshDashboard} />
          )}

          {activeTab === 'employees' && (
            <div className="tab-content">
              <section className="section">
                <h2>Add New Employee</h2>
                <EmployeeForm onEmployeeAdded={handleEmployeeAdded} />
              </section>

              <section className="section">
                <h2>Employee Directory</h2>
                <EmployeeList refreshKey={refreshEmployees} />
              </section>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="tab-content">
              <section className="section">
                <h2>Mark Attendance</h2>
                <AttendanceForm onAttendanceAdded={handleAttendanceAdded} />
              </section>

              <section className="section">
                <h2>Attendance Records</h2>
                <AttendanceList refreshKey={refreshAttendance} />
              </section>
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <p>&copy; 2024 HRMS Lite. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
