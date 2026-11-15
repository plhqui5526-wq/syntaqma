import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { AccountContext } from "../account/AccountContext";
import { LessonPage } from "./LessonPage";
import { CatalogPage } from "./CatalogPage";
import { learningApi } from "./api";
import type { Lesson, Progress } from "./api";
const context = {
  session: {
    status: "authenticated" as const,
    user: {
      id: "alice",
      displayName: "Test",
      email: "alice@example.test",
      roles: ["NguoiHoc"],
      permissions: ["HOC_KHOA_HOC"],
    },
  },
  loading: false,
  error: "",
  refresh: vi.fn(),
  acceptSession: vi.fn(),
};
const lesson: Lesson = {
  id: "content:lesson",
  title: "Test",
  number: "1.1",
  courseId: "content:course",
  courseTitle: "Writing",
  unitId: "unit",
  unitTitle: "Unit",
  unitNumber: 1,
  contentVersion: "content:lesson",
  notes: "",
  centralText: { title: "", sentences: [], notes: [] },
  activities: [
    { id: "content:q", title: "Fill", kind: "fill", prompt: "A ___" },
  ],
  identity: {
    format: "pk",
    lesson: { id: "content:lesson", legacyId: "old" },
    course: { id: "content:course", legacyId: "writing-1" },
    legacyVersion: "v1",
    activities: [{ id: "content:q", legacyId: "q" }],
  },
};
const progress: Progress = {
  revision: 2,
  contentVersion: lesson.contentVersion,
  currentActivityId: "content:q",
  completedActivityIds: [],
  answers: {},
  completed: false,
  queueOrder: ["content:q"],
  readingPositions: {},
  navigationHistory: [],
  awaitingContinue: false,
};
function mount(path: string) {
  const router = createMemoryRouter(
    [
      { path: "/learn/lessons/:id", element: <LessonPage /> },
      { path: "/learn", element: <CatalogPage /> },
    ],
    { initialEntries: [path] },
  );
  render(
    <AccountContext.Provider value={context}>
      <RouterProvider router={router} />
    </AccountContext.Provider>,
  );
  return router;
}
beforeEach(() => {
  sessionStorage.clear();
  vi.spyOn(learningApi, "lesson").mockResolvedValue(structuredClone(lesson));
  vi.spyOn(learningApi, "open").mockResolvedValue(structuredClone(progress));
});
afterEach(() => vi.restoreAllMocks());
it("keeps live catalogue choices available with a stale course URL", async () => {
  vi.spyOn(learningApi, "catalog").mockResolvedValue({
    courses: [{
      id: "current",
      title: "Khóa còn mở",
      availability: "available",
      units: [],
    }],
  });
  const router = mount("/learn?course=obsolete&mode=keep#return");
  const course = await screen.findByRole("button", { name: "Khóa còn mở" });
  expect(screen.getByText(/Khóa trong đường dẫn không còn/)).toBeInTheDocument();
  expect(sessionStorage.getItem("syntaqma:last-course:alice:study")).toBeNull();
  fireEvent.click(course);
  await waitFor(() => expect(router.state.location.search).toContain("course=current"));
  expect(router.state.location.search).toContain("mode=keep");
  expect(router.state.location.hash).toBe("#return");
});
it("restores a remembered legacy course without erasing query/hash", async () => {
  sessionStorage.setItem("syntaqma:last-course:alice:study", "writing-1");
  vi.spyOn(learningApi, "catalog").mockResolvedValue({
    courses: [
      {
        id: "content:course",
        legacyId: "writing-1",
        title: "Writing",
        availability: "coming-soon",
        units: [],
      },
    ],
  });
  const router = mount("/learn?mode=keep#remembered");
  await waitFor(() =>
    expect(
      new URLSearchParams(router.state.location.search).get("course"),
    ).toBe("content:course"),
  );
  expect(router.state.location.search).toContain("mode=keep");
  expect(router.state.location.hash).toBe("#remembered");
});
it("handles the compatible B1 catalog after rollback with a PK course query", async () => {
  vi.spyOn(learningApi, "catalog").mockResolvedValue({
    courses: [
      {
        id: "writing-1",
        canonicalId: "content:course",
        title: "Writing",
        availability: "coming-soon",
        units: [],
      },
    ],
  });
  const router = mount("/learn?course=content%3Acourse&mode=keep#rollback");
  await waitFor(() =>
    expect(
      new URLSearchParams(router.state.location.search).get("course"),
    ).toBe("writing-1"),
  );
  expect(router.state.location.search).toContain("mode=keep");
  expect(router.state.location.hash).toBe("#rollback");
});
it("redirects a legacy lesson/course URL, preserving other query/hash and typed draft", async () => {
  const key = "syntaqma:learning-draft:alice:old",
    raw = JSON.stringify({ version: "v1", drafts: { q: "from" } });
  sessionStorage.setItem(key, raw);
  const router = mount(
    "/learn/lessons/old?course=writing-1&mode=text#fragment",
  );
  await waitFor(() =>
    expect(router.state.location.pathname).toBe(
      "/learn/lessons/content%3Alesson",
    ),
  );
  expect(new URLSearchParams(router.state.location.search).get("course")).toBe(
    "content:course",
  );
  expect(router.state.location.search).toContain("mode=text");
  expect(router.state.location.hash).toBe("#fragment");
  expect(await screen.findByLabelText("Phần điền vào chỗ trống")).toHaveValue(
    "from",
  );
  expect(sessionStorage.getItem(key)).toBe(raw);
});
it("normalizes the course query without reopening progress for the same lesson", async () => {
  const router = mount("/learn/lessons/content%3Alesson?course=writing-1");
  await waitFor(() =>
    expect(new URLSearchParams(router.state.location.search).get("course")).toBe(
      "content:course",
    ),
  );
  expect(learningApi.lesson).toHaveBeenCalledTimes(1);
  expect(learningApi.open).toHaveBeenCalledTimes(1);
});
it("keeps an incompatible backup even after the learner types another value", async () => {
  const key = "syntaqma:learning-draft:alice:old",
    raw = JSON.stringify({ version: "different", drafts: { q: "old answer" } });
  sessionStorage.setItem(key, raw);
  mount("/learn/lessons/old");
  const input = await screen.findByLabelText("Phần điền vào chỗ trống");
  fireEvent.change(input, { target: { value: "new local answer" } });
  expect(sessionStorage.getItem(key)).toBe(raw);
  expect(
    sessionStorage.getItem(
      "syntaqma:learning-draft:v2:alice:study:content:lesson",
    ),
  ).toBeNull();
});
it("maps a legacy course selection while preserving the rest of the URL", async () => {
  vi.spyOn(learningApi, "catalog").mockResolvedValue({
    courses: [
      {
        id: "content:course",
        legacyId: "writing-1",
        title: "Writing",
        availability: "coming-soon",
        units: [],
      },
    ],
  });
  const router = mount("/learn?course=writing-1&mode=keep#saved");
  await waitFor(() =>
    expect(
      new URLSearchParams(router.state.location.search).get("course"),
    ).toBe("content:course"),
  );
  expect(router.state.location.search).toContain("mode=keep");
  expect(router.state.location.hash).toBe("#saved");
});
