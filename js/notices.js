import { apiRequest } from "../api.js";

export async function getPublishedNotices() {
    try {
        const notices = await apiRequest("/api/notices");
        return Array.isArray(notices) ? notices : notices?.notices || [];
    } catch (error) {
        console.error("Notice Board loading failed:", error);
        return [];
    }
}