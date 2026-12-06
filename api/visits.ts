import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";

const KEY = "portfolio:visitors";
const IP_TTL_SECONDS = 60 * 60 * 24;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL ?? "",
  token: process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? "",
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

/** Only count requests sent by this site's own pages (browsers always send Origin on POST). */
function isSameSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

function hashedIp(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  return createHash("sha256").update(ip).digest("hex");
}

export async function GET() {
  try {
    return json({ count: await redis.pfcount(KEY) });
  } catch {
    return json({ error: "unavailable" }, 500);
  }
}

export async function POST(request: Request) {
  if (!isSameSite(request)) {
    return json({ error: "forbidden" }, 403);
  }
  let id: unknown;
  try {
    ({ id } = await request.json());
  } catch {
    return json({ error: "invalid body" }, 400);
  }
  if (typeof id !== "string" || !UUID_RE.test(id)) {
    return json({ error: "invalid id" }, 400);
  }
  try {
    // One counted visit per IP per day, so scripted requests with fresh IDs can't inflate the count.
    const firstToday = await redis.set(`portfolio:ip:${hashedIp(request)}`, 1, {
      nx: true,
      ex: IP_TTL_SECONDS,
    });
    if (firstToday) await redis.pfadd(KEY, id);
    return json({ count: await redis.pfcount(KEY) });
  } catch {
    return json({ error: "unavailable" }, 500);
  }
}
