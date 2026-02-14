import "https://deno.land/std@0.224.0/dotenv/load.ts";

const SUPABASE_URL = Deno.env.get("VITE_SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("VITE_SUPABASE_PUBLISHABLE_KEY")!;

const functionUrl = `${SUPABASE_URL}/functions/v1/audit-readiness`;

Deno.test("audit-readiness: rejects unauthenticated requests", async () => {
  const response = await fetch(functionUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "scan" }),
  });
  const body = await response.text();
  // Should fail without auth
  if (response.status !== 401 && response.status !== 500) {
    throw new Error(`Expected 401 or 500, got ${response.status}: ${body}`);
  }
});

Deno.test("audit-readiness: rejects invalid action", async () => {
  const response = await fetch(functionUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ action: "invalid_action" }),
  });
  const body = await response.text();
  // Should return error for invalid action (400 or 500 depending on auth)
  if (response.status === 200) {
    throw new Error(`Expected error status, got 200: ${body}`);
  }
  await response.text().catch(() => {}); // consume body
});

Deno.test("audit-readiness: check_record requires source and recordId", async () => {
  const response = await fetch(functionUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ action: "check_record" }),
  });
  const body = await response.json();
  // Should fail since no source/recordId provided (may be 400 or auth error)
  if (response.status === 200 && !body.error) {
    throw new Error("Expected error for missing source/recordId");
  }
});

Deno.test("audit-readiness: handles OPTIONS for CORS", async () => {
  const response = await fetch(functionUrl, { method: "OPTIONS" });
  await response.text();
  if (response.status !== 200 && response.status !== 204) {
    throw new Error(`Expected 200/204 for OPTIONS, got ${response.status}`);
  }
  const allowHeaders = response.headers.get("access-control-allow-headers");
  if (!allowHeaders || !allowHeaders.includes("content-type")) {
    throw new Error("Missing CORS headers");
  }
});
