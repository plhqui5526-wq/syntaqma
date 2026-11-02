import { z } from 'zod';
import { request } from '../../shared/api/request';

const option = z.object({ id: z.string(), text: z.string() });
const centralText = z.object({
  title: z.string(),
  sentences: z.array(z.object({ number: z.number(), text: z.string() })),
  notes: z.array(z.string()),
});
const activity = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(['reading', 'choice', 'identify', 'fill', 'correct', 'order']),
  prompt: z.string().optional(),
  paragraphs: z.array(z.string()).optional(),
  pages: z.array(z.string()).optional(),
  references: z.array(z.number()).optional(),
  options: z.array(option).optional(),
  groups: z.array(option).optional(),
});
const lesson = z.object({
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
const progress = z.object({
  revision: z.number(),
  contentVersion: z.string(),
  currentActivityId: z.string(),
  completedActivityIds: z.array(z.string()),
  completed: z.boolean(),
  queueOrder: z.array(z.string()),
  readingPositions: z.record(z.string(), z.number()),
  navigationHistory: z.array(z.string()),
  awaitingContinue: z.boolean(),
  answers: z.record(
    z.string(),
    z.object({
      value: z.union([z.string(), z.array(z.string())]),
      correct: z.boolean(),
      attempts: z.number(),
    }),
  ),
});
const catalog = z.object({
  courses: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      units: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          number: z.number(),
          centralText,
          writingTask: z
            .object({
              prompt: z.string(),
              requirements: z.array(z.string()),
              minSentences: z.number(),
              maxSentences: z.number(),
            })
            .nullable(),
          lessons: z.array(
            z.object({
              id: z.string(),
              title: z.string(),
              number: z.string(),
              estimatedMinutes: z.number(),
              status: z.enum(['new', 'started', 'completed']),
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
export interface Mutation {
  revision: number;
  requestId: string;
  action: 'visit' | 'read' | 'answer' | 'continue' | 'reading-part' | 'back';
  activityId: string;
  value?: string | string[];
  readingPart?: number;
}

export const learningApi = {
  async catalog() {
    return catalog.parse(await request('/api/learning/catalog'));
  },
  async lesson(id: string) {
    return lesson.parse(
      await request(`/api/learning/lessons/${encodeURIComponent(id)}`),
    );
  },
  async open(id: string) {
    return progress.parse(
      await request(`/api/learning/lessons/${encodeURIComponent(id)}/open`, {}),
    );
  },
  async save(id: string, input: Mutation) {
    return progress.parse(
      await request(
        `/api/learning/lessons/${encodeURIComponent(id)}/progress`,
        input,
      ),
    );
  },
};
