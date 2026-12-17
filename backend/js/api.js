
/* ======================================================
   UCTI ERP — CENTRAL API CLIENT
   File: js/api.js
====================================================== */


/* ======================================================
   1. API CONFIGURATION
====================================================== */

export const API_BASE_URL =
    "https://br-wispy-firefly-bim8g5pr-uctiapi.compute.c-5.ap-southeast-1.aws.neon.tech";

/* ======================================================
   2. AUTHENTICATION TOKEN PROVIDER
====================================================== */

let accessTokenProvider = null;


export function setAccessTokenProvider(provider) {

    accessTokenProvider =
        typeof provider === "function"
            ? provider
            : null;

}


async function getAccessToken() {

    if (!accessTokenProvider) {
        return null;
    }

    try {

        const token = await accessTokenProvider();

        return typeof token === "string" && token.trim()
            ? token.trim()
            : null;

    } catch (error) {

        console.error(
            "UCTI token retrieval failed:",
            error
        );

        throw new APIError(
            "Authentication token retrieve nahi ho paaya.",
            401
        );

    }

}


/* ======================================================
   3. CUSTOM API ERROR
====================================================== */

export class APIError extends Error {

    constructor(message, status = 0, data = null) {

        super(message);

        this.name = "APIError";

        this.status = status;

        this.data = data;

    }

}


/* ======================================================
   4. ENDPOINT VALIDATION
====================================================== */

function validateEndpoint(endpoint) {

    if (
        typeof endpoint !== "string" ||
        !endpoint.trim()
    ) {

        throw new APIError(
            "Invalid API endpoint.",
            400
        );

    }

    const normalizedEndpoint = endpoint.trim();

    if (
        normalizedEndpoint.startsWith("//") ||
        /^[a-z][a-z\d+.-]*:/i.test(normalizedEndpoint)
    ) {

        throw new APIError(
            "Only relative API endpoints are allowed.",
            400
        );

    }

    return normalizedEndpoint.startsWith("/")
        ? normalizedEndpoint
        : `/${normalizedEndpoint}`;

}


/* ======================================================
   5. RESPONSE PARSER
====================================================== */

async function parseResponse(response) {

    if (response.status === 204) {
        return null;
    }

    const contentType =
        response.headers.get("content-type") || "";

    const responseText = await response.text();

    if (!responseText) {
        return null;
    }

    if (contentType.includes("application/json")) {

        try {

            return JSON.parse(responseText);

        } catch (error) {

            throw new APIError(
                "Server ne invalid JSON response diya.",
                response.status
            );

        }

    }

    return responseText;

}


/* ======================================================
   6. API ERROR MESSAGE
====================================================== */

function getErrorMessage(data, status) {

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data && typeof data === "object") {

        return (
            data.message ||
            data.error ||
            data.detail ||
            `Request failed (${status})`
        );

    }

    return `Request failed (${status})`;

}


/* ======================================================
   7. CENTRAL REQUEST HANDLER
====================================================== */

async function request(endpoint, options = {}) {

    const {

        method = "GET",

        body,

        headers = {},

        signal

    } = options;


    const normalizedEndpoint =
        validateEndpoint(endpoint);


    const url =
        `${API_BASE_URL}${normalizedEndpoint}`;


    const requestHeaders = {

        Accept: "application/json",

        ...headers

    };


    let requestBody;


    /* --------------------------------------
       Handle Request Body
    -------------------------------------- */

    const isFormData =
        typeof FormData !== "undefined" &&
        body instanceof FormData;


    if (isFormData) {

        requestBody = body;

    } else if (body !== undefined && body !== null) {

        requestHeaders["Content-Type"] =
            "application/json";

        requestBody = JSON.stringify(body);

    }


    /* --------------------------------------
       Authentication
    -------------------------------------- */

    const token = await getAccessToken();

    if (token) {

        requestHeaders.Authorization =
            `Bearer ${token}`;

    }


    /* --------------------------------------
       Fetch Request
    -------------------------------------- */

    let response;

    try {

        response = await fetch(url, {

            method,

            headers: requestHeaders,

            body:
                method === "GET" || method === "HEAD"
                    ? undefined
                    : requestBody,

            signal

        });

    } catch (error) {

        if (error.name === "AbortError") {
            throw error;
        }

        console.error(
            "UCTI API network error:",
            error
        );

        throw new APIError(
            "Server se connection nahi ho paaya. Please try again.",
            0
        );

    }


    /* --------------------------------------
       Parse Response
    -------------------------------------- */

    let data;

    try {

        data = await parseResponse(response);

    } catch (error) {

        if (error instanceof APIError) {
            throw error;
        }

        throw new APIError(
            "Server response read nahi ho paaya.",
            response.status
        );

    }


    /* --------------------------------------
       HTTP Error Handling
    -------------------------------------- */

    if (!response.ok) {

        throw new APIError(

            getErrorMessage(
                data,
                response.status
            ),

            response.status,

            data

        );

    }


    return data;

}


/* ======================================================
   8. CENTRAL API METHODS
====================================================== */

export const api = {


    /* --------------------------------------
       GET
    -------------------------------------- */

    get(endpoint, options = {}) {

        return request(endpoint, {

            ...options,

            method: "GET"

        });

    },


    /* --------------------------------------
       POST
    -------------------------------------- */

    post(endpoint, body, options = {}) {

        return request(endpoint, {

            ...options,

            method: "POST",

            body

        });

    },


    /* --------------------------------------
       PUT
    -------------------------------------- */

    put(endpoint, body, options = {}) {

        return request(endpoint, {

            ...options,

            method: "PUT",

            body

        });

    },


    /* --------------------------------------
       PATCH
    -------------------------------------- */

    patch(endpoint, body, options = {}) {

        return request(endpoint, {

            ...options,

            method: "PATCH",

            body

        });

    },


    /* --------------------------------------
       DELETE
    -------------------------------------- */

    delete(endpoint, options = {}) {

        return request(endpoint, {

            ...options,

            method: "DELETE"

        });

    }

};


/* ======================================================
   9. API CLIENT INITIALIZATION
====================================================== */

export function initAPI() {

    console.log(
        "UCTI Central API Client initialized."
    );

}
