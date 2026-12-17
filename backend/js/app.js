/* =========================================
   UCTI — MAIN APPLICATION
   File: js/app.js
========================================= */
import { login } from "./auth.js";

/* =========================================
   1. APPLICATION CONFIGURATION
========================================= */

export const APP_CONFIG = {
    name: "Unique Computer Technical Institute",
    shortName: "UCTI",
    location: "Mahuli Bazar, Khalilabad, Sant Kabir Nagar, Uttar Pradesh",
    logo: "assets/images/logo.png"
};


/* =========================================
   2. APPLICATION STATE
========================================= */

export const appState = {

    currentView: "home",
    currentPage: "home",

    currentRole: null,
    currentUser: null,

    isAuthenticated: false

};


/* =========================================
   3. DOM REFERENCES
========================================= */

export const DOM = {
    app: document.getElementById("app")
};


/* =========================================
   4. HELPER FUNCTIONS
========================================= */

export function escapeHTML(value = "") {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


export function formatDate(date) {

    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "—";
    }

    return parsedDate.toLocaleDateString("en-IN");

}


export function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);

}


/* =========================================
   5. NOTIFICATION SYSTEM
========================================= */

export function showNotification(message, type = "info") {

    const notification = document.createElement("div");

    notification.className = `ucti-notification ${type}`;
    notification.textContent = String(message);

    document.body.appendChild(notification);

    requestAnimationFrame(() => {
        notification.classList.add("show");
    });

    setTimeout(() => {

        notification.classList.remove("show");

        setTimeout(() => {
            notification.remove();
        }, 300);

    }, 3000);

}


/* =========================================
   6. VIEW RENDERER
========================================= */

export function renderView(html) {

    if (!DOM.app) {
        console.error("UCTI app container not found.");
        return;
    }

    DOM.app.innerHTML = html;

}


/* =========================================
   7. VIEW STATE MANAGER
========================================= */

function setCurrentView(view) {

    appState.currentView = view;
    appState.currentPage = view;

}


/* =========================================
   8. AUTHENTICATED DASHBOARD ROUTER
========================================= */

export async function openRoleDashboard() {

    if (
        !appState.isAuthenticated ||
        !appState.currentUser ||
        !appState.currentRole
    ) {

        showNotification(
            "Please login with valid institute credentials.",
            "warning"
        );

        renderLoginPage();

        return false;

    }

    try {

        switch (appState.currentRole) {

            case "admin": {

                const module = await import("./admin.js");

                module.renderAdminDashboard();

                return true;

            }

            case "teacher": {

                const module = await import("./teacher.js");

                module.renderTeacherDashboard();

                return true;

            }

            case "student": {

                const module = await import("./student.js");

                module.renderStudentDashboard();

                return true;

            }

            default:

                showNotification(
                    "Invalid user role.",
                    "error"
                );

                return false;

        }

    } catch (error) {

        console.error("Dashboard loading error:", error);

        showNotification(
            "Unable to load your dashboard.",
            "error"
        );

        return false;

    }

}


/* =========================================
   9. PUBLIC HOME PAGE
========================================= */

export function renderHomePage() {

    setCurrentView("home");

    renderView(`

        <header class="ucti-header">

            <a href="#" class="ucti-brand" data-page="home">

                <img
                    src="${APP_CONFIG.logo}"
                    alt="UCTI Logo"
                >

                <span>
                    <strong>UCTI</strong>
                    <small>Unique Computer Technical Institute</small>
                </span>

            </a>

            <nav class="ucti-nav">

                <a href="#home">Home</a>
                <a href="#courses">Courses</a>
                <a href="#about">About</a>
                <a href="#contact">Contact</a>

            </nav>

            <button
                class="ucti-login-btn"
                data-action="login"
            >
                Portal Login
            </button>

        </header>


        <main>

            <section class="ucti-hero" id="home">

                <div class="ucti-hero-content">

                    <span class="ucti-eyebrow">
                        WELCOME TO UCTI
                    </span>

                    <h1>
                        Learn Skills.<br>
                        <span>Build Your Future.</span>
                    </h1>

                    <p>
                        Welcome to Unique Computer Technical Institute.
                        Explore computer education and develop practical
                        digital skills for your future.
                    </p>

                    <div class="ucti-hero-actions">

                        <button
                            class="ucti-primary-btn"
                            data-action="admission"
                        >
                            Apply for Admission
                        </button>

                        <a
                            href="#courses"
                            class="ucti-secondary-btn"
                        >
                            Explore Courses
                        </a>

                    </div>

                    <div class="ucti-location">
                        <span>📍</span>
                        ${escapeHTML(APP_CONFIG.location)}
                    </div>

                </div>


                <div class="ucti-hero-visual">

                    <div class="ucti-logo-circle">

                        <img
                            src="${APP_CONFIG.logo}"
                            alt="Unique Computer Technical Institute"
                        >

                    </div>

                    <div class="ucti-visual-caption">
                        <strong>YOUR LEARNING JOURNEY</strong>
                        <span>Learn • Practice • Grow</span>
                    </div>

                </div>

            </section>


            <section class="ucti-section" id="courses">

                <div class="ucti-section-heading">

                    <span>WHAT WE OFFER</span>

                    <h2>Explore Our Courses</h2>

                    <p>
                        Discover learning opportunities at UCTI.
                    </p>

                </div>


                <div class="ucti-course-grid">

                    <article class="ucti-course-card">

                        <span class="ucti-course-icon">💻</span>

                        <h3>Computer Fundamentals</h3>

                        <p>
                            Build your foundation in computer operations.
                        </p>

                    </article>


                    <article class="ucti-course-card">

                        <span class="ucti-course-icon">⌨️</span>

                        <h3>Office Applications</h3>

                        <p>
                            Learn essential productivity applications.
                        </p>

                    </article>


                    <article class="ucti-course-card">

                        <span class="ucti-course-icon">🌐</span>

                        <h3>Web Development</h3>

                        <p>
                            Explore the fundamentals of website creation.
                        </p>

                    </article>

                </div>


                <p class="ucti-course-note">
                    Course cards are temporary placeholders.
                    Actual course information will be managed by Admin.
                </p>

            </section>


            <section class="ucti-about" id="about">

                <div>

                    <span class="ucti-eyebrow">
                        ABOUT OUR INSTITUTE
                    </span>

                    <h2>Welcome to UCTI</h2>

                    <p>
                        Unique Computer Technical Institute is focused
                        on computer education and practical learning.
                        Our goal is to help learners develop useful
                        digital skills.
                    </p>

                </div>


                <div class="ucti-about-mark">

                    <img
                        src="${APP_CONFIG.logo}"
                        alt="UCTI Logo"
                    >

                </div>

            </section>


            <section class="ucti-contact" id="contact">

                <span class="ucti-eyebrow">
                    GET IN TOUCH
                </span>

                <h2>Start Your Learning Journey</h2>

                <p>
                    Interested in joining UCTI? Contact the institute
                    for admission information.
                </p>

                <button
                    class="ucti-primary-btn"
                    data-action="admission"
                >
                    Admission Enquiry
                </button>

            </section>

        </main>


        <footer class="ucti-footer">

            <div>

                <strong>UCTI</strong>

                <p>${escapeHTML(APP_CONFIG.name)}</p>

            </div>

            <p>
                © ${new Date().getFullYear()} UCTI.
                All rights reserved.
            </p>

        </footer>

    `);

}


/* =========================================
   10. LOGIN PAGE
========================================= */

export function renderLoginPage() {

    setCurrentView("login");

    renderView(`

        <section class="ucti-login-page">

            <button
                class="ucti-back-btn"
                data-action="home"
            >
                ← Back to Home
            </button>


            <div class="ucti-login-card">

                <img
                    src="${APP_CONFIG.logo}"
                    alt="UCTI Logo"
                >

                <span class="ucti-eyebrow">
                    STUDENT & STAFF PORTAL
                </span>

                <h1>Portal Login</h1>

                <p>
                    Sign in using your institute-provided User ID
                    and password.
                </p>


                <form id="ucti-login-form">

                    <label for="login-role">
                        Select Portal
                    </label>

                    <select
                        id="login-role"
                        class="form-control"
                        name="role"
                        required
                    >

                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>

                    </select>


                    <label for="login-id">
                        User ID
                    </label>

                    <input
                        id="login-id"
                        class="form-control"
                        name="userId"
                        type="text"
                        placeholder="Enter your User ID"
                        autocomplete="username"
                        required
                    >


                    <label for="login-password">
                        Password
                    </label>

                    <input
                        id="login-password"
                        class="form-control"
                        name="password"
                        type="password"
                        placeholder="Enter your password"
                        autocomplete="current-password"
                        required
                    >


                    <button
                        type="submit"
                        class="ucti-primary-btn ucti-full-btn"
                    >
                        Sign In
                    </button>

                </form>


                <p class="ucti-login-note">
                    Authentication setup is pending.
                </p>

            </div>

        </section>

    `);

}


/* =========================================
   11. ADMISSION PAGE
========================================= */

export function renderAdmissionPage() {

    setCurrentView("admission");

    renderView(`

        <section class="ucti-login-page">

            <button
                class="ucti-back-btn"
                data-action="home"
            >
                ← Back to Home
            </button>


            <div class="ucti-login-card admission-form-card">

                <img
                    src="${APP_CONFIG.logo}"
                    alt="UCTI Logo"
                >

                <span class="ucti-eyebrow">
                    JOIN UCTI
                </span>

                <h1>Admission Enquiry</h1>

                <p>
                    Fill in your details. Our institute team can
                    contact you regarding admission information.
                </p>


                <form id="ucti-admission-form">

                    <label for="admission-name">
                        Student Name *
                    </label>

                    <input
                        id="admission-name"
                        class="form-control"
                        name="name"
                        type="text"
                        maxlength="100"
                        placeholder="Enter student name"
                        autocomplete="name"
                        required
                    >


                    <label for="admission-guardian">
                        Guardian Name
                    </label>

                    <input
                        id="admission-guardian"
                        class="form-control"
                        name="guardian"
                        type="text"
                        maxlength="100"
                        placeholder="Enter guardian name"
                    >


                    <label for="admission-phone">
                        Mobile Number *
                    </label>

                    <input
                        id="admission-phone"
                        class="form-control"
                        name="phone"
                        type="tel"
                        inputmode="numeric"
                        maxlength="10"
                        pattern="[6-9][0-9]{9}"
                        placeholder="10-digit mobile number"
                        autocomplete="tel"
                        required
                    >


                    <label for="admission-email">
                        Email Address
                    </label>

                    <input
                        id="admission-email"
                        class="form-control"
                        name="email"
                        type="email"
                        maxlength="150"
                        placeholder="Enter email address"
                        autocomplete="email"
                    >


                    <label for="admission-course">
                        Select Course *
                    </label>

                    <select
                        id="admission-course"
                        class="form-control"
                        name="course"
                        required
                    >

                        <option value="">
                            Choose a course
                        </option>

                        <option value="Computer Fundamentals">
                            Computer Fundamentals
                        </option>

                        <option value="Office Applications">
                            Office Applications
                        </option>

                        <option value="Web Development">
                            Web Development
                        </option>

                    </select>


                    <label for="admission-message">
                        Message (Optional)
                    </label>

                    <textarea
                        id="admission-message"
                        class="form-control"
                        name="message"
                        rows="4"
                        maxlength="1000"
                        placeholder="Write your enquiry..."
                    ></textarea>


                    <button
                        type="submit"
                        class="ucti-primary-btn ucti-full-btn"
                    >
                        Submit Admission Enquiry
                    </button>

                </form>


                <p class="ucti-login-note">
                    Fields marked * are required.
                </p>

            </div>

        </section>

    `);

}


/* =========================================
   12. LOGIN SUBMISSION
========================================= */


async function handleLoginSubmit(form) {
    if (!form.reportValidity()) return;

    const userId = form.querySelector('[name="userId"], [name="user_id"], [name="login_id"]')?.value?.trim();
    const password = form.querySelector('[name="password"]')?.value;
    const role = form.querySelector('[name="role"]')?.value;

    if (!userId || !password || !role) {
        showNotification("Please enter your login details.", "error");
        return;
    }

    const success = await login(userId, password, role);

    if (success) {
        form.reset();
        openRoleDashboard(role);
    }
}


/* =========================================
   13. ADMISSION FORM SUBMISSION
========================================= */

async function handleAdmissionSubmit(form) {

    if (!form.reportValidity()) return;

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    if (submitButton?.disabled) return;

    const formData = new FormData(form);

    const enquiryData = {

        name: formData.get("name"),
        guardian: formData.get("guardian"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        course: formData.get("course"),
        message: formData.get("message")

    };

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";
    }

    try {

        const module = await import(
            "./modules/admissions.js"
        );

        const enquiry = module.createEnquiry(enquiryData);

        if (enquiry) {

            form.reset();

        }

    } catch (error) {

        console.error(
            "Admission submission error:",
            error
        );

        showNotification(
            "Unable to submit your enquiry.",
            "error"
        );

    } finally {

        if (submitButton) {

            submitButton.disabled = false;

            submitButton.textContent =
                "Submit Admission Enquiry";

        }

    }

}


/* =========================================
   14. GLOBAL CLICK EVENTS
========================================= */

document.addEventListener("click", event => {

    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const action = actionButton.dataset.action;


    switch (action) {

        case "home":

            renderHomePage();

            break;


        case "login":

            renderLoginPage();

            break;


        case "admission":

            renderAdmissionPage();

            break;


        default:

            break;

    }

});


/* =========================================
   15. GLOBAL FORM EVENTS
========================================= */

document.addEventListener("submit", async event => {

    if (event.target.id === "ucti-login-form") {

        event.preventDefault();

        await handleLoginSubmit(event.target);

        return;

    }


    if (event.target.id === "ucti-admission-form") {

        event.preventDefault();

        await handleAdmissionSubmit(event.target);

    }

});


/* =========================================
   16. LOGOUT EVENT HANDLER
========================================= */

document.addEventListener("ucti:logout", () => {

    appState.isAuthenticated = false;
    appState.currentUser = null;
    appState.currentRole = null;

    renderHomePage();

});


/* =========================================
   17. APPLICATION INITIALIZATION
========================================= */

export function initApp() {

    if (!DOM.app) {

        console.error("UCTI application container is missing.");

        return;

    }

    console.log("UCTI application starting...");

    renderHomePage();

    console.log("UCTI public interface loaded.");

}


document.addEventListener("DOMContentLoaded", initApp);
