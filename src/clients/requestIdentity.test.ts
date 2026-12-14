import { isBlockedByChallenge, USER_AGENT } from "./requestIdentity";

describe("USER_AGENT", () => {
  test("names the service and a contact page instead of a browser", () => {
    expect(USER_AGENT).toMatch(/^SchafeVormFenster-Sitzungskalender\/\d/);
    expect(USER_AGENT).toContain("+https://schafe-vorm-fenster.de");
    expect(USER_AGENT).not.toMatch(/Mozilla|Chrome|Safari/);
  });
});

describe("isBlockedByChallenge", () => {
  test("detects a Cloudflare challenge", () => {
    expect(
      isBlockedByChallenge({
        response: { status: 403, headers: { "cf-mitigated": "challenge" } },
      })
    ).toBe(true);
  });

  test.each([
    ["other 403 responses", { response: { status: 403, headers: {} } }],
    ["network errors", new Error("socket hang up")],
    ["missing errors", undefined],
  ])("ignores %s", (_name, error) => {
    expect(isBlockedByChallenge(error)).toBe(false);
  });
});
