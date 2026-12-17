
/* =========================================
   UCTI — STUDENT MODULE
   File: js/student.js
========================================= */


/* =========================================
   1. APPLICATION IMPORTS
========================================= */

import {
    appState,
    APP_CONFIG,
    showNotification,
    renderView,
    escapeHTML,
    formatDate,
    formatCurrency
} from "./app.js";

import {
    USER_ROLES,
    hasRole,
    logout
} from "./auth.js";


/* =========================================
   2. STUDENT NAVIGATION
========================================= */

export const STUDENT_MENU = [

    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "profile", label: "My Profile", icon: "♙" },
    { id: "course", label: "My Course", icon: "▤" },
    { id: "fees", label: "Fees & Payments", icon: "₹" },
    { id: "attendance", label: "Attendance", icon: "✓" },
    { id: "results", label: "Exam Results", icon: "▧" },
    { id: "notices", label: "Notice Board", icon: "▣" },
    { id: "certificates", label: "Certificates", icon: "♧" }

];


/* =========================================
   3. STUDENT STATE
========================================= */

export const studentState = {

    activeSection: "dashboard",

    sidebarOpen: false,

    isLoading: false,

    profile: {
        name: "Student",
        photo: null,
        studentId: "",
        course: "",
        email: "",
        phone: "",
        guardian: ""
    }

};


/* =========================================
   4. SECTION CONFIGURATION
========================================= */

const SECTION_DETAILS = {

    profile: {
        title: "My Profile",
        description: "View your student account information."
    },

    course: {
        title: "My Course",
        description: "View your enrolled course information."
    },

    fees: {
        title: "Fees & Payments",
        description: "View your fee summary and payment history."
    },

    attendance: {
        title: "My Attendance",
        description: "View your attendance records."
    },

    results: {
        title: "Exam Results",
        description: "View your examination results and marksheets."
    },

    notices: {
        title: "Notice Board",
        description: "Read institute announcements."
    },

    certificates: {
        title: "My Certificates",
        description: "View your issued certificates."
    }

};


/* =========================================
   5. STUDENT ACCESS CONTROL
========================================= */

export function checkStudentAccess() {

    if (!hasRole(USER_ROLES.STUDENT)) {

        showNotification(
            "Student access required.",
            "error"
        );

        return false;

    }

    return true;

}


/* =========================================
   6. PROFILE DATA
========================================= */

function getStudentProfile() {

    const user = appState.currentUser || {};

    return {

        name:
            user.name ||
            user.fullName ||
            studentState.profile.name,

        photo:
            user.photo ||
            user.profilePhoto ||
            studentState.profile.photo,

        studentId:
            user.studentId ||
            user.userId ||
            studentState.profile.studentId,

        course:
            user.course ||
            studentState.profile.course,

        email:
            user.email ||
            studentState.profile.email,

        phone:
            user.phone ||
            studentState.profile.phone,

        guardian:
            user.guardian ||
            studentState.profile.guardian

    };

}


/* =========================================
   7. NAVIGATION RENDERER
========================================= */

function renderStudentNavigation() {

    return STUDENT_MENU.map(item => {

        const active =
            studentState.activeSection === item.id;

        return `

            <button
                type="button"
                class="student-nav-item ${active ? "active" : ""}"
                data-student-section="${item.id}"
                aria-current="${active ? "page" : "false"}"
            >

                <span class="student-nav-icon">
                    ${item.icon}
                </span>

                <span>
                    ${escapeHTML(item.label)}
                </span>

            </button>

        `;

    }).join("");

}


/* =========================================
   8. SHARED HELPERS
========================================= */

function renderPageHeading(section) {

    const details = SECTION_DETAILS[section];

    return `

        <div class="student-welcome">

            <span>STUDENT PORTAL</span>

            <h2>${escapeHTML(details.title)}</h2>

            <p>${escapeHTML(details.description)}</p>

        </div>

    `;

}


function renderEmptyState(message) {

    return `

        <div class="student-section-card student-empty-state">

            <span>▤</span>

            <p>${escapeHTML(message)}</p>

        </div>

    `;

}


function renderProfileField(label, value) {

    return `

        <div class="student-profile-field">

            <span>${escapeHTML(label)}</span>

            <strong>${escapeHTML(value || "Not available")}</strong>

        </div>

    `;

}


/* =========================================
   9. STUDENT LAYOUT
========================================= */

function renderStudentLayout(contentHTML) {

    renderView(`

        <div class="student-layout">

            <aside class="student-sidebar ${
                studentState.sidebarOpen ? "open" : ""
            }">

                <div class="student-brand">

                    <img
                        src="${escapeHTML(APP_CONFIG.logo)}"
                        alt="UCTI Logo"
                    >

                    <div>

                        <h2>UCTI</h2>

                        <p>Student Portal</p>

                    </div>

                </div>


                <nav
                    class="student-navigation"
                    aria-label="Student navigation"
                >

                    ${renderStudentNavigation()}

                </nav>


                <div class="student-sidebar-footer">

                    <button
                        type="button"
                        class="student-nav-item"
                        data-student-logout
                    >

                        <span class="student-nav-icon">↪</span>

                        <span>Logout</span>

                    </button>

                </div>

            </aside>


            <main class="student-main">

                <header class="student-topbar">

                    <button
                        type="button"
                        data-student-toggle
                        class="student-menu-toggle"
                        aria-label="Toggle navigation"
                        aria-expanded="${studentState.sidebarOpen}"
                    >
                        ☰
                    </button>


                    <div>

                        <h1>Student Dashboard</h1>

                        <p>My Academic Portal</p>

                    </div>


                    <div class="student-topbar-profile">

                        <span>
                            ${escapeHTML(getStudentProfile().name)}
                        </span>

                    </div>

                </header>


                <section class="student-content">

                    ${contentHTML}

                </section>

            </main>

        </div>

    `);

    attachStudentEvents();

}


/* =========================================
   10. DASHBOARD CONTENT
========================================= */

function renderStudentDashboardContent() {

    const profile = getStudentProfile();

    return `

        <div class="student-welcome">

            <span>STUDENT PORTAL</span>

            <h2>
                Welcome, ${escapeHTML(profile.name)}
            </h2>

            <p>
                Your academic information in one place.
            </p>

        </div>


        <div class="student-stats-grid">

            <article class="student-stat-card">

                <span>My Course</span>

                <strong>
                    ${escapeHTML(profile.course || "—")}
                </strong>

                <small>Enrolled course information</small>

            </article>


            <article class="student-stat-card">

                <span>Attendance</span>

                <strong>—</strong>

                <small>Student attendance records pending</small>

            </article>


            <article class="student-stat-card">

                <span>Fee Status</span>

                <strong>—</strong>

                <small>Student fee records pending</small>

            </article>

        </div>


        <div class="student-section-card">

            <h3>My Academic Activities</h3>

            <p>
                Select a section from the navigation
                to view your academic information.
            </p>

            <div class="student-quick-actions">

                <button
                    type="button"
                    class="ucti-secondary-btn"
                    data-student-section="profile"
                >
                    My Profile
                </button>

                <button
                    type="button"
                    class="ucti-secondary-btn"
                    data-student-section="fees"
                >
                    My Fees
                </button>

                <button
                    type="button"
                    class="ucti-secondary-btn"
                    data-student-section="results"
                >
                    My Results
                </button>

            </div>

        </div>

    `;

}


/* =========================================
   11. PROFILE SECTION
========================================= */

function renderProfileSection() {

    const profile = getStudentProfile();

    return `

        ${renderPageHeading("profile")}


        <div class="student-section-card">

            <div class="student-profile-header">

                ${
                    profile.photo
                        ? `
                            <img
                                src="${escapeHTML(profile.photo)}"
                                alt="Student profile photo"
                                class="student-profile-photo"
                            >
                        `
                        : `
                            <div class="student-profile-placeholder">
                                ♙
                            </div>
                        `
                }


                <div>

                    <h3>${escapeHTML(profile.name)}</h3>

                    <p>
                        Student ID:
                        ${escapeHTML(profile.studentId || "Not available")}
                    </p>

                </div>

            </div>


            <div class="student-profile-grid">

                ${renderProfileField(
                    "Student Name",
                    profile.name
                )}

                ${renderProfileField(
                    "Student ID",
                    profile.studentId
                )}

                ${renderProfileField(
                    "Course",
                    profile.course
                )}

                ${renderProfileField(
                    "Email",
                    profile.email
                )}

                ${renderProfileField(
                    "Mobile Number",
                    profile.phone
                )}

                ${renderProfileField(
                    "Guardian",
                    profile.guardian
                )}

            </div>


            <p class="student-information-note">
                Profile information is controlled by the institute
                administration.
            </p>

        </div>

    `;

}


/* =========================================
   12. COURSE SECTION
========================================= */

function renderCourseSection() {

    const profile = getStudentProfile();

    return `

        ${renderPageHeading("course")}


        <div class="student-section-card">

            <h3>My Enrolled Course</h3>

            ${
                profile.course
                    ? `
                        <div class="student-course-information">

                            <span>📘</span>

                            <div>

                                <strong>
                                    ${escapeHTML(profile.course)}
                                </strong>

                                <p>
                                    Your assigned institute course.
                                </p>

                            </div>

                        </div>
                    `
                    : renderEmptyState(
                        "Your course information is not available yet."
                    )
            }

        </div>

    `;

}


/* =========================================
   13. FEES SECTION
========================================= */

function renderFeesSection() {

    return `

        ${renderPageHeading("fees")}


        <div class="student-stats-grid">

            <article class="student-stat-card">

                <span>Total Course Fee</span>

                <strong>—</strong>

                <small>Not available</small>

            </article>


            <article class="student-stat-card">

                <span>Amount Paid</span>

                <strong>—</strong>

                <small>Not available</small>

            </article>


            <article class="student-stat-card">

                <span>Remaining Balance</span>

                <strong>—</strong>

                <small>Not available</small>

            </article>

        </div>


        <div class="student-section-card">

            <h3>Payment History</h3>

            ${renderEmptyState(
                "Your payment history will appear here after student-specific fee access is connected."
            )}

        </div>

    `;

}


/* =========================================
   14. ATTENDANCE SECTION
========================================= */

function renderAttendanceSection() {

    return `

        ${renderPageHeading("attendance")}


        <div class="student-stats-grid">

            <article class="student-stat-card">

                <span>Present</span>

                <strong>—</strong>

            </article>


            <article class="student-stat-card">

                <span>Absent</span>

                <strong>—</strong>

            </article>


            <article class="student-stat-card">

                <span>Attendance Percentage</span>

                <strong>—</strong>

            </article>

        </div>


        <div class="student-section-card">

            <h3>Attendance Records</h3>

            ${renderEmptyState(
                "Your attendance records will appear here after student-specific access is implemented."
            )}

        </div>

    `;

}


/* =========================================
   15. RESULTS SECTION
========================================= */

function renderResultsSection() {

    return `

        ${renderPageHeading("results")}


        <div class="student-section-card">

            <h3>My Examination Results</h3>

            ${renderEmptyState(
                "Your examination results and marksheets will appear here when your student records are connected."
            )}

        </div>

    `;

}


/* =========================================
   16. NOTICE BOARD SECTION
========================================= */

async function renderNoticesSection() {

    const module = await import(
        "./modules/notices.js"
    );

    const notices = module.getPublishedNotices();

    if (!Array.isArray(notices) || notices.length === 0) {

        return `

            ${renderPageHeading("notices")}

            ${renderEmptyState(
                "There are currently no published notices."
            )}

        `;

    }

    const cards = notices.map(notice => {

        return `

            <article class="student-section-card">

                <span class="student-notice-category">

                    ${escapeHTML(
                        notice.category || "GENERAL"
                    )}

                </span>


                <h3>
                    ${escapeHTML(notice.title || "Notice")}
                </h3>


                <p>
                    ${escapeHTML(notice.description || "")}
                </p>


                <small>
                    ${escapeHTML(
                        formatDate(
                            notice.createdAt ||
                            notice.publishedAt
                        )
                    )}
                </small>

            </article>

        `;

    }).join("");


    return `

        ${renderPageHeading("notices")}

        <div class="student-notice-list">

            ${cards}

        </div>

    `;

}


/* =========================================
   17. CERTIFICATES SECTION
========================================= */

function renderCertificatesSection() {

    return `

        ${renderPageHeading("certificates")}


        <div class="student-section-card">

            <h3>My Issued Certificates</h3>

            ${renderEmptyState(
                "Your certificates will appear here after secure student-specific certificate access is implemented."
            )}

        </div>

    `;

}


/* =========================================
   18. SECTION ROUTER
========================================= */

async function renderStudentSectionContent(section) {

    switch (section) {

        case "profile":

            return renderProfileSection();


        case "course":

            return renderCourseSection();


        case "fees":

            return renderFeesSection();


        case "attendance":

            return renderAttendanceSection();


        case "results":

            return renderResultsSection();


        case "notices":

            return await renderNoticesSection();


        case "certificates":

            return renderCertificatesSection();


        default:

            return "";

    }

}


/* =========================================
   19. RENDER STUDENT DASHBOARD
========================================= */

export function renderStudentDashboard() {

    if (!checkStudentAccess()) return;

    studentState.activeSection = "dashboard";

    studentState.sidebarOpen = false;

    appState.currentView = "student";

    appState.currentPage = "student";

    renderStudentLayout(
        renderStudentDashboardContent()
    );

}


/* =========================================
   20. OPEN STUDENT SECTION
========================================= */

export async function openStudentSection(section) {

    if (!checkStudentAccess()) return;

    const validSection = STUDENT_MENU.some(
        item => item.id === section
    );

    if (!validSection) {

        showNotification(
            "Invalid student section.",
            "error"
        );

        return;

    }

    studentState.activeSection = section;

    studentState.sidebarOpen = false;

    appState.currentView = "student";

    appState.currentPage = "student";

    if (section === "dashboard") {

        renderStudentDashboard();

        return;

    }

    renderStudentLayout(`

        <div class="student-loading">

            <p>Loading section...</p>

        </div>

    `);

    try {

        const content =
            await renderStudentSectionContent(section);

        if (
            appState.currentView !== "student" ||
            studentState.activeSection !== section
        ) {

            return;

        }

        renderStudentLayout(content);

    } catch (error) {

        console.error(
            `Student section error (${section}):`,
            error
        );

        if (
            appState.currentView !== "student" ||
            studentState.activeSection !== section
        ) {

            return;

        }

        renderStudentLayout(`

            ${renderPageHeading(section)}

            <div class="student-section-card">

                <h3>Unable to load information</h3>

                <p>
                    Please try again later.
                </p>

                <button
                    type="button"
                    class="ucti-primary-btn"
                    data-student-retry="${section}"
                >
                    Retry
                </button>

            </div>

        `);

    }

}


/* =========================================
   21. STUDENT EVENT HANDLERS
========================================= */

function attachStudentEvents() {

    const layout = document.querySelector(
        ".student-layout"
    );

    if (!layout) return;


    layout.addEventListener("click", event => {

        const sectionButton = event.target.closest(
            "[data-student-section]"
        );

        if (sectionButton) {

            openStudentSection(
                sectionButton.dataset.studentSection
            );

            return;

        }


        const toggleButton = event.target.closest(
            "[data-student-toggle]"
        );

        if (toggleButton) {

            studentState.sidebarOpen =
                !studentState.sidebarOpen;

            document.querySelector(
                ".student-sidebar"
            )?.classList.toggle(
                "open",
                studentState.sidebarOpen
            );

            toggleButton.setAttribute(
                "aria-expanded",
                String(studentState.sidebarOpen)
            );

            return;

        }


        const logoutButton = event.target.closest(
            "[data-student-logout]"
        );

        if (logoutButton) {

            logout();

            return;

        }


        const retryButton = event.target.closest(
            "[data-student-retry]"
        );

        if (retryButton) {

            openStudentSection(
                retryButton.dataset.studentRetry
            );

        }

    });

}


/* =========================================
   22. STUDENT MODULE INITIALIZATION
========================================= */

export function initStudentModule() {

    if (!checkStudentAccess()) return false;

    console.log(
        "UCTI Student module initialized."
    );

    return true;

}
