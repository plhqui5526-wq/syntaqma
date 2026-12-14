import { BadRequestException } from '@nestjs/common';
import type { Activity, Lesson, LessonProgress } from './learning.contracts.js';

import { readingDisclosure } from './activity-presentation.js';

export { readingPages } from './activity-presentation.js';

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
  const readingReveals = Object.fromEntries(
    lesson.activities
      .filter((activity) => activity.kind === 'reading' && activity.markupVersion === 1)
      .filter((activity) => stored.readingReveals?.[activity.id])
      .map((activity) => [activity.id, stored.readingReveals![activity.id]]),
  );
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
    ...(Object.keys(readingReveals).length > 0 && { readingReveals }),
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

function currentDisclosure(state: LessonProgress, activity: Activity) {
  const part = state.readingPositions[activity.id] ?? 0;
  return readingDisclosure(activity.pages?.[part], activity.markupVersion, state.readingReveals?.[activity.id]?.[part]);
}

export function revealReadingBlock(state: LessonProgress, activity: Activity) {
  if (state.currentActivityId !== activity.id || activity.kind !== 'reading' ||
      activity.markupVersion !== 1 || state.awaitingContinue)
    throw new BadRequestException('Không thể mở thêm nội dung ở vị trí này.');
  const { next } = currentDisclosure(state, activity);
  if (next === null)
    throw new BadRequestException('Đã mở toàn bộ nội dung trên trang này.');
  const part = state.readingPositions[activity.id] ?? 0;
  state.readingReveals ??= {};
  const pages = state.readingReveals[activity.id] ??= {};
  pages[part] = next;
}

export function requirePageRevealed(state: LessonProgress, activity: Activity) {
  if (currentDisclosure(state, activity).next !== null)
    throw new BadRequestException('Hãy mở hết các phần nội dung trên trang này trước khi tiếp tục.');
}

export function markRead(state: LessonProgress, activity: Activity) {
  if (activity.kind !== 'reading')
    throw new BadRequestException('Câu hỏi cần được trả lời.');
  if (
    (state.readingPositions[activity.id] ?? 0) !==
    (activity.pages?.length ?? 1) - 1
  )
    throw new BadRequestException('Chưa tới phần cuối của hoạt động đọc.');
  requirePageRevealed(state, activity);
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
