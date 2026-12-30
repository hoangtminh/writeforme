#!/usr/bin/env node
/**
 * Integration & security verification script for YEQ Temple Q&A API.
 * Tests public/private visibility isolation, admin auth, answering, hiding, and deleting.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function loadEnvPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  try {
    const envText = fs.readFileSync(path.resolve(process.cwd(), ".env"), "utf8");
    const match = envText.match(/^ADMIN_PASSWORD=(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, "");
  } catch {}
  throw new Error("ADMIN_PASSWORD env var (or .env file) is required to run verify-api.");
}

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";
const ADMIN_PASSWORD = loadEnvPassword();

async function req(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (err) {
    if (res.status >= 200 && res.status < 300) {
      throw new Error(`Non-JSON ${res.status} response from ${path}: ${text.slice(0, 200)} (${err.message})`);
    }
  }
  return { status: res.status, headers: res.headers, json, text };
}

async function run() {
  console.log(`Running API security & flow checks against ${BASE_URL}...`);

  // 1. Unauthenticated GET /api/questions must only return PUBLIC & non-hidden
  const pubRes = await req("/api/questions");
  assert.equal(pubRes.status, 200, "GET /api/questions should return 200");
  assert.ok(Array.isArray(pubRes.json.questions), "questions should be array");
  for (const q of pubRes.json.questions) {
    assert.ok(
      !q.content.includes("[Câu hỏi riêng tư]"),
      "Public endpoint must never leak seeded private questions"
    );
    assert.equal(
      q.visibility,
      undefined,
      "Public payload should not expose internal visibility metadata"
    );
    assert.equal(
      q.authorName,
      undefined,
      "Public payload must not expose sender authorName"
    );
  }
  console.log("  [PASS] 1. Public GET /api/questions returns only public plaques");

  // 2. Unauthenticated Admin endpoints must reject with 401
  const unauthAdmin = await req("/api/admin/questions");
  assert.equal(unauthAdmin.status, 401, "Unauthenticated GET /api/admin/questions must return 401");

  const unauthPatch = await req("/api/admin/questions/fake-id", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answer: "hack" }),
  });
  assert.equal(unauthPatch.status, 401, "Unauthenticated PATCH must return 401");

  const unauthDel = await req("/api/admin/questions/fake-id", {
    method: "DELETE",
  });
  assert.equal(unauthDel.status, 401, "Unauthenticated DELETE must return 401");
  console.log("  [PASS] 2. Unauthenticated admin requests blocked with 401");

  // 3. Visitor creates a PUBLIC question -> appears immediately in GET /api/questions
  const markerPub = `VERIFY_PUBLIC_${Date.now()}`;
  const createPub = await req("/api/questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      authorName: "Khách kiểm thử",
      content: `Câu hỏi công khai ${markerPub}`,
      visibility: "PUBLIC",
      cardTheme: "mai",
    }),
  });
  assert.equal(createPub.status, 201);
  const pubId = createPub.json.question.id;
  assert.ok(pubId, "Created public question must return id");

  const pubAfter = await req("/api/questions");
  assert.ok(
    pubAfter.json.questions.some((q) => q.id === pubId),
    "Newly created PUBLIC question must appear immediately on public board"
  );
  console.log("  [PASS] 3. Public question appears immediately on board");

  // 4. Visitor creates a PRIVATE question -> NEVER appears in GET /api/questions
  const markerPriv = `VERIFY_PRIVATE_${Date.now()}`;
  const createPriv = await req("/api/questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      authorName: "Người bí mật",
      content: `Câu hỏi riêng tư ${markerPriv}`,
      visibility: "PRIVATE",
      cardTheme: "crimson",
    }),
  });
  assert.equal(createPriv.status, 201);
  assert.equal(createPriv.json.visibility, "PRIVATE");

  const pubCheckPriv = await req("/api/questions");
  assert.ok(
    !pubCheckPriv.json.questions.some((q) => q.content.includes(markerPriv)),
    "PRIVATE question must NEVER appear in public GET /api/questions"
  );
  console.log("  [PASS] 4. Private question isolated from public API");

  // 5. Admin login wrong password -> 401; right password -> 200 + session cookie
  const badLogin = await req("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: "wrong-password-123" }),
  });
  assert.equal(badLogin.status, 401, "Wrong admin password must return 401");

  const goodLogin = await req("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: ADMIN_PASSWORD }),
  });
  assert.equal(goodLogin.status, 200, "Correct admin password must return 200");
  const setCookie = goodLogin.headers.get("set-cookie");
  assert.ok(setCookie && setCookie.includes("yeq_admin_session="), "Must issue HttpOnly session cookie");
  const cookieHeader = setCookie.split(";")[0];
  console.log("  [PASS] 5. Admin login rejects wrong password and issues cookie on valid password");

  // 6. Admin sees BOTH public and private questions, answers, hides, and cleans up test rows
  const adminList = await req("/api/admin/questions", {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(adminList.status, 200);
  const foundPub = adminList.json.questions.find((q) => q.id === pubId);
  const foundPriv = adminList.json.questions.find((q) =>
    q.content.includes(markerPriv)
  );
  assert.ok(foundPub, "Admin must see newly created public question");
  assert.ok(foundPriv, "Admin must see newly created private question");

  // Answer public question
  const answerRes = await req(`/api/admin/questions/${pubId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify({ answer: "Cảm ơn bạn đã ghé bảng thiệp!" }),
  });
  assert.equal(answerRes.status, 200);
  assert.equal(answerRes.json.question.answer, "Cảm ơn bạn đã ghé bảng thiệp!");

  // Verify visitor sees the answer on public board
  const pubWithAnswer = await req("/api/questions");
  const pubItem = pubWithAnswer.json.questions.find((q) => q.id === pubId);
  assert.equal(pubItem.answer, "Cảm ơn bạn đã ghé bảng thiệp!");

  // Hide public question -> disappears from public GET
  const hideRes = await req(`/api/admin/questions/${pubId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify({ isHidden: true }),
  });
  assert.equal(hideRes.status, 200);
  assert.equal(hideRes.json.question.isHidden, true);

  const pubAfterHide = await req("/api/questions");
  assert.ok(
    !pubAfterHide.json.questions.some((q) => q.id === pubId),
    "Hidden question must disappear from public API"
  );

  // Clean up both test questions via DELETE
  const delPub = await req(`/api/admin/questions/${pubId}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert.equal(delPub.status, 200);

  const delPriv = await req(`/api/admin/questions/${foundPriv.id}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert.equal(delPriv.status, 200);

  console.log("  [PASS] 6. Admin read/answer/hide/delete & cleanup all verified");
  console.log("ALL API SECURITY & FUNCTIONAL TESTS PASSED!");
}

run().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
