
/* =========================================
   UCTI — TEACHER MODULE
   File: js/teacher.js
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
    formatDate
} from "./app.js";

import {
    USER_ROLES,
    hasRole,
    logout
} from "./auth.js";


/* =========================================
   2. TEACHER NAVIGATION
========================================= */

export const TEACHER_MENU = [

    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "students", label: "My Students", icon: "♙" },
    { id: "attendance", label: "Attendance", icon: "✓" },
    { id: "exams", label: "Exams & Marks", icon: "▧" },
    { id: "performance", label: "Performance", icon: "▤" },
    { id: "notices", label: "Notice Board", icon: "▣" },
    { id: "profile", label: "My Profile", icon: "♟" }

];


/* =========================================
   3. TEACHER STATE
========================================= */

export const teacherState = {

    activeSection: "dashboard",

    sidebarOpen: false,

    isLoading: false,

    profile: {
        name: "Teacher",
        photo: null,
        teacherId: "",
        email: "",
        phone: ""
    }

};


/* =========================================
   4. SECTION CONFIGURATION
========================================= */

const SECTION_DETAILS = {

    students: {
        title: "My Students",
        description: "View your assigned students."
    },

    attendance: {
        title: "Attendance Management",
        description: "Manage attendance for assigned students."
    },

    exams: {
        title: "Exams & Marks",
        description: "Manage examination marks for assigned classes."
    },

    performance: {
        title: "Student Performance",
        description: "Review academic performance and progress."
    },

    notices: {
        title: "Notice Board",
        description: "View institute announcements."
    },

    profile: {
        title: "My Profile",
        description: "View your teacher profile information."
    }

};


/* =========================================
   5. TEACHER ACCESS CONTROL
========================================= */

export function checkTeacherAccess() {

    if (!hasRole(USER_ROLES.TEACHER)) {

        showNotification(
            "Teacher access required.",
            "error"
        );

        return false;

    }

    return true;

}


/* =========================================
   6. TEACHER PROFILE
========================================= */

function getTeacherProfile() {

    const user = appState.currentUser || {};

    return {

        name:
            user.name ||
            user.fullName ||
            teacherState.profile.name,

        photo:
            user.photo ||
            user.profilePhoto ||
            teacherState.profile.photo,

        teacherId:
            user.teacherId ||
            user.userId ||
            teacherState.profile.teacherId,

        email:
            user.email ||
            teacherState.profile.email,

        phone:
            user.phone ||
            teacherState.profile.phone

    };

}


/* =========================================
   7. SHARED HTML HELPERS
========================================= */

function renderPageHeading(section) {

    const details = SECTION_DETAILS[section];

    return `

        <div class="teacher-welcome">

            <span>TEACHER PORTAL</span>

            <h2>${escapeHTML(details.title)}</h2>

            <p>${escapeHTML(details.description)}</p>

        </div>

    `;

}


function renderEmptyState(message) {

    return `

        <div class="teacher-section-card teacher-empty-state">

            <span>▤</span>

            <p>${escapeHTML(message)}</p>

        </div>

    `;

}


function renderProfileField(label, value) {

    return `

        <div class="teacher-profile-field">

            <span>${escapeHTML(label)}</span>

            <strong>
                ${escapeHTML(value || "Not available")}
            </strong>

        </div>

    `;

}


/* =========================================
   8. TEACHER NAVIGATION RENDERER
========================================= */

function renderTeacherNavigation() {

    return TEACHER_MENU.map(item => {

        const active =
            teacherState.activeSection === item.id;

        return `

            <button
                type="button"
                class="teacher-nav-item ${active ? "active" : ""}"
                data-teacher-section="${item.id}"
                aria-current="${active ? "page" : "false"}"
            >

                <span class="teacher-nav-icon">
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
   9. TEACHER LAYOUT
========================================= */

function renderTeacherLayout(contentHTML) {

    renderView(`

        <div class="teacher-layout">

            <aside class="teacher-sidebar ${
                teacherState.sidebarOpen ? "open" : ""
            }">

                <div class="teacher-brand">

                    <img
                        src="${escapeHTML(APP_CONFIG.logo)}"
                        alt="UCTI Logo"
                    >

                    <div>

                        <h2>UCTI</h2>

                        <p>Teacher Portal</p>

                    </div>

                </div>


                <nav
                    class="teacher-navigation"
                    aria-label="Teacher navigation"
                >

                    ${renderTeacherNavigation()}

                </nav>


                <div class="teacher-sidebar-footer">

                    <button
                        type="button"
                        class="teacher-nav-item"
                        data-teacher-logout
                    >

                        <span class="teacher-nav-icon">↪</span>

                        <span>Logout</span>

                    </button>

                </div>

            </aside>


            <main class="teacher-main">

                <header class="teacher-topbar">

                    <button
                        type="button"
                        data-teacher-toggle
                        class="teacher-menu-toggle"
                        aria-label="Toggle navigation"
                        aria-expanded="${teacherState.sidebarOpen}"
                    >
                        ☰
                    </button>


                    <div>

                        <h1>Teacher Dashboard</h1>

                        <p>Teaching Management Portal</p>

                    </div>


                    <div class="teacher-topbar-profile">

                        <span>
                            ${escapeHTML(getTeacherProfile().name)}
                        </span>

                    </div>

                </header>


                <section class="teacher-content">

                    ${contentHTML}

                </section>

            </main>

        </div>

    `);

    attachTeacherEvents();

}


/* =========================================
   10. DASHBOARD CONTENT
========================================= */

function renderTeacherDashboardContent() {

    const profile = getTeacherProfile();

    return `

        <div class="teacher-welcome">

            <span>TEACHER PORTAL</span>

            <h2>
                Welcome, ${escapeHTML(profile.name)}
            </h2>

            <p>
                Manage your academic activities here.
            </p>

        </div>


        <div class="teacher-stats-grid">

            <article class="teacher-stat-card">

                <span>Assigned Students</span>

                <strong>—</strong>

                <small>Student records pending</small>

            </article>


            <article class="teacher-stat-card">

                <span>Today's Attendance</span>

                <strong>—</strong>

                <small>Attendance records pending</small>

            </article>


            <article class="teacher-stat-card">

                <span>Examinations</span>

                <strong>—</strong>

                <small>Exam records pending</small>

            </article>

        </div>


        <div class="teacher-section-card">

            <h3>Academic Activities</h3>

            <p>
                Select a section from the navigation
                to access your assigned academic activities.
            </p>


            <div class="teacher-quick-actions">

                <button
                    type="button"
                    class="ucti-secondary-btn"
                    data-teacher-section="students"
                >
                    My Students
                </button>

                <button
                    type="button"
                    class="ucti-secondary-btn"
                    data-teacher-section="attendance"
                >
                    Attendance
                </button>

                <button
                    type="button"
                    class="ucti-secondary-btn"
                    data-teacher-section="exams"
                >
                    Exams & Marks
                </button>

            </div>

        </div>

    `;

}


/* =========================================
   11. MY STUDENTS SECTION
========================================= */

function renderStudentsSection() {

    return `

        ${renderPageHeading("students")}


        <div class="teacher-section-card">

            <h3>Assigned Students</h3>

            ${renderEmptyState(
                "Assigned student records will appear here after teacher-specific student access is implemented."
            )}

        </div>

    `;

}


/* =========================================
   12. ATTENDANCE SECTION
========================================= */

function renderAttendanceSection() {

    return `

        ${renderPageHeading("attendance")}


        <div class="teacher-stats-grid">

            <article class="teacher-stat-card">

                <span>Present</span>

                <strong>—</strong>

            </article>


            <article class="teacher-stat-card">

                <span>Absent</span>

                <strong>—</strong>

            </article>


            <article class="teacher-stat-card">

                <span>Total Students</span>

                <strong>—</strong>

            </article>

        </div>


        <div class="teacher-section-card">

            <h3>Attendance Records</h3>

            ${renderEmptyState(
                "Attendance marking requires assigned student records and verified teacher permissions."
            )}

        </div>

    `;

}


/* =========================================
   13. EXAMS & MARKS SECTION
========================================= */

function renderExamsSection() {

    return `

        ${renderPageHeading("exams")}


        <div class="teacher-section-card">

            <h3>Examinations</h3>

            ${renderEmptyState(
                "Exam and marks management requires teacher-specific exam permissions and assigned student records."
            )}

        </div>

    `;

}


/* =========================================
   14. PERFORMANCE SECTION
========================================= */

function renderPerformanceSection() {

    return `

        ${renderPageHeading("performance")}


        <div class="teacher-section-card">

            <h3>Student Performance</h3>

            ${renderEmptyState(
                "Student performance reports will appear here after authorized marks and attendance access is implemented."
            )}

        </div>

    `;

}


/* =========================================
   15. NOTICE BOARD SECTION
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

            <article class="teacher-section-card">

                <span class="teacher-notice-category">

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

        <div class="teacher-notice-list">

            ${cards}

        </div>

    `;

}


/* =========================================
   16. PROFILE SECTION
========================================= */

function renderProfileSection() {

    const profile = getTeacherProfile();

    return `

        ${renderPageHeading("profile")}


        <div class="teacher-section-card">

            <div class="teacher-profile-header">

                ${
                    profile.photo
                        ? `
                            <img
                                src="${escapeHTML(profile.photo)}"
                                alt="Teacher profile photo"
                                class="teacher-profile-photo"
                            >
                        `
                        : `
                            <div class="teacher-profile-placeholder">
                                ♟
                            </div>
                        `
                }


                <div>

                    <h3>
                        ${escapeHTML(profile.name)}
                    </h3>

                    <p>
                        Teacher ID:
                        ${escapeHTML(
                            profile.teacherId || "Not available"
                        )}
                    </p>

                </div>

            </div>


            <div class="teacher-profile-grid">

                ${renderProfileField(
                    "Teacher Name",
                    profile.name
                )}

                ${renderProfileField(
                    "Teacher ID",
                    profile.teacherId
                )}

                ${renderProfileField(
                    "Email Address",
                    profile.email
                )}

                ${renderProfileField(
                    "Mobile Number",
                    profile.phone
                )}

            </div>


            <p class="teacher-information-note">
                Profile information is managed by institute
                administration.
            </p>

        </div>

    `;

}


/* =========================================
   17. SECTION ROUTER
========================================= */

async function renderTeacherSectionContent(section) {

    switch (section) {

        case "students":

            return renderStudentsSection();


        case "attendance":

            return renderAttendanceSection();


        case "exams":

            return renderExamsSection();


        case "performance":

            return renderPerformanceSection();


        case "notices":

            return await renderNoticesSection();


        case "profile":

            return renderProfileSection();


        default:

            return "";

    }

}


/* =========================================
   18. RENDER TEACHER DASHBOARD
========================================= */

export function renderTeacherDashboard() {

    if (!checkTeacherAccess()) return;

    teacherState.activeSection = "dashboard";

    teacherState.sidebarOpen = false;

    appState.currentView = "teacher";

    appState.currentPage = "teacher";

    renderTeacherLayout(
        renderTeacherDashboardContent()
    );

}


/* =========================================
   19. OPEN TEACHER SECTION
========================================= */

export async function openTeacherSection(section) {

    if (!checkTeacherAccess()) return;

    const validSection = TEACHER_MENU.some(
        item => item.id === section
    );

    if (!validSection) {

        showNotification(
            "Invalid teacher section.",
            "error"
        );

        return;

    }

    teacherState.activeSection = section;

    teacherState.sidebarOpen = false;

    appState.currentView = "teacher";

    appState.currentPage = "teacher";


    if (section === "dashboard") {

        renderTeacherDashboard();

        return;

    }


    renderTeacherLayout(`

        <div class="teacher-loading">

            <p>Loading section...</p>

        </div>

    `);


    try {

        const content =
            await renderTeacherSectionContent(section);

        if (
            appState.currentView !== "teacher" ||
            teacherState.activeSection !== section
        ) {

            return;

        }

        renderTeacherLayout(content);

    } catch (error) {

        console.error(
            `Teacher section error (${section}):`,
            error
        );

        if (
            appState.currentView !== "teacher" ||
            teacherState.activeSection !== section
        ) {

            return;

        }

        renderTeacherLayout(`

            ${renderPageHeading(section)}

            <div class="teacher-section-card">

                <h3>Unable to load section</h3>

                <p>
                    Something went wrong while loading this section.
                    Please try again.
                </p>

                <button
                    type="button"
                    class="ucti-primary-btn"
                    data-teacher-retry="${section}"
                >
                    Retry
                </button>

            </div>

        `);

    }

}


/* =========================================
   20. TEACHER EVENT HANDLERS
========================================= */

function attachTeacherEvents() {

    const layout = document.querySelector(
        ".teacher-layout"
    );

    if (!layout) return;


    layout.addEventListener("click", event => {

        const sectionButton = event.target.closest(
            "[data-teacher-section]"
        );

        if (sectionButton) {

            openTeacherSection(
                sectionButton.dataset.teacherSection
            );

            return;

        }


        const toggleButton = event.target.closest(
            "[data-teacher-toggle]"
        );

        if (toggleButton) {

            teacherState.sidebarOpen =
                !teacherState.sidebarOpen;

            document.querySelector(
                ".teacher-sidebar"
            )?.classList.toggle(
                "open",
                teacherState.sidebarOpen
            );

            toggleButton.setAttribute(
                "aria-expanded",
                String(teacherState.sidebarOpen)
            );

            return;

        }


        const logoutButton = event.target.closest(
            "[data-teacher-logout]"
        );

        if (logoutButton) {

            logout();

            return;

        }


        const retryButton = event.target.closest(
            "[data-teacher-retry]"
        );

        if (retryButton) {

            openTeacherSection(
                retryButton.dataset.teacherRetry
            );

        }

    });

}


/* =========================================
   21. TEACHER MODULE INITIALIZATION
========================================= */

export function initTeacherModule() {

    if (!checkTeacherAccess()) return false;

    console.log(
        "UCTI Teacher module initialized."
    );

    return true;

}
