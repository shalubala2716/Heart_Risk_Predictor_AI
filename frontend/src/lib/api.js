const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function predictHeartDisease(payload) {
  const res = await fetch(`${API_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || "Prediction request failed");
  }

  return res.json();
}

