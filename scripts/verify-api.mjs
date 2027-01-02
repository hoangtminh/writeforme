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
  const { expectJson = true, ...fetchOptions } = options;
  const res = await fetch(`${BASE_URL}${path}`, fetchOptions);
  const text = await res.text();
  let json = null;
  if (expectJson) {
    try {
      json = JSON.parse(text);
    } catch (err) {
      if (res.status >= 200 && res.status < 300) {
        throw new Error(`Non-JSON ${res.status} response from ${path}: ${text.slice(0, 200)} (${err.message})`);
      }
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

  // 4. Visitor creates a PRIVATE question -> isolated from others, visible to sender via cookie & secret link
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
  assert.ok(createPriv.json.accessToken, "Private question must return one-time accessToken");
  assert.equal(
    createPriv.json.secretPath,
    `/secret/${createPriv.json.accessToken}`,
    "Private question must return matching secretPath"
  );
  assert.equal(createPriv.json.question?.isOwnPrivate, true);
  assert.equal(createPriv.json.question?.authorName, undefined);

  const senderSetCookie = createPriv.headers.get("set-cookie");
  assert.ok(
    senderSetCookie && senderSetCookie.includes("yeq_sender_session="),
    "Creating a private question must set HttpOnly yeq_sender_session cookie"
  );
  const senderCookieHeader = senderSetCookie.split(";")[0];
  const accessToken = createPriv.json.accessToken;
  const privId = createPriv.json.question.id;

  // Other visitor (no cookie) must NEVER see the private question
  const pubCheckPriv = await req("/api/questions");
  assert.ok(
    !pubCheckPriv.json.questions.some((q) => q.content.includes(markerPriv)),
    "PRIVATE question must NEVER appear in unauthenticated GET /api/questions"
  );

  // Other visitor (different bogus sender cookie) must NEVER see the private question
  const otherSenderCheck = await req("/api/questions", {
    headers: { Cookie: "yeq_sender_session=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" },
  });
  assert.ok(
    !otherSenderCheck.json.questions.some((q) => q.content.includes(markerPriv)),
    "PRIVATE question must NEVER leak to a different sender session cookie"
  );

  // Original sender (with HttpOnly cookie) DOES see their own private question
  const ownerCheck = await req("/api/questions", {
    headers: { Cookie: senderCookieHeader },
  });
  assert.equal(ownerCheck.status, 200);
  const cacheControl = ownerCheck.headers.get("cache-control") || "";
  assert.ok(
    cacheControl.includes("no-store") && cacheControl.includes("private"),
    "GET /api/questions must send private no-store cache headers"
  );
  const ownerPrivItem = ownerCheck.json.questions.find((q) => q.id === privId);
  assert.ok(ownerPrivItem, "Original sender must see their own private question via cookie");
  assert.equal(ownerPrivItem.isOwnPrivate, true);
  assert.equal(ownerPrivItem.authorName, undefined);
  assert.equal(ownerPrivItem.visibility, undefined);

  // Secret lookup API rejects invalid token and resolves both raw token & full URL without any cookie
  const badSecret = await req("/api/questions/secret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: "invalid_token_value_123456789012345" }),
  });
  assert.equal(badSecret.status, 404, "Invalid secret token must return 404");

  const secretByToken = await req("/api/questions/secret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: accessToken }),
  });
  assert.equal(secretByToken.status, 200, "Valid raw accessToken must resolve private question");
  assert.equal(secretByToken.json.question.id, privId);
  assert.equal(secretByToken.json.question.isOwnPrivate, true);

  const secretByUrl = await req("/api/questions/secret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: `${BASE_URL}/secret/${accessToken}` }),
  });
  assert.equal(secretByUrl.status, 200, "Valid full secret URL must resolve private question");
  assert.equal(secretByUrl.json.question.id, privId);

  // Dedicated magic link page /secret/[token] renders question content
  const secretPageRes = await req(`/secret/${accessToken}`, { expectJson: false });
  assert.equal(secretPageRes.status, 200);
  assert.ok(
    secretPageRes.text.includes(markerPriv),
    "Secret magic link page must render the private question content"
  );
  console.log("  [PASS] 4. Private question isolated from others, accessible via sender cookie & secret link");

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

  // Answer private question -> visible to original sender (cookie) & secret link, still hidden from others
  const privAnswerText = "Đây là câu trả lời riêng tư từ chủ trang!";
  const answerPrivRes = await req(`/api/admin/questions/${privId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify({ answer: privAnswerText }),
  });
  assert.equal(answerPrivRes.status, 200);

  const ownerWithAnswer = await req("/api/questions", {
    headers: { Cookie: senderCookieHeader },
  });
  assert.equal(
    ownerWithAnswer.json.questions.find((q) => q.id === privId)?.answer,
    privAnswerText,
    "Original sender must see admin answer via sender cookie"
  );

  const secretWithAnswer = await req("/api/questions/secret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: accessToken }),
  });
  assert.equal(
    secretWithAnswer.json.question.answer,
    privAnswerText,
    "Secret lookup must return admin answer"
  );

  // Hide private question -> disappears from sender cookie and secret lookup
  const hidePrivRes = await req(`/api/admin/questions/${privId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify({ isHidden: true }),
  });
  assert.equal(hidePrivRes.status, 200);

  const ownerAfterHide = await req("/api/questions", {
    headers: { Cookie: senderCookieHeader },
  });
  assert.ok(
    !ownerAfterHide.json.questions.some((q) => q.id === privId),
    "Hidden private question must disappear from sender cookie view"
  );

  const secretAfterHide = await req("/api/questions/secret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: accessToken }),
  });
  assert.equal(
    secretAfterHide.status,
    404,
    "Hidden private question must return 404 on secret lookup"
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

  console.log("  [PASS] 6. Admin read/answer/hide/delete & private reply/hide isolation all verified");
  console.log("ALL API SECURITY & FUNCTIONAL TESTS PASSED!");
}

run().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
