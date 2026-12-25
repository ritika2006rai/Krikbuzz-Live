import test from "node:test";
import assert from "node:assert/strict";

const BASE_URL = "http://localhost:3000";

// Test 1: Health API
test("Health API works", async () => {

    const res = await fetch(`${BASE_URL}/api/health`);
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.equal(data.status, "ok");
});

// Test 2: All matches
test("Get all matches", async () => {

    const res = await fetch(`${BASE_URL}/api/matches`);
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(data.matches));
});

// Test 3: Demo match
test("Demo match exists", async () => {

    const res = await fetch(`${BASE_URL}/api/matches/demo`);
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.equal(data.match.matchId, "demo");
});

// Test 4: Invalid match
test("Invalid match returns 404", async () => {

    const res = await fetch(`${BASE_URL}/api/matches/unknown`);

    assert.equal(res.status, 404);
});

// Test 5: Ball sequence validation
test("Negative sequence is rejected", async () => {

    const res = await fetch(
        `${BASE_URL}/api/matches/demo/balls?since=-1`
    );

    assert.equal(res.status, 400);
});

// Test 6: Authentication protection
test("Profile requires JWT token", async () => {

    const res = await fetch(`${BASE_URL}/api/auth/me`);

    assert.equal(res.status, 401);
});

// Test 7: Admin protection
test("Simulation requires authentication", async () => {

    const res = await fetch(
        `${BASE_URL}/api/matches/demo/simulate`,
        { method: "POST" }
    );

    assert.equal(res.status, 401);
});

// Test 8: Chat protection
test("Chat requires authentication", async () => {

    const res = await fetch(`${BASE_URL}/api/matches/demo/chat`);

    assert.equal(res.status, 401);
});

// Test 9: AI assistant protection
test("AI assistant requires authentication", async () => {

    const res = await fetch(
        `${BASE_URL}/api/matches/demo/ask`,
        { method: "POST" }
    );

    assert.equal(res.status, 401);
});