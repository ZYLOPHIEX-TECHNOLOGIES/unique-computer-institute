
/* =========================================
   UCTI — NOTICES MANAGEMENT MODULE
   File: js/modules/notices.js
========================================= */

import {
    showNotification,
    escapeHTML
} from "../app.js";

import {
    USER_ROLES,
    hasRole,
    isAuthenticated
} from "../auth.js";


/* =========================================
   1. NOTICE CONFIGURATION
========================================= */

export const NOTICE_CATEGORIES = Object.freeze({
    GENERAL: "general",
    ACADEMIC: "academic",
    EXAM: "exam",
    HOLIDAY: "holiday",
    URGENT: "urgent"
});


/* =========================================
   2. NOTICE STATE
========================================= */

export const noticeState = {
    notices: []
};


/* =========================================
   3. ACCESS CONTROL
========================================= */

function checkAdminAccess() {
    if (!hasRole(USER_ROLES.ADMIN)) {
        showNotification("Admin permission required.", "error");
        return false;
    }

    return true;
}

function checkViewAccess() {
    if (!isAuthenticated()) {
        showNotification("Please login to view notices.", "warning");
        return false;
    }

    return true;
}


/* =========================================
   4. NOTICE VALIDATION
========================================= */

export function validateNotice(data = {}) {
    if (!String(data.title || "").trim()) {
        return "Notice title is required.";
    }

    if (!String(data.description || "").trim()) {
        return "Notice description is required.";
    }

    if (
        data.category &&
        !Object.values(NOTICE_CATEGORIES).includes(data.category)
    ) {
        return "Invalid notice category.";
    }

    return null;
}


/* =========================================
   5. CREATE NOTICE
========================================= */

export function createNotice(data = {}) {
    if (!checkAdminAccess()) return null;

    const error = validateNotice(data);

    if (error) {
        showNotification(error, "warning");
        return null;
    }

    const now = new Date().toISOString();

    const notice = {
        id: crypto.randomUUID(),
        title: String(data.title).trim(),
        description: String(data.description).trim(),
        category: data.category || NOTICE_CATEGORIES.GENERAL,
        publishDate: data.publishDate || now.slice(0, 10),
        isPinned: Boolean(data.isPinned),
        isPublished: data.isPublished !== false,
        createdAt: now,
        updatedAt: now
    };

    noticeState.notices.unshift(notice);

    showNotification("Notice created successfully.", "success");

    return notice;
}


/* =========================================
   6. UPDATE NOTICE
========================================= */

export function updateNotice(id, data = {}) {
    if (!checkAdminAccess()) return false;

    const notice = noticeState.notices.find(
        item => item.id === id
    );

    if (!notice) {
        showNotification("Notice not found.", "error");
        return false;
    }

    const updatedData = {
        ...notice,
        ...data
    };

    const error = validateNotice(updatedData);

    if (error) {
        showNotification(error, "warning");
        return false;
    }

    notice.title = String(updatedData.title).trim();
    notice.description = String(updatedData.description).trim();
    notice.category = updatedData.category || NOTICE_CATEGORIES.GENERAL;
    notice.publishDate = updatedData.publishDate || notice.publishDate;
    notice.isPinned = Boolean(updatedData.isPinned);
    notice.isPublished = updatedData.isPublished !== false;
    notice.updatedAt = new Date().toISOString();

    showNotification("Notice updated successfully.", "success");

    return true;
}


/* =========================================
   7. DELETE NOTICE
========================================= */

export function deleteNotice(id) {
    if (!checkAdminAccess()) return false;

    const index = noticeState.notices.findIndex(
        item => item.id === id
    );

    if (index === -1) {
        showNotification("Notice not found.", "error");
        return false;
    }

    noticeState.notices.splice(index, 1);

    showNotification("Notice deleted successfully.", "success");

    return true;
}


/* =========================================
   8. GET ALL NOTICES — ADMIN
========================================= */

export function getAllNotices() {
    if (!checkAdminAccess()) return [];

    return [...noticeState.notices].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
}


/* =========================================
   9. GET PUBLISHED NOTICES
========================================= */

export function getPublishedNotices() {
    if (!checkViewAccess()) return [];

    return noticeState.notices
        .filter(notice => notice.isPublished)
        .sort((a, b) => {
            if (a.isPinned !== b.isPinned) {
                return Number(b.isPinned) - Number(a.isPinned);
            }

            return new Date(b.publishDate) - new Date(a.publishDate);
        });
}


/* =========================================
   10. SEARCH NOTICES
========================================= */

export function searchNotices(query = "") {
    if (!checkViewAccess()) return [];

    const search = String(query).trim().toLowerCase();

    return getPublishedNotices().filter(notice => {
        return (
            notice.title.toLowerCase().includes(search) ||
            notice.description.toLowerCase().includes(search) ||
            notice.category.toLowerCase().includes(search)
        );
    });
}


/* =========================================
   11. FILTER BY CATEGORY
========================================= */

export function getNoticesByCategory(category) {
    if (!checkViewAccess()) return [];

    if (!Object.values(NOTICE_CATEGORIES).includes(category)) {
        return [];
    }

    return getPublishedNotices().filter(
        notice => notice.category === category
    );
}


/* =========================================
   12. RENDER NOTICE CARD
========================================= */

export function renderNoticeCard(notice) {
    if (!notice) return "";

    const category = escapeHTML(notice.category);
    const title = escapeHTML(notice.title);
    const description = escapeHTML(notice.description);
    const date = escapeHTML(notice.publishDate);

    return `
        <article class="ucti-notice-card">
            <div class="ucti-notice-meta">
                <span class="badge badge-warning">${category}</span>
                ${notice.isPinned
                    ? '<span class="badge badge-success">Pinned</span>'
                    : ""}
            </div>

            <h3>${title}</h3>

            <p>${description}</p>

            <time datetime="${date}">${date}</time>
        </article>
    `;
}


/* =========================================
   13. RENDER NOTICE LIST
========================================= */

export function renderNoticeList(notices = getPublishedNotices()) {
    if (!notices.length) {
        return `
            <div class="ucti-empty-state">
                <h3>No notices available</h3>
                <p>New institute announcements will appear here.</p>
            </div>
        `;
    }

    return `
        <div class="ucti-notice-list">
            ${notices.map(renderNoticeCard).join("")}
        </div>
    `;
}


/* =========================================
   14. MODULE INITIALIZATION
========================================= */

export function initNoticesModule() {
    console.log("UCTI Notices module initialized.");
}
