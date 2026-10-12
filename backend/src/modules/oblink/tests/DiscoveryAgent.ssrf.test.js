const test = require("node:test");
const assert = require("node:assert");
const { isSafeUrl } = require("../utils/ssrf");
const DiscoveryAgent = require("../agents/DiscoveryAgent");

test("SSRF: isSafeUrl validation", (t) => {
  const unsafeUrls = [
    "http://localhost",
    "http://127.0.0.1",
    "http://169.254.169.254",
    "http://192.168.1.1",
    "http://10.0.0.1",
    "http://172.16.0.1",
    "http://[::1]",
    "http://internal-server",
    "ftp://example.com", // unsupported protocol
    "http://0.0.0.0",
    "not-a-valid-url",
  ];

  const safeUrls = [
    "https://example.com",
    "http://example.com/path",
    "https://api.github.com/v3",
  ];

  unsafeUrls.forEach((url) => {
    assert.strictEqual(
      isSafeUrl(url),
      false,
      `Should reject unsafe URL: ${url}`,
    );
  });

  safeUrls.forEach((url) => {
    assert.strictEqual(isSafeUrl(url), true, `Should accept safe URL: ${url}`);
  });
});

test("SSRF: DiscoveryAgent does not insert unsafe URLs into the database", async (t) => {
  // We can intercept console.warn to verify that URLs were skipped
  const originalWarn = console.warn;
  const warnings = [];
  console.warn = (msg) => warnings.push(msg);

  try {
    const agent = new DiscoveryAgent({ searchProvider: "MOCK" });

    // Override MOCK response to include unsafe URLs
    agent._discoverSerper = async () => []; // not used in mock normally, but let's override MOCK directly

    // Actually MOCK mode returns hardcoded URLs in discover().
    // We can temporarily replace agent.searchProvider = "TEST" and mock _discoverSerper,
    // wait, if searchProvider is "SERPER", it calls _discoverSerper.
    agent.searchProvider = "SERPER";
    agent._discoverSerper = async () => [
      "http://localhost/admin",
      "http://127.0.0.1/dashboard",
      "http://169.254.169.254/latest/meta-data",
      "http://[::1]/",
      "http://internal-server/",
      "ftp://example.com/",
      "not-a-valid-url",
    ];

    const newTargets = await agent.discover("test query", "test topic");

    // None of the URLs should have been passed to Prisma because they are all unsafe.
    // If they were, newTargets would either contain them or throw a Prisma connection error.
    assert.strictEqual(
      newTargets.length,
      0,
      "No targets should be inserted because they are all unsafe",
    );

    // Verify that warnings were logged for each unsafe URL
    assert.ok(
      warnings.some((w) => w.includes("http://localhost")),
      "Should warn about localhost",
    );
    assert.ok(
      warnings.some((w) => w.includes("http://127.0.0.1")),
      "Should warn about 127.0.0.1",
    );
    assert.ok(
      warnings.some((w) => w.includes("http://169.254.169.254")),
      "Should warn about 169.254.169.254",
    );
    assert.ok(
      warnings.some((w) => w.includes("http://[::1]")),
      "Should warn about [::1]",
    );
    assert.ok(
      warnings.some((w) => w.includes("http://internal-server")),
      "Should warn about internal-server",
    );
    assert.ok(
      warnings.some((w) => w.includes("ftp://example.com")),
      "Should warn about ftp",
    );
  } finally {
    console.warn = originalWarn; // restore
  }
});
