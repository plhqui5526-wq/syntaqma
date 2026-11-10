import samples from "../../../../api/database/cdm-b1/browser-contracts.json";
import { describe, it, expect, vi, afterEach } from "vitest";
import { accountApi } from "./api";
import { request } from "../../shared/api/request";
import { topicOptions } from "../onboarding/model/survey-options";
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
  it("keeps all eight frontend topic codes and labels consistent with the migrated database", () => {
    const actual = topicOptions
      .map((t) => ({ maChuDe: t.value, tenChuDe: t.label }))
      .sort((a, b) => a.maChuDe.localeCompare(b.maChuDe));
    expect(samples.catalogue).toEqual(actual);
    expect(samples.authenticated.user.survey.topics).toEqual([
      "HocTap",
      "CongNghe",
    ]);
  });
  it("still rejects an unknown topic in a malformed session response", async () => {
    const invalid = structuredClone(samples.authenticated);
    invalid.user.survey.topics = ["unknown"];
    vi.mocked(request).mockResolvedValueOnce(invalid);
    await expect(accountApi.session()).rejects.toThrow();
  });
});
