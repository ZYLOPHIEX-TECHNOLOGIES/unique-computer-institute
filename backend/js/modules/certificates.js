
/* =========================================
   UCTI — CERTIFICATE MANAGEMENT MODULE
   File: js/modules/certificates.js
========================================= */

import {
    showNotification,
    escapeHTML
} from "../app.js";

import {
    USER_ROLES,
    hasRole
} from "../auth.js";


/* =========================================
   1. CERTIFICATE STATE
========================================= */

export const certificateState = {
    certificates: []
};


/* =========================================
   2. ACCESS CONTROL
========================================= */

function checkAdminAccess() {
    if (!hasRole(USER_ROLES.ADMIN)) {
        showNotification("Admin permission required.", "error");
        return false;
    }

    return true;
}


/* =========================================
   3. GENERATE CERTIFICATE NUMBER
========================================= */

function generateCertificateNumber() {
    return (
        "UCTI-CERT-" +
        new Date().getFullYear() +
        "-" +
        crypto.randomUUID().slice(0, 8).toUpperCase()
    );
}


/* =========================================
   4. VALIDATE CERTIFICATE DATA
========================================= */

export function validateCertificate(data = {}) {
    if (!String(data.studentId || "").trim()) {
        return "Student ID is required.";
    }

    if (!String(data.studentName || "").trim()) {
        return "Student name is required.";
    }

    if (!String(data.course || "").trim()) {
        return "Course name is required.";
    }

    return null;
}


/* =========================================
   5. ISSUE CERTIFICATE
========================================= */

export function issueCertificate(data = {}) {
    if (!checkAdminAccess()) return null;

    const error = validateCertificate(data);

    if (error) {
        showNotification(error, "warning");
        return null;
    }

    const certificate = {
        id: crypto.randomUUID(),
        certificateNumber: generateCertificateNumber(),

        studentId: String(data.studentId).trim(),
        studentName: String(data.studentName).trim(),
        course: String(data.course).trim(),

        grade: String(data.grade || "").trim(),
        issueDate: data.issueDate ||
            new Date().toISOString().slice(0, 10),

        status: "valid",

        createdAt: new Date().toISOString()
    };

    certificateState.certificates.push(certificate);

    showNotification(
        "Certificate issued successfully.",
        "success"
    );

    return certificate;
}


/* =========================================
   6. GET ALL CERTIFICATES
========================================= */

export function getAllCertificates() {
    if (!checkAdminAccess()) return [];

    return [...certificateState.certificates];
}


/* =========================================
   7. GET STUDENT CERTIFICATES
========================================= */

export function getStudentCertificates(studentId) {
    if (!checkAdminAccess()) return [];

    return certificateState.certificates.filter(
        item => item.studentId === String(studentId)
    );
}


/* =========================================
   8. VERIFY CERTIFICATE
========================================= */

export function verifyCertificate(certificateNumber) {
    const number = String(certificateNumber || "")
        .trim()
        .toUpperCase();

    if (!number) {
        return {
            valid: false,
            message: "Please enter a certificate number."
        };
    }

    const certificate = certificateState.certificates.find(
        item =>
            item.certificateNumber.toUpperCase() === number
    );

    if (!certificate) {
        return {
            valid: false,
            message: "Certificate not found."
        };
    }

    if (certificate.status !== "valid") {
        return {
            valid: false,
            message: "This certificate is not valid."
        };
    }

    return {
        valid: true,
        message: "Certificate verified successfully.",
        certificate: {
            certificateNumber: certificate.certificateNumber,
            studentName: certificate.studentName,
            course: certificate.course,
            grade: certificate.grade,
            issueDate: certificate.issueDate,
            status: certificate.status
        }
    };
}


/* =========================================
   9. REVOKE CERTIFICATE
========================================= */

export function revokeCertificate(id, reason = "") {
    if (!checkAdminAccess()) return false;

    const certificate = certificateState.certificates.find(
        item => item.id === id
    );

    if (!certificate) {
        showNotification("Certificate not found.", "error");
        return false;
    }

    if (certificate.status === "revoked") {
        showNotification("Certificate is already revoked.", "warning");
        return false;
    }

    certificate.status = "revoked";
    certificate.revocationReason = String(reason).trim();
    certificate.revokedAt = new Date().toISOString();

    showNotification("Certificate revoked.", "success");

    return true;
}


/* =========================================
   10. RENDER CERTIFICATE
========================================= */

export function renderCertificate(certificate) {
    if (!certificate) return "";

    return `
        <article class="ucti-certificate">
            <div class="ucti-certificate-inner">

                <p class="ucti-certificate-brand">
                    UNIQUE COMPUTER TECHNICAL INSTITUTE
                </p>

                <h1>Certificate of Achievement</h1>

                <p>This is to certify that</p>

                <h2>${escapeHTML(certificate.studentName)}</h2>

                <p>has successfully completed the course</p>

                <h3>${escapeHTML(certificate.course)}</h3>

                ${certificate.grade
                    ? `<p>Grade: ${escapeHTML(certificate.grade)}</p>`
                    : ""}

                <p>
                    Issued on:
                    ${escapeHTML(certificate.issueDate)}
                </p>

                <p>
                    Certificate No:
                    ${escapeHTML(certificate.certificateNumber)}
                </p>

                <p class="ucti-certificate-signature">
                    Authorized Signature
                </p>

            </div>
        </article>
    `;
}


/* =========================================
   11. PRINT CERTIFICATE
========================================= */

export function printCertificate(id) {
    if (!checkAdminAccess()) return false;

    const certificate = certificateState.certificates.find(
        item => item.id === id
    );

    if (!certificate || certificate.status !== "valid") {
        showNotification("Valid certificate not found.", "error");
        return false;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        showNotification(
            "Please allow pop-ups to print certificates.",
            "warning"
        );
        return false;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>UCTI Certificate</title>
            <style>
                body {
                    margin: 0;
                    padding: 30px;
                    font-family: Georgia, serif;
                    color: #152b48;
                }

                .ucti-certificate {
                    max-width: 900px;
                    margin: auto;
                    padding: 18px;
                    border: 8px double #1677ff;
                }

                .ucti-certificate-inner {
                    min-height: 480px;
                    border: 2px solid #1677ff;
                    padding: 35px 20px;
                    text-align: center;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    gap: 15px;
                }

                h1 {
                    color: #1677ff;
                    font-size: 36px;
                }

                h2 {
                    font-size: 32px;
                }

                h3 {
                    font-size: 24px;
                }

                .ucti-certificate-brand {
                    font-weight: bold;
                    letter-spacing: 2px;
                }

                .ucti-certificate-signature {
                    margin-top: 45px;
                    font-weight: bold;
                }

                @media print {
                    body {
                        padding: 0;
                    }

                    .ucti-certificate {
                        max-width: none;
                    }
                }
            </style>
        </head>
        <body>
            ${renderCertificate(certificate)}
            <script>
                window.onload = () => window.print();
            <\/script>
        </body>
        </html>
    `);

    printWindow.document.close();

    return true;
}


/* =========================================
   12. MODULE INITIALIZATION
========================================= */

export function initCertificatesModule() {
    console.log("UCTI Certificates module initialized.");
}
