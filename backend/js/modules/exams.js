
/* =========================================
   UCTI — EXAMS & RESULTS MODULE
   File: js/modules/exams.js
========================================= */

import { showNotification } from "../app.js";
import { USER_ROLES, hasRole } from "../auth.js";


/* =========================================
   1. EXAM STATE
========================================= */

export const examState = {
    exams: [],
    marks: []
};


/* =========================================
   2. ADMIN ACCESS
========================================= */

function checkExamAccess() {

    if (!hasRole(USER_ROLES.ADMIN)) {
        showNotification("Admin permission required.", "error");
        return false;
    }

    return true;
}


/* =========================================
   3. CREATE EXAM
========================================= */

export function createExam(data) {

    if (!checkExamAccess()) return null;

    const name = String(data.name || "").trim();
    const courseId = String(data.courseId || "").trim();
    const maxMarks = Number(data.maxMarks);

    if (
        !name ||
        !courseId ||
        !Number.isFinite(maxMarks) ||
        maxMarks <= 0
    ) {
        showNotification("Enter valid exam details.", "warning");
        return null;
    }

    const exam = {
        id: crypto.randomUUID(),
        name,
        courseId,
        maxMarks,
        examDate: data.examDate || "",
        createdAt: new Date().toISOString()
    };

    examState.exams.push(exam);

    showNotification("Exam created successfully.", "success");

    return exam;
}


/* =========================================
   4. ENTER STUDENT MARKS
========================================= */

export function enterMarks(data) {

    if (!checkExamAccess()) return null;

    const exam = examState.exams.find(
        item => item.id === data.examId
    );

    const studentId = String(data.studentId || "").trim();
    const marks = Number(data.marks);

    if (!exam || !studentId) {
        showNotification("Exam or student not found.", "error");
        return null;
    }

    if (
        !Number.isFinite(marks) ||
        marks < 0 ||
        marks > exam.maxMarks
    ) {
        showNotification("Marks are outside the valid range.", "warning");
        return null;
    }

    const existing = examState.marks.find(
        item =>
            item.examId === exam.id &&
            item.studentId === studentId
    );

    if (existing) {
        existing.marks = marks;
        existing.updatedAt = new Date().toISOString();

        showNotification("Marks updated.", "success");
        return existing;
    }

    const result = {
        id: crypto.randomUUID(),
        examId: exam.id,
        studentId,
        marks,
        createdAt: new Date().toISOString()
    };

    examState.marks.push(result);

    showNotification("Marks saved successfully.", "success");

    return result;
}


/* =========================================
   5. CALCULATE RESULT
========================================= */

export function calculateResult(examId, studentId) {

    const exam = examState.exams.find(
        item => item.id === examId
    );

    const result = examState.marks.find(
        item =>
            item.examId === examId &&
            item.studentId === String(studentId)
    );

    if (!exam || !result) return null;

    const percentage = Number(
        ((result.marks / exam.maxMarks) * 100).toFixed(2)
    );

    return {
        examName: exam.name,
        obtainedMarks: result.marks,
        maximumMarks: exam.maxMarks,
        percentage,
        status: percentage >= 40 ? "Pass" : "Needs Review"
    };
}


/* =========================================
   6. GET EXAM RESULTS
========================================= */

export function getExamResults(examId) {

    if (!checkExamAccess()) return [];

    return examState.marks
        .filter(item => item.examId === examId)
        .map(item => ({
            ...item,
            result: calculateResult(
                item.examId,
                item.studentId
            )
        }));
}


/* =========================================
   7. INITIALIZE MODULE
========================================= */

export function initExamsModule() {

    console.log("UCTI Exams module initialized.");

}
