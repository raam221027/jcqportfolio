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

/** Marks this browser as the owner if the URL carries `?owner=<VITE_OWNER_KEY>`. */
function consumeOwnerParam() {
  const url = new URL(window.location.href);
  const key = url.searchParams.get("owner");
  if (key === null) return;
  const ownerKey = import.meta.env.VITE_OWNER_KEY;
  if (ownerKey && key === ownerKey) safeSet(OWNER_FLAG, "1");
  url.searchParams.delete("owner");
  history.replaceState(history.state, "", url.pathname + url.search + url.hash);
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

/** Unique-visitor count; records this visit unless the viewer is the owner. `null` while loading or on failure. */
export function useVisitorCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    consumeOwnerParam();
    const controller = new AbortController();
    const init: RequestInit = isExcluded()
      ? { method: "GET" }
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: getVisitorId() }),
        };

    fetch("/api/visits", { ...init, signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: unknown } | null) => {
        if (typeof data?.count === "number") setCount(data.count);
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return count;
}
