from sqlalchemy.orm import Session
from sqlalchemy import and_
from models import Employee, Attendance
from schemas import EmployeeCreate, EmployeeUpdate, AttendanceCreate
from datetime import date


# Employee CRUD operations
def get_employees(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Employee).offset(skip).limit(limit).all()


def get_employee_by_id(db: Session, employee_id: str):
    return db.query(Employee).filter(Employee.employee_id == employee_id).first()


def get_employee_by_email(db: Session, email: str):
    return db.query(Employee).filter(Employee.email == email).first()


def create_employee(db: Session, employee: EmployeeCreate):
    db_employee = Employee(**employee.dict())
    db.add(db_employee)
    db.commit()
    db.refresh(db_employee)
    return db_employee


def update_employee(db: Session, employee_id: str, employee: EmployeeUpdate):
    db_employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if db_employee:
        update_data = employee.dict(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_employee, key, value)
        db.commit()
        db.refresh(db_employee)
    return db_employee


def delete_employee(db: Session, employee_id: str):
    db_employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if db_employee:
        db.delete(db_employee)
        db.commit()
    return db_employee


# Attendance CRUD operations
def create_attendance(db: Session, attendance: AttendanceCreate):
    db_attendance = Attendance(**attendance.dict())
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    return db_attendance


def get_attendance(
    db: Session,
    employee_id: str = None,
    start_date: date = None,
    end_date: date = None,
    skip: int = 0,
    limit: int = 100
):
    query = db.query(Attendance)
    
    if employee_id:
        query = query.filter(Attendance.employee_id == employee_id)
    
    if start_date and end_date:
        query = query.filter(
            and_(Attendance.date >= start_date, Attendance.date <= end_date)
        )
    
    return query.offset(skip).limit(limit).all()


def get_attendance_by_id(db: Session, attendance_id: int):
    return db.query(Attendance).filter(Attendance.id == attendance_id).first()


def update_attendance(db: Session, attendance_id: int, status: str):
    db_attendance = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if db_attendance:
        db_attendance.status = status
        db.commit()
        db.refresh(db_attendance)
    return db_attendance


def delete_attendance(db: Session, attendance_id: int):
    db_attendance = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if db_attendance:
        db.delete(db_attendance)
        db.commit()
    return db_attendance


def get_attendance_summary(db: Session, employee_id: str):
    """Get attendance summary for an employee"""
    attendance_records = db.query(Attendance).filter(
        Attendance.employee_id == employee_id
    ).all()
    
    present_count = sum(1 for record in attendance_records if record.status == "Present")
    absent_count = sum(1 for record in attendance_records if record.status == "Absent")
    
    return {
        "employee_id": employee_id,
        "total_records": len(attendance_records),
        "present_days": present_count,
        "absent_days": absent_count
    }
