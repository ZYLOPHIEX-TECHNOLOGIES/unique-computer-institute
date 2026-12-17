export async function getPublishedNotices() {
    try {
        const response = await fetch(
            `${window.APP_CONFIG?.API_BASE_URL || ""}/api/notices`
        );
        if (!response.ok) {
            throw new Error("Notices API request failed");
        }
        const data = await response.json();
        return Array.isArray(data) ? data : data.notices || [];
    } catch (error) {
        console.error("Notice Board error:", error);
        return [];
    }
}
