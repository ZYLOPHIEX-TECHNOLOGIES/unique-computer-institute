
import { createAuthClient } from "@neon/auth";
import { API_BASE_URL, setAccessTokenProvider } from "./api.js";
import { appState, showNotification } from "./app.js";

const NEON_AUTH_URL =
  "https://ep-dawn-meadow-big3g0bj.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth";

const authClient = createAuthClient(NEON_AUTH_URL);

export const USER_ROLES = {
  ADMIN: "admin",
  TEACHER: "teacher",
  STUDENT: "student",
};

export const authState = {
  isLoggingIn: false,
  session: null,
};

async function resolveInstituteLogin(loginId, role) {
  const response = await fetch(`${API_BASE_URL}/api/auth/resolve`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      login_id: loginId,
      role,
    }),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result.success || !result.email) {
    throw new Error(result.error || "Invalid institute login details");
  }

  return result;
}

async function getVerifiedSession() {
  const result = await authClient.getSession();

  if (result?.error) {
    throw new Error(result.error.message || "Session verification failed");
  }

  return result?.data || null;
}

setAccessTokenProvider(async () => {
  const session = await getVerifiedSession();

  return session?.session?.access_token || null;
});

export async function login(loginId, password, role) {
  if (authState.isLoggingIn) {
    return false;
  }

  authState.isLoggingIn = true;

  try {
    const normalizedLoginId = String(loginId || "").trim();
    const normalizedPassword = String(password || "");
    const normalizedRole = String(role || "").trim().toLowerCase();

    if (!normalizedLoginId || !normalizedPassword) {
      throw new Error("Institute ID and password are required");
    }

    if (!Object.values(USER_ROLES).includes(normalizedRole)) {
      throw new Error("Please select a valid account role");
    }

    // Resolve institute login ID to the Neon Auth email.
    const identity = await resolveInstituteLogin(
      normalizedLoginId,
      normalizedRole
    );

    // Neon Auth verifies the actual password.
    const signInResult = await authClient.signIn.email({
      email: identity.email,
      password: normalizedPassword,
    });

    if (signInResult?.error) {
      throw new Error("Invalid login ID or password");
    }

    // Read the authenticated Neon Auth session.
    const verifiedSession = await getVerifiedSession();

    const accessToken = verifiedSession?.session?.access_token;

    if (!accessToken) {
      throw new Error("Neon Auth did not return a valid session token");
    }

    // Backend verifies JWT and checks app_users account status.
    const profileResponse = await fetch(`${API_BASE_URL}/api/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const profileResult = await profileResponse.json().catch(() => ({}));

    if (!profileResponse.ok || !profileResult.success || !profileResult.user) {
      await authClient.signOut().catch(() => {});
      throw new Error(profileResult.error || "Institute account verification failed");
    }

    const user = profileResult.user;

    if (user.role !== normalizedRole) {
      await authClient.signOut().catch(() => {});
      throw new Error("Your account role does not match the selected role");
    }

    authState.session = verifiedSession;

    appState.currentUser = user;
    appState.currentRole = user.role;
    appState.isAuthenticated = true;

    window.dispatchEvent(
      new CustomEvent("ucti:login", {
        detail: { user },
      })
    );

    showNotification("Login successful", "success");

    return true;
  } catch (error) {
    console.error("UCTI login error:", error);

    showNotification(
      error instanceof Error
        ? error.message
        : "Login failed. Please try again.",
      "error"
    );

    return false;
  } finally {
    authState.isLoggingIn = false;
  }
}

export function getCurrentSession() {
  return authState.session;
}

export function isAuthenticated() {
  return appState.isAuthenticated === true;
}

export function getCurrentUser() {
  return appState.currentUser || null;
}

export function getCurrentRole() {
  return appState.currentRole || null;
}

export function hasRole(role) {
  return getCurrentRole() === role;
}

export function hasAnyRole(roles = []) {
  return roles.includes(getCurrentRole());
}

export async function logout() {
  try {
    await authClient.signOut();
  } catch (error) {
    console.error("UCTI logout error:", error);
  }

  authState.session = null;

  appState.currentUser = null;
  appState.currentRole = null;
  appState.isAuthenticated = false;

  window.dispatchEvent(new CustomEvent("ucti:logout"));

  showNotification("Logged out successfully", "success");
}

export async function initAuthModule() {
  try {
    const session = await getVerifiedSession();

    if (!session?.session?.access_token) {
      return false;
    }

    const response = await fetch(`${API_BASE_URL}/api/me`, {
      headers: {
        Authorization: `Bearer ${session.session.access_token}`,
      },
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success || !result.user) {
      await authClient.signOut().catch(() => {});
      return false;
    }

    authState.session = session;

    appState.currentUser = result.user;
    appState.currentRole = result.user.role;
    appState.isAuthenticated = true;

    return true;
  } catch (error) {
    console.error("UCTI auth initialization error:", error);
    return false;
  }
}
