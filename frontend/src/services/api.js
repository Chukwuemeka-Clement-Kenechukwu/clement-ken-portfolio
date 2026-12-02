const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Reusable function for communicating with the backend
export const apiRequest = async (endpoint, options = {}) => {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,

    // Allow the browser to send and receive HTTp-only cookies.
    credentials: "include",

    headers: {
      ...(!isFormData && options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
  });

  // Convert the server response into JavaScript data
  const data = await response.json().catch(() => ({
    success: false,
    message: "Invalid server response",
  }));

  // Handle unsuccessful HTTP responses.
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong.");

    error.status = response.status;

    throw error;
  }
  return data;
};

// Authentication API functions.
export const authApi = {
  // Administrator login.
  login: (credentials) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  // Get currently authenticated administrator.
  getCurrentAdmin: () => apiRequest("/auth/me"),

  // Administrator logout.
  logout: () =>
    apiRequest("/auth/logout", {
      method: "POST",
    }),
};

// Backend health check.
export const checkServerHealth = () => apiRequest("/health");
