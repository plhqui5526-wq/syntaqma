import { randomUUID } from 'node:crypto';
import { ProgressService } from './progress.service.js';
import { restoreFlow } from './lesson-flow.js';
import type { Lesson, ProgressInput } from './learning.contracts.js';
import type { DatabaseService } from '../database/database.service.js';
import type { CatalogService } from './catalog.service.js';

function fixture(kind: 'fill' | 'choice' | 'order', accepted: string[]) {
  const lesson: Lesson = {
    id: 'lesson', contentVersion: 'lesson', unitId: 'unit', courseId: 'course',
    courseTitle: 'Writing', unitTitle: 'Unit', unitNumber: 1, number: '1.1',
    title: 'Introduction', notes: '',

    identity: {
      format: 'pk', lesson: { id: 'lesson', legacyId: 'old' },
      course: { id: 'course', legacyId: 'writing-1' }, legacyVersion: 'v1',
      activities: [{ id: 'q', legacyId: 'q' }],
    },
    activities: [{
      id: 'q', title: 'Question', kind,
      options: [{ id: 'a', text: 'I am here.' }, { id: 'b', text: 'I is here.' }],
      groups: [{ id: 'a', text: 'I' }, { id: 'b', text: 'am here.' }],
    }],
  };
  let stored = restoreFlow(lesson, {});
  const attempts = new Map<string, unknown>();
  const writtenStates: string[] = [];
  const execute = vi.fn(async (sql: string, values: unknown[] = []) => {
    if (sql.includes('FROM BaiHoc b')) return [[{ maBaiHoc: 'lesson', phienBanKhoaHocId: 'course-version' }]];
    if (sql.includes('SELECT maHanhTrinh')) return [[{ maHanhTrinh: 'journey' }]];
    if (sql.includes('SELECT * FROM TienDoBaiHoc')) return [[{
      maTienDoBaiHoc: 'progress', baiHocId: 'lesson', phienBanNoiDung: 'v1',
      duLieuPhien: structuredClone(stored),
    }]];
    if (sql.includes('SELECT maHoatDong FROM HoatDongBaiHoc')) return [[{ maHoatDong: 'q' }]];
    if (sql.includes('SELECT cauTraLoi')) {
      const previous = attempts.get(String(values[3]));
      return [previous ? [{ cauTraLoi: previous }] : []];
    }
    if (sql.includes('SELECT dapAn')) return [[{ dapAn: { accepted } }]];
    if (sql.includes('MAX(soLanThu)')) return [[{ nextAttempt: attempts.size + 1 }]];
    if (sql.includes('INSERT INTO LanTraLoiHoatDong')) attempts.set(String(values[4]), JSON.parse(String(values[6])));
    if (sql.includes('UPDATE TienDoBaiHoc SET')) {
      writtenStates.push(String(values[1]));
      stored = JSON.parse(String(values[1]));
    }
    return [{ affectedRows: 1 }];
  });
  const connection = { execute };
  const database = {
    transaction: async (work: (connection: unknown) => Promise<unknown>) => work(connection),
  } as unknown as DatabaseService;
  const catalog = { accessibleLesson: vi.fn(async () => lesson) } as unknown as CatalogService;
  return { service: new ProgressService(database, catalog), execute, writtenStates };
}

describe('feedback for a graded activity', () => {
  beforeEach(() => vi.stubEnv('LEARNING_HEARTS_ENABLED', 'false'));
  afterEach(() => vi.unstubAllEnvs());
  it.each([
    { kind: 'fill' as const, accepted: ['from', 'From'], value: 'at', display: ['from', 'From'] },
    { kind: 'choice' as const, accepted: ['a'], value: 'b', display: ['I am here.'] },
    { kind: 'order' as const, accepted: ['a', 'b'], value: ['b', 'a'], display: ['I → am here.'] },
  ])('reveals $kind feedback only after grading and restores it on retry/reopen', async ({ kind, accepted, value, display }) => {
    const { service, execute, writtenStates } = fixture(kind, accepted);
    const opened = await service.open('learner', 'lesson');
    expect(opened.answers).toEqual({});
    expect(execute.mock.calls.some(([sql]) => sql.includes('SELECT dapAn'))).toBe(false);

    const input: ProgressInput = { revision: 0, requestId: randomUUID(), action: 'answer', activityId: 'q', value };
    const checked = await service.save('learner', 'lesson', input);
    expect(checked.answers.q).toEqual({ value, correct: false, attempts: 1, acceptedAnswers: display });
    expect(writtenStates).toHaveLength(1);
    expect(writtenStates[0]).not.toContain('acceptedAnswers');
    expect(await service.save('learner', 'lesson', input)).toEqual(checked);
    expect(writtenStates).toHaveLength(1);
    expect((await service.open('learner', 'lesson')).answers.q.acceptedAnswers).toEqual(display);

    const continued = await service.save('learner', 'lesson', {
      revision: 1, requestId: randomUUID(), action: 'continue', activityId: 'q',
    });
    expect(continued.answers.q.acceptedAnswers).toBeUndefined();
  });

  it('keeps the existing grading and revision checks for a correct answer', async () => {
    const { service } = fixture('fill', ['from']);
    const result = await service.save('learner', 'lesson', {
      revision: 0, requestId: randomUUID(), action: 'answer', activityId: 'q', value: 'from',
    });
    expect(result.answers.q).toEqual({ value: 'from', correct: true, attempts: 1 });
    expect(result.revision).toBe(1);
    await expect(service.save('learner', 'lesson', {
      revision: 0, requestId: randomUUID(), action: 'answer', activityId: 'q', value: 'at',
    })).rejects.toThrow('Tiến độ đã thay đổi');
  });

  it('checks access before reading any answer policy', async () => {
    const { service, execute } = fixture('fill', ['from']);
    // A different caller cannot use this endpoint to reveal an inaccessible lesson.
    const inaccessible = service as unknown as { catalog: { accessibleLesson: ReturnType<typeof vi.fn> } };
    inaccessible.catalog.accessibleLesson.mockRejectedValue(new Error('Access denied'));
    await expect(service.open('other', 'lesson')).rejects.toThrow('Access denied');
    expect(execute).not.toHaveBeenCalled();
  });
});
