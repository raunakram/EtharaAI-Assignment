from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import date
import database
import crud
import schemas
from models import Employee, Attendance

# Create tables
database.Base.metadata.create_all(bind=database.engine)

app = FastAPI(
    title="HRMS Lite API",
    description="A lightweight Human Resource Management System API",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# ==================== EMPLOYEE ENDPOINTS ====================

@app.post("/api/employees", response_model=schemas.Employee, tags=["Employees"])
def create_employee(employee: schemas.EmployeeCreate, db: Session = Depends(database.get_db)):
    """Create a new employee"""
    # Check if employee_id already exists
    db_employee = crud.get_employee_by_id(db, employee.employee_id)
    if db_employee:
        raise HTTPException(status_code=400, detail="Employee ID already exists")
    
    # Check if email already exists
    db_email = crud.get_employee_by_email(db, employee.email)
    if db_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    return crud.create_employee(db=db, employee=employee)


@app.get("/api/employees", response_model=list[schemas.Employee], tags=["Employees"])
def list_employees(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(database.get_db)
):
    """Get all employees"""
    employees = crud.get_employees(db, skip=skip, limit=limit)
    return employees


@app.get("/api/employees/{employee_id}", response_model=schemas.Employee, tags=["Employees"])
def get_employee(employee_id: str, db: Session = Depends(database.get_db)):
    """Get a specific employee by ID"""
    employee = crud.get_employee_by_id(db, employee_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee


@app.put("/api/employees/{employee_id}", response_model=schemas.Employee, tags=["Employees"])
def update_employee(
    employee_id: str,
    employee: schemas.EmployeeUpdate,
    db: Session = Depends(database.get_db)
):
    """Update an employee"""
    db_employee = crud.get_employee_by_id(db, employee_id)
    if not db_employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Check if new email exists
    if employee.email:
        existing_email = crud.get_employee_by_email(db, employee.email)
        if existing_email and existing_email.id != db_employee.id:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    updated_employee = crud.update_employee(db=db, employee_id=employee_id, employee=employee)
    return updated_employee


@app.delete("/api/employees/{employee_id}", tags=["Employees"])
def delete_employee(employee_id: str, db: Session = Depends(database.get_db)):
    """Delete an employee"""
    db_employee = crud.get_employee_by_id(db, employee_id)
    if not db_employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    crud.delete_employee(db=db, employee_id=employee_id)
    return {"message": "Employee deleted successfully", "employee_id": employee_id}


# ==================== ATTENDANCE ENDPOINTS ====================

@app.post("/api/attendance", response_model=schemas.AttendanceResponse, tags=["Attendance"])
def mark_attendance(attendance: schemas.AttendanceCreate, db: Session = Depends(database.get_db)):
    """Mark attendance for an employee"""
    # Check if employee exists
    employee = crud.get_employee_by_id(db, attendance.employee_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Check for duplicate attendance on same date
    existing = db.query(Attendance).filter(
        (Attendance.employee_id == attendance.employee_id) &
        (Attendance.date == attendance.date)
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=400,
            detail="Attendance already marked for this employee on this date"
        )
    
    return crud.create_attendance(db=db, attendance=attendance)


@app.get("/api/attendance", response_model=list[schemas.AttendanceResponse], tags=["Attendance"])
def get_attendance(
    employee_id: str = Query(None),
    start_date: date = Query(None),
    end_date: date = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(database.get_db)
):
    """Get attendance records with optional filters"""
    if employee_id:
        employee = crud.get_employee_by_id(db, employee_id)
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
    
    attendance = crud.get_attendance(
        db=db,
        employee_id=employee_id,
        start_date=start_date,
        end_date=end_date,
        skip=skip,
        limit=limit
    )
    return attendance


@app.get("/api/attendance/{attendance_id}", response_model=schemas.AttendanceResponse, tags=["Attendance"])
def get_attendance_record(attendance_id: int, db: Session = Depends(database.get_db)):
    """Get a specific attendance record"""
    attendance = crud.get_attendance_by_id(db, attendance_id)
    if not attendance:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    return attendance


@app.put("/api/attendance/{attendance_id}", response_model=schemas.AttendanceResponse, tags=["Attendance"])
def update_attendance_record(
    attendance_id: int,
    status: str = Query(..., pattern="^(Present|Absent)$"),
    db: Session = Depends(database.get_db)
):
    """Update attendance status"""
    attendance = crud.get_attendance_by_id(db, attendance_id)
    if not attendance:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    
    return crud.update_attendance(db=db, attendance_id=attendance_id, status=status)


@app.delete("/api/attendance/{attendance_id}", tags=["Attendance"])
def delete_attendance_record(attendance_id: int, db: Session = Depends(database.get_db)):
    """Delete an attendance record"""
    attendance = crud.get_attendance_by_id(db, attendance_id)
    if not attendance:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    
    crud.delete_attendance(db=db, attendance_id=attendance_id)
    return {"message": "Attendance record deleted successfully", "attendance_id": attendance_id}


# ==================== DASHBOARD ENDPOINTS ====================

@app.get("/api/employees/{employee_id}/attendance-summary", tags=["Dashboard"])
def get_employee_attendance_summary(employee_id: str, db: Session = Depends(database.get_db)):
    """Get attendance summary for an employee"""
    employee = crud.get_employee_by_id(db, employee_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    return crud.get_attendance_summary(db=db, employee_id=employee_id)


@app.get("/api/dashboard", tags=["Dashboard"])
def get_dashboard(db: Session = Depends(database.get_db)):
    """Get dashboard summary"""
    total_employees = db.query(Employee).count()
    total_attendance_records = db.query(Attendance).count()
    
    return {
        "total_employees": total_employees,
        "total_attendance_records": total_attendance_records
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
