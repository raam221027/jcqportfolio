import { useEffect, useState } from "react";

const OWNER_FLAG = "jq-owner";
const VISITOR_ID = "jq-visitor-id";

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage unavailable (private mode, blocked site data)
  }
}

/** Marks this browser as the owner if the URL's `?owner=<key>` is confirmed by the server. */
async function consumeOwnerParam(signal: AbortSignal) {
  const url = new URL(window.location.href);
  const key = url.searchParams.get("owner");
  if (key === null) return;
  url.searchParams.delete("owner");
  history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  try {
    const res = await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
      signal,
    });
    if (res.ok) safeSet(OWNER_FLAG, "1");
  } catch {
    // network error or aborted; leave the flag unset
  }
}

function isExcluded() {
  const host = window.location.hostname;
  return (
    safeGet(OWNER_FLAG) === "1" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    navigator.webdriver
  );
}

function getVisitorId(): string {
  const existing = safeGet(VISITOR_ID);
  if (existing) return existing;
  const id = crypto.randomUUID();
  safeSet(VISITOR_ID, id);
  return id;
}

/**
 * Unique-visitor count; records this visit unless the viewer is the owner.
 * `count` is `null` while loading or on failure; `isOwner` is true on browsers flagged via the owner link.
 */
export function useVisitorCount() {
  const [count, setCount] = useState<number | null>(null);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    // Resolve the owner link first so the owner's own visit is never counted.
    consumeOwnerParam(controller.signal)
      .then(() => {
        setIsOwner(safeGet(OWNER_FLAG) === "1");
        const init: RequestInit = isExcluded()
          ? { method: "GET" }
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: getVisitorId() }),
            };
        return fetch("/api/visits", { ...init, signal: controller.signal });
      })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: unknown } | null) => {
        if (typeof data?.count === "number") setCount(data.count);
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return { count, isOwner };
}
