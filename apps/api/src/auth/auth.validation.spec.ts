import { BadRequestException } from '@nestjs/common';
import { parseLoginInput, parsePasswordLink, parseRegisterInput, parseVerificationInput } from './auth.validation.js';

const request = {
  displayName: 'Người học',
  id: 'opaque-test-id',
  token: 'opaque-test-token',
  password: 'a river runs past my home',
};

describe('account input validation', () => {
  it('registers only the email and preserves old password input for login', () => {
    expect(parseRegisterInput({ ...request, email: ' Learner@Example.com ' })).toEqual({
      email: 'learner@example.com',
    });
    expect(parseLoginInput({ email: 'LEARNER@example.com', password: ' password ' })).toEqual({
      email: 'learner@example.com', password: ' password ',
    });
  });

  it.each(['a@ .com', 'a@@example.com', 'a@example', 'a example@test.com', 'a,b@example.test'])(
    'rejects invalid email %s',
    (email) => expect(() => parseRegisterInput({ email })).toThrow(BadRequestException),
  );

  it('accepts optional survey responses only at verification', () => {
    const survey = { purpose: null, confidence: null, studyTime: null, topics: ['NewTopic'] };
    expect(parseVerificationInput(request).survey).toBeUndefined();
    expect(parseVerificationInput({ ...request, survey }).survey).toEqual(survey);
    expect(() => parseVerificationInput({ ...request, survey: { ...survey, topics: ['x', 'x'] } }))
      .toThrow(BadRequestException);
  });

  it('requires the email owner to supply a new password and checks its strength', () => {
    expect(() => parseVerificationInput({ ...request, password: undefined })).toThrow(BadRequestException);
    expect(() => parsePasswordLink({ ...request, password: 'short password' })).toThrow(BadRequestException);
    expect(() => parsePasswordLink({ ...request, password: 'password1234567890' })).toThrow(BadRequestException);
    expect(parsePasswordLink(request).password).toBe(request.password);
  });

  it.each([null, [], 'account'])('rejects an invalid request body', (body) => {
    expect(() => parseRegisterInput(body)).toThrow(BadRequestException);
  });
});
