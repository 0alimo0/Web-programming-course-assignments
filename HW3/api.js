const API_BASE = "http://localhost:4010";

export async function request(path, options) {
  const response = await fetch(API_BASE + path, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}
