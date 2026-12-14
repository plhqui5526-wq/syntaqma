import { spaceQuery } from "../learning/learning-space";
import type { LearningSpace } from "../learning/learning-space";
import { z } from "zod";
import { request } from "../../shared/api/request";

const alias = z.object({ id: z.string(), legacyId: z.string() });
const identity = z.object({
  format: z.enum(["pk", "legacy"]),
  lesson: alias,
  course: alias,
  legacyVersion: z.string(),
  activities: z.array(alias),
});
const option = z.object({ id: z.string(), text: z.string() });
const centralText = z.object({
  title: z.string(),
  sentences: z.array(z.object({ number: z.number(), text: z.string() })),
  notes: z.array(z.string()),
});
const activity = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(["reading", "choice", "identify", "fill", "correct", "order"]),
  prompt: z.string().optional(),
  paragraphs: z.array(z.string()).optional(),
  markupVersion: z.literal(1).optional(),
  pages: z.array(z.string()).optional(),
  references: z.array(z.number()).optional(),
  options: z.array(option).optional(),
  groups: z.array(option).optional(),
});
const lesson = z.object({
  identity: identity.optional(),
  space: z.enum(["study", "practice"]).optional(),
  id: z.string(),
  title: z.string(),
  number: z.string(),
  courseId: z.string(),
  unitId: z.string(),
  courseTitle: z.string(),
  unitTitle: z.string(),
  unitNumber: z.number(),
  contentVersion: z.string(),
  notes: z.string(),
  centralText,
  activities: z.array(activity).min(1),
});
export const heartStatus = z.object({
  remaining: z.number().int().nonnegative(),
  capacity: z.number().int().positive(),
  nextRecoveryAt: z.number().int().nullable(),
  serverNow: z.number().int(),
});
export type HeartStatus = z.infer<typeof heartStatus>;

const heartsResponse = z.object({ hearts: heartStatus.nullable() });
const progress = z.object({
  hearts: heartStatus.optional(),
  revision: z.number(),
  contentVersion: z.string(),
  currentActivityId: z.string(),
  completedActivityIds: z.array(z.string()),
  completed: z.boolean(),
  queueOrder: z.array(z.string()),
  readingPositions: z.record(z.string(), z.number()),
  readingReveals: z.record(z.string(), z.record(z.string(), z.number())).optional(),
  navigationHistory: z.array(z.string()),
  awaitingContinue: z.boolean(),
  answers: z.record(
    z.string(),
    z.object({
      value: z.union([z.string(), z.array(z.string())]),
      correct: z.boolean(),
      attempts: z.number(),
      acceptedAnswers: z.array(z.string()).optional(),
      explanation: z.string().optional(),
    }),
  ),
});
const catalog = z.object({
  identity: z
    .object({ format: z.literal("pk"), courses: z.array(alias) })
    .optional(),
  courses: z.array(
    z.object({
      id: z.string(),
      legacyId: z.string().optional(),
      canonicalId: z.string().optional(),
      title: z.string(),
      availability: z.enum(["available", "coming-soon"]),
      units: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          number: z.number(),
          centralText,
          writingTask: z
            .object({
              id: z.string(),
              title: z.string(),
              access: z.enum(["locked", "available"]),
              status: z
                .enum(["BanNhap", "ChoPhanHoi", "CanChinhSua", "HoanThanh"])
                .nullable()
                .optional(),
              prompt: z.string(),
              requirements: z.array(z.string()),
              minSentences: z.number().nullable(),
              maxSentences: z.number().nullable(),
            })
            .nullable(),
          lessons: z.array(
            z.object({
              id: z.string(),
              title: z.string(),
              number: z.string(),
              estimatedMinutes: z.number(),
              status: z.enum(["new", "started", "completed"]),
              access: z.enum(["locked", "available", "completed"]),
            }),
          ),
        }),
      ),
    }),
  ),
});

export type Activity = z.infer<typeof activity>;
export type Lesson = z.infer<typeof lesson>;
export type Progress = z.infer<typeof progress>;
export type Catalog = z.infer<typeof catalog>;
export type CatalogLesson =
  Catalog["courses"][number]["units"][number]["lessons"][number];
export type CatalogWritingTask = NonNullable<
  Catalog["courses"][number]["units"][number]["writingTask"]
>;
const writingTask = z.object({
  space: z.enum(["study", "practice"]).optional(),
  id: z.string(),
  title: z.string(),
  prompt: z.string(),
  requirements: z.array(z.string()),
  minSentences: z.number().nullable(),
  maxSentences: z.number().nullable(),
  courseId: z.string(),
  courseTitle: z.string(),
  unitTitle: z.string(),
  unitNumber: z.number(),
  centralText,
});
export type WritingTask = z.infer<typeof writingTask>;
export interface Mutation {
  revision: number;
  requestId: string;
  action: "visit" | "read" | "answer" | "continue" | "reading-part" | "reading-reveal" | "back";
  activityId: string;
  value?: string | string[];
  readingPart?: number;
}

export const learningApi = {
  async hearts(signal?: AbortSignal) {
    return heartsResponse.parse(await request("/api/learning/hearts", undefined, signal)).hearts;
  },
  async writingTask(id: string, space: LearningSpace = "study") {
    return writingTask.parse(
      await request(
        `/api/learning/writing-tasks/${encodeURIComponent(id)}${spaceQuery(space)}`,
      ),
    );
  },
  async catalog(space: LearningSpace = "study") {
    return catalog.parse(
      await request("/api/learning/catalog" + spaceQuery(space)),
    );
  },
  async lesson(id: string, space: LearningSpace = "study") {
    return lesson.parse(
      await request(
        `/api/learning/lessons/${encodeURIComponent(id)}${spaceQuery(space)}`,
      ),
    );
  },
  async open(id: string, space: LearningSpace = "study") {
    return progress.parse(
      await request(
        `/api/learning/lessons/${encodeURIComponent(id)}/open${spaceQuery(space)}`,
        {},
      ),
    );
  },
  async save(id: string, input: Mutation, space: LearningSpace = "study") {
    return progress.parse(
      await request(
        `/api/learning/lessons/${encodeURIComponent(id)}/progress${spaceQuery(space)}`,
        input,
      ),
    );
  },
};
