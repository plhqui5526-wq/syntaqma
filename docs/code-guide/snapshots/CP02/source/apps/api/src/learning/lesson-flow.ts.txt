import { BadRequestException } from '@nestjs/common';
import type { Activity, Lesson, LessonProgress } from './learning.contracts.js';

export function readingPages(paragraphs: string[] = []): string[] {
  const segmenter = new Intl.Segmenter('vi', { granularity: 'sentence' });
  const pages: string[] = [];
  for (const paragraph of paragraphs) {
    let page = '';
    for (const { segment } of segmenter.segment(paragraph)) {
      if (page && (page + segment).length > 420) {
        pages.push(page.trim());
        page = '';
      }
      page += segment;
    }
    if (page.trim()) pages.push(page.trim());
  }
  return pages;
}

export function restoreFlow(
  lesson: Lesson,
  stored: Partial<LessonProgress> | null,
): LessonProgress {
  stored ??= {};
  const ids = lesson.activities.map((activity) => activity.id);
  const valid = (id: string) => ids.includes(id);
  const completed = [...new Set(stored.completedActivityIds ?? [])].filter(
    valid,
  );
  const answers = Object.fromEntries(
    Object.entries(stored.answers ?? {}).filter(([id]) => valid(id)),
  );
  const deferred = ids.filter(
    (id) => answers[id] && !answers[id].correct && !completed.includes(id),
  );
  const order = stored.queueOrder ?? [
    ...ids.filter((id) => !deferred.includes(id)),
    ...deferred,
  ];
  const queueOrder = [...new Set([...order.filter(valid), ...ids])];
  return {
    revision: stored.revision ?? 0,
    contentVersion: lesson.contentVersion,
    currentActivityId: valid(stored.currentActivityId ?? '')
      ? stored.currentActivityId!
      : queueOrder[0],
    completedActivityIds: completed,
    answers,
    completed: ids.every((id) => completed.includes(id)),
    queueOrder,
    readingPositions: Object.fromEntries(
      lesson.activities
        .filter((activity) => activity.kind === 'reading')
        .map((activity) => {
          const position = stored.readingPositions?.[activity.id] ?? 0;
          return [
            activity.id,
            Math.max(
              0,
              Math.min(
                Number.isInteger(position) ? position : 0,
                (activity.pages?.length ?? 1) - 1,
              ),
            ),
          ];
        }),
    ),
    navigationHistory: (stored.navigationHistory ?? []).filter(valid),
    awaitingContinue: stored.awaitingContinue ?? false,
  };
}

export function firstPending(state: LessonProgress): string | undefined {
  return state.queueOrder.find(
    (id) => !state.completedActivityIds.includes(id),
  );
}

export function requireCurrentTurn(state: LessonProgress, activity: Activity) {
  if (
    state.currentActivityId !== activity.id ||
    firstPending(state) !== activity.id ||
    state.awaitingContinue
  ) {
    throw new BadRequestException('Hoạt động chưa đến lượt thực hiện.');
  }
}

export function markRead(state: LessonProgress, activity: Activity) {
  if (activity.kind !== 'reading')
    throw new BadRequestException('Câu hỏi cần được trả lời.');
  if (
    (state.readingPositions[activity.id] ?? 0) !==
    (activity.pages?.length ?? 1) - 1
  )
    throw new BadRequestException('Chưa tới phần cuối của hoạt động đọc.');
  if (!state.completedActivityIds.includes(activity.id))
    state.completedActivityIds.push(activity.id);
}

export function deferQuestion(state: LessonProgress, id: string) {
  state.queueOrder = [...state.queueOrder.filter((item) => item !== id), id];
}

export function continueFlow(state: LessonProgress, activity: Activity) {
  if (state.currentActivityId !== activity.id)
    throw new BadRequestException('Vị trí hoạt động đã thay đổi.');
  if (
    !state.awaitingContinue &&
    !state.completedActivityIds.includes(activity.id) &&
    firstPending(state) === activity.id
  ) {
    requireCurrentTurn(state, activity);
    markRead(state, activity);
  }
  const next = firstPending(state);
  if (next && next !== activity.id) {
    state.navigationHistory.push(activity.id);
    state.navigationHistory = state.navigationHistory.slice(-200);
    state.currentActivityId = next;
  }
  state.awaitingContinue = false;
}
