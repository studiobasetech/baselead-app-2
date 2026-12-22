/* Simple per-visitor limit for Eva's public endpoints (best effort, per server instance). */
const hits = new Map<string, number[]>();

export function visitorKey(request: Request) {
  return (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

export function tooMany(key: string, perMinute: number) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > perMinute;
}
