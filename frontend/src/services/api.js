const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Não foi possível falar com o servidor.");
  }
  return data;
}

export function startGame() {
  return request("/api/games", { method: "POST" });
}

export function submitGuess(gameId, word) {
  return request(`/api/games/${gameId}/guesses`, {
    method: "POST",
    body: JSON.stringify({ word }),
  });
}

export { API_URL };
