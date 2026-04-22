export type ScenarioType =
  | "success"
  | "validation_error"
  | "system_error"
  | "slow_request"
  | "teapot";

export interface ScenarioRun {
  id: string;
  type: ScenarioType | string;
  name: string | null;
  status: "completed" | "failed" | string;
  duration: number | null;
  error: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

// Browser talks to the backend via NEXT_PUBLIC_API_URL. Server components
// would use API_INTERNAL_URL, but here we only fetch on the client.
function baseUrl() {
  return (
    (typeof window !== "undefined" &&
      process.env.NEXT_PUBLIC_API_URL) ||
    "http://localhost:3001"
  );
}

export async function runScenario(payload: {
  type: ScenarioType;
  name?: string;
}): Promise<ScenarioRun> {
  const res = await fetch(`${baseUrl()}/api/scenarios/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `HTTP ${res.status} ${res.statusText}`;
    throw new Error(
      Array.isArray(message) ? message.join(", ") : String(message),
    );
  }
  return data as ScenarioRun;
}

export async function listRuns(limit = 20): Promise<ScenarioRun[]> {
  const res = await fetch(`${baseUrl()}/api/scenarios/runs?limit=${limit}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to load runs: ${res.status}`);
  return res.json();
}

export async function getHealth(): Promise<{ status: string; db: string; timestamp: string }> {
  const res = await fetch(`${baseUrl()}/api/health`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Health failed: ${res.status}`);
  return res.json();
}
