const API_BASE_URL = "http://127.0.0.1:8001";

export async function getSystemHealth() {
  const response = await fetch(`${API_BASE_URL}/api/system/health`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json();
}

export async function getRoverStatus() {
  const response = await fetch(`${API_BASE_URL}/api/rover/status`);

  if (!response.ok) {
    throw new Error("Unable to fetch rover status");
  }

  return response.json();
}