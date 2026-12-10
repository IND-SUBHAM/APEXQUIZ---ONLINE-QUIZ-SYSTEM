const defaultHost = typeof window !== "undefined" ? window.location.hostname : "localhost";
const API = import.meta.env.VITE_API_URL || `http://${defaultHost}:5000/api`;

export async function request(path, options = {}) {
  const token = localStorage.getItem("quiz_token");
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
  } catch (err) {
    throw new Error("Unable to connect to server. Please check if backend is running.");
  }

  let data = {};
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => ({}));
  } else {
    const text = await response.text().catch(() => "");
    data = { message: text };
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  return data;
}

export function saveSession(data) {
  localStorage.setItem("quiz_token", data.token);
  localStorage.setItem("quiz_user", JSON.stringify(data.user));
}
export function getUser() {
  try { return JSON.parse(localStorage.getItem("quiz_user") || "null"); }
  catch { return null; }
}
export function updateUserSession(user) {
  const current = getUser() || {};
  const merged = { ...current, ...user };
  localStorage.setItem("quiz_user", JSON.stringify(merged));
  return merged;
}

export function logout() {
  localStorage.removeItem("quiz_token");
  localStorage.removeItem("quiz_user");
}