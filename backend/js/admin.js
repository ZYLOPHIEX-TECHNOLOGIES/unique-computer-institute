
/* =========================================
   UCTI — ADMIN MODULE
   File: js/admin.js
========================================= */


/* =========================================
   1. APPLICATION IMPORTS
========================================= */

import {
    appState,
    APP_CONFIG,
    escapeHTML,
    showNotification,
    renderView,
    formatDate
} from "./app.js";

import {
    USER_ROLES,
    hasRole,
    logout
} from "./auth.js";


/* =========================================
   2. ADMIN NAVIGATION
========================================= */

export const ADMIN_MENU = [

    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "students", label: "Students", icon: "♙" },
    { id: "teachers", label: "Teachers", icon: "♟" },
    { id: "admissions", label: "Admissions", icon: "▤" },
    { id: "fees", label: "Fees & Payments", icon: "₹" },
    { id: "attendance", label: "Attendance", icon: "✓" },
    { id: "exams", label: "Exams & Results", icon: "▧" },
    { id: "notices", label: "Notice Board", icon: "▣" },
    { id: "certificates", label: "Certificates", icon: "♧" },
    { id: "media", label: "Media Management", icon: "▧" },
    { id: "settings", label: "Institute Settings", icon: "⚙" }

];


/* =========================================
   3. ADMIN STATE
========================================= */

export const adminState = {

    activeSection: "dashboard",

    sidebarOpen: false,

    isLoading: false,

    institute: {
        name: APP_CONFIG.name,
        logo: APP_CONFIG.logo
    }

};


/* =========================================
   4. SECTION CONFIGURATION
========================================= */

const SECTION_DETAILS = {

    dashboard: {
        title: "Dashboard",
        description: "Institute overview and management."
    },

    students: {
        title: "Student Management",
        description: "Manage student accounts and records."
    },

    teachers: {
        title: "Teacher Management",
        description: "Manage institute teaching staff."
    },

    admissions: {
        title: "Admissions",
        description: "Review and manage admission enquiries."
    },

    fees: {
        title: "Fees & Payments",
        description: "Manage student fees and payment records."
    },

    attendance: {
        title: "Attendance",
        description: "Manage student attendance records."
    },

    exams: {
        title: "Exams & Results",
        description: "Manage examinations and student results."
    },

    notices: {
        title: "Notice Board",
        description: "Publish and manage institute announcements."
    },

    certificates: {
        title: "Certificates",
        description: "Issue and manage student certificates."
    },

    media: {
        title: "Media Management",
        description: "Manage institute images and media."
    },

    settings: {
        title: "Institute Settings",
        description: "Manage institute configuration."
    }

};


/* =========================================
   5. ADMIN ACCESS CONTROL
========================================= */

export function checkAdminAccess() {

    if (!hasRole(USER_ROLES.ADMIN)) {

        showNotification(
            "Admin access required.",
            "error"
        );

        return false;

    }

    return true;

}


/* =========================================
   6. SHARED HTML HELPERS
========================================= */

function renderPageHeading(section) {

    const details = SECTION_DETAILS[section];

    return `

        <div class="admin-welcome">

            <span>UCTI ADMINISTRATION</span>

            <h2>${escapeHTML(details.title)}</h2>

            <p>${escapeHTML(details.description)}</p>

        </div>

    `;

}


function renderEmptyState(message) {

    return `

        <div class="admin-empty-state">

            <span>▤</span>

            <p>${escapeHTML(message)}</p>

        </div>

    `;

}


function renderPendingState(message) {

    return `

        <div class="admin-section-card">

            <h3>Management interface</h3>

            <p>${escapeHTML(message)}</p>

            <small>
                No sample records or fake transactions are displayed.
            </small>

        </div>

    `;

}


/* =========================================
   7. ADMIN NAVIGATION RENDERER
========================================= */

function renderAdminNavigation() {

    return ADMIN_MENU.map(item => {

        const active =
            adminState.activeSection === item.id;

        return `

            <button
                type="button"
                class="admin-nav-item ${active ? "active" : ""}"
                data-admin-section="${item.id}"
                aria-current="${active ? "page" : "false"}"
            >

                <span class="admin-nav-icon">
                    ${item.icon}
                </span>

                <span>${escapeHTML(item.label)}</span>

            </button>

        `;

    }).join("");

}


/* =========================================
   8. ADMIN LAYOUT
========================================= */

function renderAdminLayout(contentHTML) {

    renderView(`

        <div class="admin-layout">

            <aside class="admin-sidebar ${
                adminState.sidebarOpen ? "open" : ""
            }">

                <div class="admin-brand">

                    <img
                        src="${escapeHTML(adminState.institute.logo)}"
                        alt="Institute Logo"
                    >

                    <div>

                        <h2>UCTI</h2>

                        <p>Administration</p>

                    </div>

                </div>


                <nav
                    class="admin-navigation"
                    aria-label="Admin navigation"
                >

                    ${renderAdminNavigation()}

                </nav>


                <div class="admin-sidebar-footer">

                    <button
                        type="button"
                        class="admin-nav-item"
                        data-admin-logout
                    >

                        <span class="admin-nav-icon">↪</span>

                        <span>Logout</span>

                    </button>

                </div>

            </aside>


            <main class="admin-main">

                <header class="admin-topbar">

                    <button
                        type="button"
                        class="admin-menu-toggle"
                        data-admin-toggle
                        aria-label="Toggle navigation"
                        aria-expanded="${adminState.sidebarOpen}"
                    >
                        ☰
                    </button>


                    <div>

                        <h1>Admin Dashboard</h1>

                        <p>Institute Management Panel</p>

                    </div>


                    <div class="admin-topbar-user">

                        <span>Administrator</span>

                    </div>

                </header>


                <section class="admin-content">

                    ${contentHTML}

                </section>

            </main>

        </div>

    `);

    attachAdminEvents();

}


/* =========================================
   9. DASHBOARD CONTENT
========================================= */

function renderDashboardContent() {

    return `

        ${renderPageHeading("dashboard")}


        <div class="admin-stats-grid">

            <article class="admin-stat-card">

                <span>Total Students</span>

                <strong>—</strong>

                <small>Backend integration pending</small>

            </article>


            <article class="admin-stat-card">

                <span>Total Teachers</span>

                <strong>—</strong>

                <small>Backend integration pending</small>

            </article>


            <article class="admin-stat-card">

                <span>Admission Enquiries</span>

                <strong id="admin-total-enquiries">—</strong>

                <small>Current enquiry records</small>

            </article>


            <article class="admin-stat-card">

                <span>Fee Collection</span>

                <strong>—</strong>

                <small>Backend integration pending</small>

            </article>

        </div>


        <div class="admin-section-card">

            <h3>Quick Access</h3>

            <p>
                Select a section from the navigation
                to manage institute operations.
            </p>

            <div class="admin-quick-actions">

                <button
                    type="button"
                    class="ucti-primary-btn"
                    data-admin-section="admissions"
                >
                    View Admissions
                </button>

                <button
                    type="button"
                    class="ucti-secondary-btn"
                    data-admin-section="notices"
                >
                    Manage Notices
                </button>

            </div>

        </div>

    `;

}


/* =========================================
   10. ADMISSION MANAGEMENT
========================================= */

async function renderAdmissionsContent() {

    const module = await import(
        "./modules/admissions.js"
    );

    const enquiries = module.getEnquiries();

    const summary = module.getEnquirySummary();

    if (!Array.isArray(enquiries) || !summary) {

        throw new Error(
            "Admission records could not be loaded."
        );

    }

    const rows = enquiries.map(enquiry => {

        const statusOptions = [
            "new",
            "contacted",
            "approved",
            "rejected"
        ].map(status => `

            <option
                value="${status}"
                ${enquiry.status === status ? "selected" : ""}
            >
                ${status.toUpperCase()}
            </option>

        `).join("");

        return `

            <tr>

                <td>
                    ${escapeHTML(enquiry.id)}
                </td>

                <td>
                    ${escapeHTML(enquiry.name)}
                </td>

                <td>
                    ${escapeHTML(enquiry.phone)}
                </td>

                <td>
                    ${escapeHTML(enquiry.course)}
                </td>

                <td>
                    ${escapeHTML(enquiry.guardian || "—")}
                </td>

                <td>
                    ${escapeHTML(enquiry.email || "—")}
                </td>

                <td>
                    ${escapeHTML(formatDate(enquiry.createdAt))}
                </td>

                <td>

                    <select
                        class="form-control admin-enquiry-status"
                        data-enquiry-status="${escapeHTML(enquiry.id)}"
                        aria-label="Change enquiry status"
                    >

                        ${statusOptions}

                    </select>

                </td>

                <td>

                    <button
                        type="button"
                        class="admin-delete-btn"
                        data-enquiry-delete="${escapeHTML(enquiry.id)}"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `;

    }).join("");


    return `

        ${renderPageHeading("admissions")}


        <div class="admin-stats-grid">

            <article class="admin-stat-card">
                <span>Total Enquiries</span>
                <strong>${summary.total}</strong>
            </article>

            <article class="admin-stat-card">
                <span>New</span>
                <strong>${summary.new}</strong>
            </article>

            <article class="admin-stat-card">
                <span>Contacted</span>
                <strong>${summary.contacted}</strong>
            </article>

            <article class="admin-stat-card">
                <span>Approved</span>
                <strong>${summary.approved}</strong>
            </article>

            <article class="admin-stat-card">
                <span>Rejected</span>
                <strong>${summary.rejected}</strong>
            </article>

        </div>


        <div class="admin-section-card">

            <div class="admin-card-heading">

                <div>

                    <h3>Admission Enquiries</h3>

                    <p>
                        Enquiries submitted through the public website.
                    </p>

                </div>

                <button
                    type="button"
                    class="ucti-secondary-btn"
                    data-admin-refresh-admissions
                >
                    Refresh
                </button>

            </div>


            <div class="admin-table-wrapper">

                <table class="admin-table">

                    <thead>

                        <tr>

                            <th>Enquiry ID</th>
                            <th>Student</th>
                            <th>Mobile</th>
                            <th>Course</th>
                            <th>Guardian</th>
                            <th>Email</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Action</th>

                        </tr>

                    </thead>


                    <tbody>

                        ${rows || `
                            <tr>
                                <td colspan="9">
                                    No admission enquiries found.
                                </td>
                            </tr>
                        `}

                    </tbody>

                </table>

            </div>

        </div>

    `;

}


/* =========================================
   11. GENERIC MODULE SECTIONS
========================================= */

function renderSectionContent(section) {

    const messages = {

        students:
            "Student account creation, profile management, ID assignment and password administration require the backend account system.",

        teachers:
            "Teacher account creation, staff profiles, ID assignment and password administration require the backend account system.",

        fees:
            "Fee records, payment history, balances and printable receipts will be connected to the fees module and persistent backend.",

        attendance:
            "Attendance marking, daily records and attendance reports will be connected to the attendance module.",

        exams:
            "Exam creation, marks entry, result calculations and printable marksheets will be connected to the exams module.",

        notices:
            "Notice publishing, editing, deletion and attachment management will be connected to the notices module.",

        certificates:
            "Certificate issuance, revocation, student records and public verification will be connected to the certificates module.",

        media:
            "Institute logo, course images, gallery, banners and uploads require persistent media storage.",

        settings:
            "Institute details, branding and application settings will be connected to persistent settings storage."

    };

    return `

        ${renderPageHeading(section)}

        ${renderPendingState(messages[section] || "This section is not available.")}

    `;

}


/* =========================================
   12. SECTION RENDERER
========================================= */

async function renderSection(section) {

    if (section === "dashboard") {

        return renderDashboardContent();

    }

    if (section === "admissions") {

        return await renderAdmissionsContent();

    }

    return renderSectionContent(section);

}


/* =========================================
   13. RENDER ADMIN DASHBOARD
========================================= */

export function renderAdminDashboard() {

    if (!checkAdminAccess()) return;

    adminState.activeSection = "dashboard";

    adminState.sidebarOpen = false;

    appState.currentView = "admin";

    appState.currentPage = "admin";

    renderAdminLayout(
        renderDashboardContent()
    );

    loadDashboardSummary();

}


/* =========================================
   14. DASHBOARD SUMMARY
========================================= */

async function loadDashboardSummary() {

    try {

        const module = await import(
            "./modules/admissions.js"
        );

        const summary = module.getEnquirySummary();

        const element = document.getElementById(
            "admin-total-enquiries"
        );

        if (element && summary) {

            element.textContent = summary.total;

        }

    } catch (error) {

        console.error(
            "Dashboard summary error:",
            error
        );

    }

}


/* =========================================
   15. OPEN ADMIN SECTION
========================================= */

export async function openAdminSection(section) {

    if (!checkAdminAccess()) return;

    const validSection = ADMIN_MENU.some(
        item => item.id === section
    );

    if (!validSection) {

        showNotification(
            "Invalid admin section.",
            "error"
        );

        return;

    }

    adminState.activeSection = section;

    adminState.sidebarOpen = false;

    adminState.isLoading = true;

    appState.currentView = "admin";

    appState.currentPage = "admin";

    renderAdminLayout(`

        <div class="admin-loading">

            <p>Loading ${escapeHTML(
                SECTION_DETAILS[section].title
            )}...</p>

        </div>

    `);

    try {

        const content = await renderSection(section);

        if (
            appState.currentView !== "admin" ||
            adminState.activeSection !== section
        ) {

            return;

        }

        adminState.isLoading = false;

        renderAdminLayout(content);

    } catch (error) {

        console.error(
            `Admin section error (${section}):`,
            error
        );

        adminState.isLoading = false;

        renderAdminLayout(`

            ${renderPageHeading(section)}

            <div class="admin-section-card">

                <h3>Unable to load section</h3>

                <p>
                    Something went wrong while loading this section.
                    Please try again.
                </p>

                <button
                    type="button"
                    class="ucti-primary-btn"
                    data-admin-retry="${section}"
                >
                    Retry
                </button>

            </div>

        `);

    }

}


/* =========================================
   16. ADMISSION STATUS UPDATE
========================================= */

async function handleAdmissionStatusChange(
    enquiryId,
    status
) {

    if (!checkAdminAccess()) return;

    try {

        const module = await import(
            "./modules/admissions.js"
        );

        const updated = module.updateEnquiryStatus(
            enquiryId,
            status
        );

        if (!updated) {

            showNotification(
                "Unable to update enquiry status.",
                "error"
            );

            return;

        }

        showNotification(
            "Admission status updated.",
            "success"
        );

        await openAdminSection("admissions");

    } catch (error) {

        console.error(
            "Admission status update error:",
            error
        );

        showNotification(
            "Status update failed.",
            "error"
        );

    }

}


/* =========================================
   17. ADMISSION DELETE
========================================= */

async function handleAdmissionDelete(enquiryId) {

    if (!checkAdminAccess()) return;

    const confirmed = window.confirm(
        "Are you sure you want to delete this enquiry?"
    );

    if (!confirmed) return;

    try {

        const module = await import(
            "./modules/admissions.js"
        );

        const deleted = module.deleteEnquiry(enquiryId);

        if (!deleted) {

            showNotification(
                "Unable to delete enquiry.",
                "error"
            );

            return;

        }

        showNotification(
            "Admission enquiry deleted.",
            "success"
        );

        await openAdminSection("admissions");

    } catch (error) {

        console.error(
            "Admission delete error:",
            error
        );

        showNotification(
            "Unable to delete enquiry.",
            "error"
        );

    }

}


/* =========================================
   18. ADMIN EVENT HANDLERS
========================================= */

function attachAdminEvents() {

    const layout = document.querySelector(
        ".admin-layout"
    );

    if (!layout) return;


    layout.addEventListener("click", event => {

        const sectionButton = event.target.closest(
            "[data-admin-section]"
        );

        if (sectionButton) {

            openAdminSection(
                sectionButton.dataset.adminSection
            );

            return;

        }


        const toggleButton = event.target.closest(
            "[data-admin-toggle]"
        );

        if (toggleButton) {

            adminState.sidebarOpen =
                !adminState.sidebarOpen;

            document.querySelector(
                ".admin-sidebar"
            )?.classList.toggle(
                "open",
                adminState.sidebarOpen
            );

            toggleButton.setAttribute(
                "aria-expanded",
                String(adminState.sidebarOpen)
            );

            return;

        }


        const logoutButton = event.target.closest(
            "[data-admin-logout]"
        );

        if (logoutButton) {

            logout();

            return;

        }


        const refreshButton = event.target.closest(
            "[data-admin-refresh-admissions]"
        );

        if (refreshButton) {

            openAdminSection("admissions");

            return;

        }


        const deleteButton = event.target.closest(
            "[data-enquiry-delete]"
        );

        if (deleteButton) {

            handleAdmissionDelete(
                deleteButton.dataset.enquiryDelete
            );

            return;

        }


        const retryButton = event.target.closest(
            "[data-admin-retry]"
        );

        if (retryButton) {

            openAdminSection(
                retryButton.dataset.adminRetry
            );

        }

    });


    layout.addEventListener("change", event => {

        const statusSelect = event.target.closest(
            "[data-enquiry-status]"
        );

        if (!statusSelect) return;

        handleAdmissionStatusChange(
            statusSelect.dataset.enquiryStatus,
            statusSelect.value
        );

    });

}


/* =========================================
   19. ADMIN MODULE INITIALIZATION
========================================= */

export function initAdminModule() {

    if (!checkAdminAccess()) return false;

    console.log(
        "UCTI Admin module initialized."
    );

    return true;

}
