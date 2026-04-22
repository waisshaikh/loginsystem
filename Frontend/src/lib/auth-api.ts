// Auth API helper — connects to your Express backend
// Update API_BASE to your backend URL
const API_BASE = "http://localhost:3000/api/auth";

interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      credentials: "include", // send httpOnly cookies
      headers: { "Content-Type": "application/json", ...options.headers },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, message: data.message || `Error ${res.status}` };
    }
    return { success: true, message: data.message || "Success", data };
  } catch {
    return { success: false, message: "Network error. Is your backend running?" };
  }
}

export async function registerUser(username: string, email: string, password: string) {
  return request("/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
}

export async function loginUser(email: string, password: string) {
  return request("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function verifyEmail(token: string) {
  return request(`/verify-email?token=${encodeURIComponent(token)}`);
}

export async function resendVerification(email: string) {
  return request("/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function logoutUser() {
  return request("/logout", { method: "POST" });
}

export async function getProfile() {
  return request("/profile");
}
