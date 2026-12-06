import { Redis } from "@upstash/redis";

const KEY = "portfolio:visitors";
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

export async function GET() {
  try {
    return json({ count: await redis.pfcount(KEY) });
  } catch {
    return json({ error: "unavailable" }, 500);
  }
}

export async function POST(request: Request) {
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
    await redis.pfadd(KEY, id);
    return json({ count: await redis.pfcount(KEY) });
  } catch {
    return json({ error: "unavailable" }, 500);
  }
}
