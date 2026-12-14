import { jsonValue } from '../learning/learning.contracts.js';
import type { DraftActivity, LessonDraft } from './authoring.validation.js';
import type { LessonSource } from './lesson-source.js';

type SavedPassage = {
  title: string;
  sentences: { number: number; text: string }[];
  notes?: string[];
};
type SavedDraft = Omit<LessonDraft, 'activities'> & {
  centralText?: SavedPassage;
  activities: (DraftActivity & { references?: number[] })[];
};

export function readLessonSnapshot(value: unknown) {
  const snapshot = jsonValue<{ data: SavedDraft; source?: LessonSource; centralText?: SavedPassage }>(value);
  const { centralText, activities, ...data } = snapshot.data;
  const passage = centralText ?? snapshot.centralText;
  return {
    source: snapshot.source,
    data: {
      ...data,
      activities: activities.map(({ references, ...activity }) => {
        if (activity.readingContext || !passage?.sentences.length) return activity;
        const readingContext = [
          passage.title,
          ...passage.sentences.map(({ number, text }) => `${number}. ${text}`),
          ...(passage.notes ?? []),
          ...(references?.length ? [`Các câu đang được khai thác: ${references.join(', ')}.`] : []),
        ].filter(Boolean).join('\n');
        return { ...activity, readingContext };
      }),
    },
  };
}
