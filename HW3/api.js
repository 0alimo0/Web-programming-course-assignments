const API_BASE = "http://localhost:4010";

let token = null;

export function setToken(value) {
  token = value;
}

export async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  const protectedRequest = token !== null;
  if (protectedRequest) {
    headers.set("Authorization", "Bearer " + token);
  }

  let response;
  try {
    response = await fetch(API_BASE + path, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }

  if (response.status === 401 && protectedRequest) {
    setToken(null);
    document.dispatchEvent(new Event("session-expired"));
    throw new Error("Please log in again.");
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}
