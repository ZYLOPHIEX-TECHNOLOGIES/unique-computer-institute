
/* =========================================
   UCTI — ATTENDANCE MANAGEMENT MODULE
   File: js/modules/attendance.js
========================================= */

import { showNotification } from "../app.js";
import { USER_ROLES, hasRole } from "../auth.js";


/* =========================================
   1. ATTENDANCE STATE
========================================= */

export const attendanceState = {
    records: []
};


/* =========================================
   2. ACCESS CONTROL
========================================= */

function canManageAttendance() {
    return (
        hasRole(USER_ROLES.ADMIN) ||
        hasRole(USER_ROLES.TEACHER)
    );
}


/* =========================================
   3. MARK ATTENDANCE
========================================= */

export function markAttendance(data) {

    if (!canManageAttendance()) {
        showNotification("Permission denied.", "error");
        return null;
    }

    const studentId = String(data.studentId || "").trim();
    const date = String(data.date || "").trim();
    const status = String(data.status || "").toLowerCase();

    const validStatuses = [
        "present",
        "absent",
        "late",
        "leave"
    ];

    if (!studentId || !date || !validStatuses.includes(status)) {
        showNotification("Invalid attendance details.", "warning");
        return null;
    }

    const existing = attendanceState.records.find(
        record =>
            record.studentId === studentId &&
            record.date === date
    );

    if (existing) {
        existing.status = status;
        existing.updatedAt = new Date().toISOString();

        showNotification("Attendance updated.", "success");
        return existing;
    }

    const record = {
        id: crypto.randomUUID(),
        studentId,
        date,
        status,
        createdAt: new Date().toISOString()
    };

    attendanceState.records.push(record);

    showNotification("Attendance marked successfully.", "success");

    return record;
}


/* =========================================
   4. GET STUDENT ATTENDANCE
========================================= */

export function getStudentAttendance(studentId) {

    if (!canManageAttendance()) return [];

    return attendanceState.records.filter(
        record => record.studentId === String(studentId)
    );
}


/* =========================================
   5. GET DATE-WISE ATTENDANCE
========================================= */

export function getAttendanceByDate(date) {

    if (!canManageAttendance()) return [];

    return attendanceState.records.filter(
        record => record.date === date
    );
}


/* =========================================
   6. CALCULATE ATTENDANCE SUMMARY
========================================= */

export function getAttendanceSummary(studentId) {

    if (!canManageAttendance()) return null;

    const records = getStudentAttendance(studentId);

    const total = records.length;

    const present = records.filter(
        item => item.status === "present"
    ).length;

    const absent = records.filter(
        item => item.status === "absent"
    ).length;

    const late = records.filter(
        item => item.status === "late"
    ).length;

    const leave = records.filter(
        item => item.status === "leave"
    ).length;

    const percentage = total
        ? Math.round(((present + late) / total) * 100)
        : 0;

    return {
        total,
        present,
        absent,
        late,
        leave,
        percentage
    };
}


/* =========================================
   7. INITIALIZE MODULE
========================================= */

export function initAttendanceModule() {
    console.log("UCTI Attendance module initialized.");
}
