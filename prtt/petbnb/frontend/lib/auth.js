import api from "./api";

export async function login(email, password) {
  const { data } = await api.post("/api/login", { email, password });
  if (data.token) {
    localStorage.setItem("auth_token", data.token);
  }
  return data.user;
}

export async function register(formData) {
  const { data } = await api.post("/api/register", formData);
  if (data.token) {
    localStorage.setItem("auth_token", data.token);
  }
  return data.user;
}

export async function logout() {
  try {
    await api.post("/api/logout");
  } finally {
    localStorage.removeItem("auth_token");
  }
}

export async function getUser() {
  try {
    const { data } = await api.get("/api/user");
    return data;
  } catch {
    localStorage.removeItem("auth_token");
    return null;
  }
}
