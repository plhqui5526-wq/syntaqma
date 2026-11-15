import { BadRequestException } from '@nestjs/common';
import { parseLoginInput, parseRegisterInput } from './auth.validation.js';

describe('account input validation', () => {
  const account = {
    displayName: 'Người học',
    email: ' learner@example.com ',
    password: '  password  ',
  };

  it('accepts normal email addresses and preserves password spaces', () => {
    expect(parseRegisterInput(account)).toMatchObject({
      email: 'learner@example.com',
      password: '  password  ',
    });
    expect(
      parseLoginInput({ ...account, email: 'LEARNER@EXAMPLE.COM' }).email,
    ).toBe('learner@example.com');
  });

  it.each(['a@ .com', 'a@@example.com', 'a@example', 'a example@test.com'])(
    'rejects invalid email %s',
    (email) => {
      expect(() => parseRegisterInput({ ...account, email })).toThrow(
        BadRequestException,
      );
    },
  );

  it('accepts a skipped survey and partial optional responses', () => {
    expect(parseRegisterInput(account).survey).toBeUndefined();
    expect(
      parseRegisterInput({
        ...account,
        survey: {
          purpose: null,
          confidence: null,
          studyTime: null,
          topics: [],
        },
      }).survey?.topics,
    ).toEqual([]);
  });

  it.each([
    ['HocTap', 'HocTap'],
    ['HocTap', 'CongViec', 'DuLich', 'CongNghe'],
    [' '],
  ])('rejects invalid or repeated topics %j', (...topics) => {
    expect(() =>
      parseRegisterInput({
        ...account,
        survey: { purpose: null, confidence: null, studyTime: null, topics },
      }),
    ).toThrow(BadRequestException);
  });

  it('leaves membership of a new topic code to the database', () => {
    expect(parseRegisterInput({
      ...account,
      survey: { purpose: null, confidence: null, studyTime: null, topics: ['NewTopic'] },
    }).survey?.topics).toEqual(['NewTopic']);
  });

  it.each([null, [], 'account'])('rejects an invalid request body', (body) => {
    expect(() => parseRegisterInput(body)).toThrow(BadRequestException);
  });
});
