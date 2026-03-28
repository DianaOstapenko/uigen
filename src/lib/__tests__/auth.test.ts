// @vitest-environment node
import { test, expect, vi, beforeEach } from "vitest";
import { jwtVerify } from "jose";

vi.mock("server-only", () => ({}));

const mockCookieSet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({ set: mockCookieSet }),
}));

beforeEach(() => {
  mockCookieSet.mockClear();
});

async function getSetCallArgs() {
  const [name, token, options] = mockCookieSet.mock.calls[0];
  return { name, token, options };
}

test("sets a cookie named auth-token", async () => {
  const { createSession } = await import("@/lib/auth");
  await createSession("user-1", "test@example.com");

  const { name } = await getSetCallArgs();
  expect(name).toBe("auth-token");
});

test("cookie is httpOnly with path / and sameSite lax", async () => {
  const { createSession } = await import("@/lib/auth");
  await createSession("user-1", "test@example.com");

  const { options } = await getSetCallArgs();
  expect(options.httpOnly).toBe(true);
  expect(options.path).toBe("/");
  expect(options.sameSite).toBe("lax");
});

test("cookie expires approximately 7 days from now", async () => {
  const before = Date.now();
  const { createSession } = await import("@/lib/auth");
  await createSession("user-1", "test@example.com");
  const after = Date.now();

  const { options } = await getSetCallArgs();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const expiresMs = options.expires.getTime();

  expect(expiresMs).toBeGreaterThanOrEqual(before + sevenDaysMs - 1000);
  expect(expiresMs).toBeLessThanOrEqual(after + sevenDaysMs + 1000);
});

test("cookie value is a valid JWT containing userId and email", async () => {
  const { createSession } = await import("@/lib/auth");
  await createSession("user-42", "alice@example.com");

  const { token } = await getSetCallArgs();
  const secret = new TextEncoder().encode(
    process.env.JWT_SECRET || "development-secret-key"
  );
  const { payload } = await jwtVerify(token, secret);

  expect(payload.userId).toBe("user-42");
  expect(payload.email).toBe("alice@example.com");
});

test("cookie secure flag is false outside production", async () => {
  vi.stubEnv("NODE_ENV", "test");
  const { createSession } = await import("@/lib/auth");
  await createSession("user-1", "test@example.com");

  const { options } = await getSetCallArgs();
  expect(options.secure).toBe(false);
  vi.unstubAllEnvs();
});

test("cookie secure flag is true in production", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const { createSession } = await import("@/lib/auth");
  await createSession("user-1", "test@example.com");

  const { options } = await getSetCallArgs();
  expect(options.secure).toBe(true);
  vi.unstubAllEnvs();
});
