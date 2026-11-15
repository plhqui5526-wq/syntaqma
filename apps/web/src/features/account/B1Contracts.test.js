import samples from "../../../../api/database/cdm-b1/browser-contracts.json";
import { describe, it, expect, vi, afterEach } from "vitest";
import { accountApi } from "./api";
import { request } from "../../shared/api/request";
vi.mock("../../shared/api/request", () => ({ request: vi.fn() }));

// These synthetic responses are recorded by the real B1 HTTP integration run.
describe("B1 real response compatibility with the existing frontend client", () => {
  afterEach(() => vi.resetAllMocks());
  it("parses the actual registration, login, restored session and logout responses with existing Zod contracts", async () => {
    expect(samples.syntheticOnly).toBe(true);
    vi.mocked(request).mockResolvedValueOnce(samples.registration);
    await expect(
      accountApi.register({
        displayName: "Test",
        email: "fixture@example.test",
        password: "not sent to a real server",
      }),
    ).resolves.toEqual(samples.registration);
    vi.mocked(request).mockResolvedValueOnce(samples.authenticated);
    await expect(
      accountApi.login("fixture@example.test", "not sent"),
    ).resolves.toEqual(samples.authenticated);
    vi.mocked(request).mockResolvedValueOnce(samples.authenticated);
    await expect(accountApi.session()).resolves.toEqual(samples.authenticated);
    vi.mocked(request).mockResolvedValueOnce(samples.loggedOut);
    await expect(accountApi.session()).resolves.toEqual(samples.loggedOut);
  });
  it("parses migrated catalogue rows from the API and preserves legacy selection codes", async () => {
    const topics = samples.catalogue.map(({ maChuDe, tenChuDe }) => ({
      code: maChuDe,
      name: tenChuDe,
    }));
    vi.mocked(request).mockResolvedValueOnce({ topics });
    await expect(accountApi.topics()).resolves.toEqual(topics);
    expect(request).toHaveBeenCalledWith("/api/auth/topics");
    expect(samples.authenticated.user.survey.topics).toEqual([
      "HocTap",
      "CongNghe",
    ]);
  });
  it("rejects malformed topic values without a hardcoded allowlist", async () => {
    const invalid = structuredClone(samples.authenticated);
    invalid.user.survey.topics = [12];
    vi.mocked(request).mockResolvedValueOnce(invalid);
    await expect(accountApi.session()).rejects.toThrow();
  });
});
