
/* =========================================
   UCTI — AUTHENTICATION MODULE
   File: js/auth.js
========================================= */

import {
    appState,
    showNotification
} from "./app.js";


/* =========================================
   1. ROLE CONFIGURATION
========================================= */

export const USER_ROLES = Object.freeze({
    ADMIN: "admin",
    TEACHER: "teacher",
    STUDENT: "student"
});


/* =========================================
   2. AUTHENTICATION STATE
========================================= */

export const authState = {
    isLoggingIn: false,
    session: null
};


/* =========================================
   3. ROLE VALIDATION
========================================= */

export function isValidRole(role) {

    return Object.values(USER_ROLES).includes(role);

}


/* =========================================
   4. LOGIN VALIDATION
========================================= */

export function validateLoginForm(userId, password) {

    if (
        typeof userId !== "string" ||
        typeof password !== "string" ||
        !userId.trim() ||
        !password
    ) {
        return {
            valid: false,
            message: "Please enter your ID and password."
        };
    }

    if (userId.trim().length < 2) {

        return {
            valid: false,
            message: "Please enter a valid User ID."
        };

    }

    if (password.length < 1) {

        return {
            valid: false,
            message: "Please enter your password."
        };

    }

    return {
        valid: true,
        message: ""
    };

}


/* =========================================
   5. LOGIN
========================================= */

export async function login(userId, password, role) {

    if (authState.isLoggingIn) {
        return false;
    }

    const validation = validateLoginForm(
        userId,
        password
    );

    if (!validation.valid) {

        showNotification(
            validation.message,
            "warning"
        );

        return false;

    }

    if (!isValidRole(role)) {

        showNotification(
            "Please select a valid account role.",
            "warning"
        );

        return false;

    }

    authState.isLoggingIn = true;

    try {

        showNotification(
            "Authentication backend is not connected yet.",
            "info"
        );

        return false;

    } finally {

        authState.isLoggingIn = false;

    }

}


/* =========================================
   6. SESSION MANAGEMENT
========================================= */

export function getCurrentSession() {

    return authState.session;

}


export function isAuthenticated() {

    return (
        appState.isAuthenticated === true &&
        appState.currentUser !== null &&
        appState.currentRole !== null
    );

}


/* =========================================
   7. CURRENT USER
========================================= */

export function getCurrentUser() {

    if (!isAuthenticated()) {
        return null;
    }

    return appState.currentUser;

}


export function getCurrentRole() {

    if (!isAuthenticated()) {
        return null;
    }

    return appState.currentRole;

}


/* =========================================
   8. ROLE CHECK
========================================= */

export function hasRole(role) {

    if (!isAuthenticated()) {
        return false;
    }

    if (!isValidRole(role)) {
        return false;
    }

    return appState.currentRole === role;

}


/* =========================================
   9. MULTIPLE ROLE CHECK
========================================= */

export function hasAnyRole(roles = []) {

    if (!Array.isArray(roles)) {
        return false;
    }

    return roles.some(role => hasRole(role));

}


/* =========================================
   10. SESSION CLEARING
========================================= */

function clearSession() {

    authState.session = null;

    appState.currentUser = null;
    appState.currentRole = null;

    appState.currentView = "home";
    appState.currentPage = "home";

    appState.isAuthenticated = false;

}


/* =========================================
   11. LOGOUT
========================================= */

export function logout() {

    if (!isAuthenticated() && !authState.session) {
        return false;
    }

    clearSession();

    showNotification(
        "You have been logged out.",
        "success"
    );

    window.dispatchEvent(
        new CustomEvent("ucti:logout")
    );

    return true;

}


/* =========================================
   12. AUTH MODULE INITIALIZATION
========================================= */

export function initAuthModule() {

    console.log(
        "UCTI Authentication module initialized."
    );

}
