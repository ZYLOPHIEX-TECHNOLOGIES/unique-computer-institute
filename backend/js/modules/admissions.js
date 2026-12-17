
/* =========================================
   UCTI — ADMISSIONS MODULE
   File: js/modules/admissions.js
========================================= */

import {
    showNotification,
    escapeHTML,
    formatDate
} from "../app.js";

import {
    USER_ROLES,
    hasRole
} from "../auth.js";


/* =========================================
   1. ADMISSION CONFIGURATION
========================================= */

export const ADMISSION_STATUS = Object.freeze({

    NEW: "new",
    CONTACTED: "contacted",
    APPROVED: "approved",
    REJECTED: "rejected"

});


/* =========================================
   2. ADMISSION STATE
========================================= */

export const admissionState = {

    enquiries: []

};


/* =========================================
   3. GENERATE ENQUIRY ID
========================================= */

function generateEnquiryId() {

    const uniquePart = globalThis.crypto?.randomUUID
        ? crypto.randomUUID().replace(/-/g, "").slice(0, 8)
        : Math.random().toString(36).slice(2, 10);

    return `ENQ-${Date.now()}-${uniquePart}`.toUpperCase();

}


/* =========================================
   4. VALIDATE ENQUIRY
========================================= */

export function validateEnquiry(data = {}) {

    if (!data.name?.trim()) {
        return "Student name is required.";
    }

    if (!/^[6-9]\d{9}$/.test(data.phone?.trim() || "")) {
        return "Enter a valid 10-digit mobile number.";
    }

    if (!data.course?.trim()) {
        return "Please select a course.";
    }

    if (
        data.email?.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    ) {
        return "Enter a valid email address.";
    }

    return null;

}


/* =========================================
   5. CREATE ENQUIRY
========================================= */

export function createEnquiry(data = {}) {

    const error = validateEnquiry(data);

    if (error) {

        showNotification(error, "warning");

        return null;

    }

    const enquiry = {

        id: generateEnquiryId(),

        name: data.name.trim(),

        phone: data.phone.trim(),

        email: data.email?.trim() || "",

        guardian: data.guardian?.trim() || "",

        course: data.course.trim(),

        message: data.message?.trim() || "",

        status: ADMISSION_STATUS.NEW,

        createdAt: new Date().toISOString()

    };


    admissionState.enquiries.unshift(enquiry);

    showNotification(
        "Admission enquiry submitted successfully.",
        "success"
    );

    return { ...enquiry };

}


/* =========================================
   6. ADMIN ACCESS CONTROL
========================================= */

function checkAdmissionAdminAccess() {

    if (!hasRole(USER_ROLES.ADMIN)) {

        showNotification(
            "Admin permission required.",
            "error"
        );

        return false;

    }

    return true;

}


/* =========================================
   7. GET ALL ENQUIRIES
========================================= */

export function getEnquiries() {

    if (!checkAdmissionAdminAccess()) {
        return [];
    }

    return admissionState.enquiries.map(
        enquiry => ({ ...enquiry })
    );

}


/* =========================================
   8. GET ENQUIRY BY ID
========================================= */

export function getEnquiryById(id) {

    if (!checkAdmissionAdminAccess()) {
        return null;
    }

    const enquiry = admissionState.enquiries.find(
        item => item.id === id
    );

    return enquiry ? { ...enquiry } : null;

}


/* =========================================
   9. GET ENQUIRY SUMMARY
========================================= */

export function getEnquirySummary() {

    if (!checkAdmissionAdminAccess()) {
        return null;
    }

    const enquiries = admissionState.enquiries;

    return {

        total: enquiries.length,

        new: enquiries.filter(
            item => item.status === ADMISSION_STATUS.NEW
        ).length,

        contacted: enquiries.filter(
            item => item.status === ADMISSION_STATUS.CONTACTED
        ).length,

        approved: enquiries.filter(
            item => item.status === ADMISSION_STATUS.APPROVED
        ).length,

        rejected: enquiries.filter(
            item => item.status === ADMISSION_STATUS.REJECTED
        ).length

    };

}


/* =========================================
   10. UPDATE ENQUIRY STATUS
========================================= */

export function updateEnquiryStatus(id, status) {

    if (!checkAdmissionAdminAccess()) {
        return false;
    }

    const validStatuses = Object.values(
        ADMISSION_STATUS
    );

    if (!validStatuses.includes(status)) {

        showNotification(
            "Invalid enquiry status.",
            "error"
        );

        return false;

    }

    const enquiry = admissionState.enquiries.find(
        item => item.id === id
    );

    if (!enquiry) {

        showNotification(
            "Enquiry not found.",
            "error"
        );

        return false;

    }

    enquiry.status = status;
    enquiry.updatedAt = new Date().toISOString();

    showNotification(
        "Enquiry status updated.",
        "success"
    );

    return true;

}


/* =========================================
   11. DELETE ENQUIRY
========================================= */

export function deleteEnquiry(id) {

    if (!checkAdmissionAdminAccess()) {
        return false;
    }

    const index = admissionState.enquiries.findIndex(
        item => item.id === id
    );

    if (index === -1) {

        showNotification(
            "Enquiry not found.",
            "error"
        );

        return false;

    }

    admissionState.enquiries.splice(index, 1);

    showNotification(
        "Enquiry deleted.",
        "success"
    );

    return true;

}


/* =========================================
   12. RENDER ENQUIRY ROW
========================================= */

export function renderEnquiryRow(enquiry) {

    if (!enquiry) return "";

    return `

        <tr>

            <td>${escapeHTML(enquiry.id)}</td>

            <td>${escapeHTML(enquiry.name)}</td>

            <td>${escapeHTML(enquiry.phone)}</td>

            <td>${escapeHTML(enquiry.course)}</td>

            <td>
                <span class="status-badge ${escapeHTML(enquiry.status)}">
                    ${escapeHTML(enquiry.status)}
                </span>
            </td>

            <td>
                ${escapeHTML(formatDate(enquiry.createdAt))}
            </td>

        </tr>

    `;

}


/* =========================================
   13. RENDER ENQUIRY LIST
========================================= */

export function renderEnquiryList() {

    const enquiries = getEnquiries();

    if (!hasRole(USER_ROLES.ADMIN)) {
        return "";
    }

    if (enquiries.length === 0) {

        return `

            <div class="empty-state">

                <h3>No Admission Enquiries</h3>

                <p>
                    New admission enquiries will appear here.
                </p>

            </div>

        `;

    }

    return `

        <div class="table-responsive">

            <table>

                <thead>

                    <tr>
                        <th>Enquiry ID</th>
                        <th>Student Name</th>
                        <th>Phone</th>
                        <th>Course</th>
                        <th>Status</th>
                        <th>Date</th>
                    </tr>

                </thead>

                <tbody>

                    ${enquiries.map(renderEnquiryRow).join("")}

                </tbody>

            </table>

        </div>

    `;

}


/* =========================================
   14. MODULE INITIALIZATION
========================================= */

export function initAdmissionsModule() {

    console.log(
        "UCTI Admissions module initialized."
    );

}
