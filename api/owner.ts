import { timingSafeEqual } from "node:crypto";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function matches(candidate: string, secret: string) {
  const a = Buffer.from(candidate);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Confirms the owner key so the client can flag its browser as excluded from the count. */
export async function POST(request: Request) {
  const secret = process.env.OWNER_KEY;
  let key: unknown;
  try {
    ({ key } = await request.json());
  } catch {
    return json({ ok: false }, 400);
  }
  if (!secret || typeof key !== "string" || !matches(key, secret)) {
    return json({ ok: false }, 403);
  }
  return json({ ok: true });
}
