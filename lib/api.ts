const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

if (!API_BASE) {
  console.warn("NEXT_PUBLIC_API_BASE is not set. API requests may fail.");
}

async function apiRequest<T = any>(
  endpoint: string,
  method: string,
  body?: any,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data: any;
  try {
    data = await res.json();
  } catch {
    throw new Error("Invalid response from server");
  }

  if (!res.ok) {
    const msg = data?.message || data?.error || "Request failed";
    throw new Error(msg);
  }

  return data;
};

// Tokens helpers
const getAdminToken = () => localStorage.getItem("adminToken") || undefined;
const getUserToken = () => localStorage.getItem("userToken") || undefined;

export const api = {
  // --- User ---
  userRegister: (data: any) => apiRequest("/api/user/register", "POST", data),
  verifyOtp: (data: any) => apiRequest("/api/user/verify-otp", "POST", data),
  userLogin: (data: any) => apiRequest("/api/user/login", "POST", data),
  forgotPassword: (data: any) => apiRequest("/api/user/forgot-password", "POST", data),
  verifyForgotPasswordOtp: (data: any) =>
    apiRequest("/api/user/verify-forgot-password-otp", "POST", data),
  resetPassword: (data: any) => apiRequest("/api/user/reset-password", "POST", data),
  resendForgotPasswordOtp: (data: any) =>
    apiRequest("/api/user/resend-forgot-password-otp", "POST", data),
  resendRegistrationOtp: (data: any) =>
    apiRequest("/api/user/resend-registration-otp", "POST", data),

  // --- Admin Auth ---
  adminRegister: (data: any) => apiRequest("/api/admin/register", "POST", data),
  adminLogin: (data: any) => apiRequest("/api/admin/login", "POST", data),

  // --- Scheme Management (Admin) ---
  createScheme: (data: any) =>
    apiRequest("/api/admin/add-scheme", "POST", data, getAdminToken()),
  updateScheme: (id: string, data: any) =>
    apiRequest(`/api/admin/update-scheme/${id}`, "PUT", data, getAdminToken()),
  deleteScheme: (id: string) =>
    apiRequest(`/api/admin/delete-scheme/${id}`, "DELETE", undefined, getAdminToken()),

  // --- Public Schemes ---
  getSchemes: (filters?: Record<string, string>) => {
    const query = filters ? "?" + new URLSearchParams(filters).toString() : "";
    return apiRequest(`/api/admin${query}`, "GET");
  },
  getSchemeById: (id: string) => apiRequest(`/api/admin/${id}`, "GET"),
};