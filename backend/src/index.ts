
import { Pool } from "pg";
import { attachDatabasePool } from "@neon/functions";
import { createRemoteJWKSet, jwtVerify } from "jose";

const databaseUrl = process.env.DATABASE_URL;
const jwksUrl = process.env.NEON_AUTH_JWKS_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing");
}

const pool = new Pool({
  connectionString: databaseUrl,
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
});

attachDatabasePool(pool);

const jwks = jwksUrl
  ? createRemoteJWKSet(new URL(jwksUrl))
  : null;

const allowedOrigins = new Set([
  "http://localhost:5500",
  "http://127.0.0.1:5500",
]);

class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "HttpError";
  }
}

function json(
  data: unknown,
  status = 200,
  origin?: string | null
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff",
  };

  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return new Response(JSON.stringify(data), {
    status,
    headers,
  });
}

function corsHeaders(origin?: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };

  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function getText(
  value: unknown,
  maxLength: number
): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, maxLength);
}

async function readJsonBody(
  request: Request
): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("Content-Type") || "";

  if (!contentType.toLowerCase().includes("application/json")) {
    throw new HttpError(415, "Content-Type must be application/json");
  }

  const declaredLength = Number(
    request.headers.get("Content-Length") || 0
  );

  if (declaredLength > 16384) {
    throw new HttpError(413, "Request body is too large");
  }

  const rawBody = await request.text();

  if (new TextEncoder().encode(rawBody).length > 16384) {
    throw new HttpError(413, "Request body is too large");
  }

  let body: unknown;

  try {
    body = JSON.parse(rawBody);
  } catch {
    throw new HttpError(400, "Invalid JSON request body");
  }

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    throw new HttpError(400, "Invalid request body");
  }

  return body as Record<string, unknown>;
}

async function authenticate(request: Request) {
  if (!jwks) {
    throw new HttpError(
      503,
      "Authentication is not configured"
    );
  }

  const authorization = request.headers.get("Authorization");

  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : null;

  if (!token) {
    throw new HttpError(401, "Unauthorized");
  }

  let payload;

  try {
    const verified = await jwtVerify(token, jwks);
    payload = verified.payload;
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }

  if (!payload.sub) {
    throw new HttpError(401, "Invalid authentication token");
  }

  const result = await pool.query(
    `SELECT
       au.auth_user_id,
       au.login_id,
       au.role,
       au.display_name,
       au.status
     FROM app_users au
     INNER JOIN neon_auth.user nu
       ON nu.id = au.auth_user_id
     WHERE au.auth_user_id = $1
       AND nu.banned = FALSE
     LIMIT 1`,
    [payload.sub]
  );

  const user = result.rows[0];

  if (!user) {
    throw new HttpError(403, "Account not found or banned");
  }

  if (user.status !== "active") {
    throw new HttpError(403, "Account is not active");
  }

  return user;
}

export default {
  async fetch(request: Request): Promise<Response> {
    const origin = request.headers.get("Origin");
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const method = request.method;

    if (origin && !allowedOrigins.has(origin)) {
      return json(
        { success: false, error: "Origin not allowed" },
        403
      );
    }

    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin),
      });
    }

    try {
      // Health check
      if (
        (path === "/" || path === "/health") &&
        method === "GET"
      ) {
        await pool.query("SELECT 1");

        return json({
          success: true,
          message: "UCTI API is running",
          database: "connected",
        }, 200, origin);
      }

      // Resolve institute ID / Roll Number / Staff ID
      // Password is verified separately by Neon Auth SDK.
      if (
        path === "/api/auth/resolve" &&
        method === "POST"
      ) {
        const body = await readJsonBody(request);

        const loginId = getText(body.login_id, 100).toUpperCase();
        const requestedRole = getText(body.role, 20).toLowerCase();

        if (
          !loginId ||
          !["admin", "teacher", "student"].includes(requestedRole)
        ) {
          throw new HttpError(400, "Invalid login details");
        }

        const result = await pool.query(
          `SELECT
             au.auth_user_id,
             au.login_id,
             au.role,
             au.display_name,
             au.status,
             nu.email
           FROM app_users au
           INNER JOIN neon_auth.user nu
             ON nu.id = au.auth_user_id
           WHERE UPPER(au.login_id) = $1
           LIMIT 1`,
          [loginId]
        );

        const user = result.rows[0];

        if (
          !user ||
          user.status !== "active" ||
          user.role !== requestedRole
        ) {
          throw new HttpError(401, "Invalid login credentials");
        }

        const authStatus = await pool.query(
          `SELECT banned
           FROM neon_auth.user
           WHERE id = $1
           LIMIT 1`,
          [user.auth_user_id]
        );

        if (
          !authStatus.rows[0] ||
          authStatus.rows[0].banned === true
        ) {
          throw new HttpError(403, "Account is disabled");
        }

        return json({
          success: true,
          email: user.email,
          login_id: user.login_id,
          role: user.role,
        }, 200, origin);
      }

      // Public course list
      if (path === "/api/courses" && method === "GET") {
        const result = await pool.query(
          `SELECT id, name, duration, fee
           FROM courses
           WHERE is_active = TRUE
           ORDER BY name ASC`
        );

        return json({
          success: true,
          courses: result.rows,
        }, 200, origin);
      }

      // Public admission enquiry
      if (
        path === "/api/admissions" &&
        method === "POST"
      ) {
        const body = await readJsonBody(request);

        const studentName = getText(body.student_name, 120);
        const guardianName = getText(body.guardian_name, 120);
        const phone = getText(body.phone, 20);
        const email = getText(body.email, 254);
        const courseName = getText(body.course_name, 150);

        if (
          !studentName ||
          !guardianName ||
          !/^[0-9+\-\s()]{8,20}$/.test(phone) ||
          !courseName ||
          body.consent !== true
        ) {
          throw new HttpError(
            400,
            "Please provide valid admission details and consent"
          );
        }

        if (
          email &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
          throw new HttpError(400, "Invalid email address");
        }

        const result = await pool.query(
          `INSERT INTO admission_enquiries (
            student_name,
            guardian_name,
            phone,
            alternate_phone,
            email,
            qualification,
            course_name,
            preferred_batch,
            city,
            pin_code,
            message,
            consent,
            source
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, $11, $12, $13
          )
          RETURNING id`,
          [
            studentName,
            guardianName,
            phone,
            getText(body.alternate_phone, 20) || null,
            email || null,
            getText(body.qualification, 100) || null,
            courseName,
            getText(body.preferred_batch, 100) || null,
            getText(body.city, 100) || null,
            getText(body.pin_code, 10) || null,
            getText(body.message, 2000) || null,
            true,
            "website",
          ]
        );

        return json({
          success: true,
          message: "Admission enquiry submitted successfully",
          enquiry_id: result.rows[0].id,
        }, 201, origin);
      }

      // Authenticated user profile
      if (path === "/api/me" && method === "GET") {
        const user = await authenticate(request);

        return json({
          success: true,
          user,
        }, 200, origin);
      }

      // Admin-only admission enquiries
      if (
        path === "/api/admin/admissions" &&
        method === "GET"
      ) {
        const user = await authenticate(request);

        if (user.role !== "admin") {
          throw new HttpError(403, "Forbidden");
        }

        const result = await pool.query(
          `SELECT *
           FROM admission_enquiries
           ORDER BY id DESC
           LIMIT 100`
        );

        return json({
          success: true,
          enquiries: result.rows,
        }, 200, origin);
      }

      return json({
        success: false,
        error: "API route not found",
      }, 404, origin);

    } catch (error) {
      console.error("UCTI API error:", error);

      if (error instanceof HttpError) {
        return json({
          success: false,
          error: error.message,
        }, error.status, origin);
      }

      return json({
        success: false,
        error: "Internal server error",
      }, 500, origin);
    }
  },
};
