
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

const API_BASE_URL = `${BACKEND_URL}/api`;

export function getBackendApiUrl(path: string) {
  return `${API_BASE_URL}/${path.replace(/^\/+/, "")}`;
}
