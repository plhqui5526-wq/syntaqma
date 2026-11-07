import {
  parseAccountSearch,
  parseAssignRole,
  parseRoleReason,
  parseAdministrationId,
} from './administration.validation.js';

describe('administration input', () => {
  it('accepts the four defined roles and a bounded reason', () => {
    expect(
      parseAssignRole({
        roleName: 'GiaoVien',
        reason: '  Phân công dạy lớp Writing 1.  ',
      }),
    ).toEqual({ roleName: 'GiaoVien', reason: 'Phân công dạy lớp Writing 1.' });
    for (const roleName of ['QuanTriVien', 'NguoiHoc'])
      expect(
        parseAssignRole({ roleName, reason: 'Phân công thử nghiệm.' }).roleName,
      ).toBe(roleName);
    for (const roleName of ['root', {}, null])
      expect(() =>
        parseAssignRole({ roleName, reason: 'Phân công thử nghiệm.' }),
      ).toThrow();
    for (const reason of ['', 'short', 'x'.repeat(501), 15])
      expect(() =>
        parseAssignRole({ roleName: 'BienTapVien', reason }),
      ).toThrow();
    for (const body of [null, [], 'text'])
      expect(() => parseAssignRole(body)).toThrow();
  });
  it('validates end reasons and route identifiers without accepting arrays or forged fields', () => {
    expect(
      parseRoleReason({
        reason: '  Kết thúc phân công thử nghiệm.  ',
        actorId: 'forged',
      }),
    ).toEqual({ reason: 'Kết thúc phân công thử nghiệm.' });
    for (const body of [
      null,
      [],
      {},
      { reason: [] },
      { reason: 'short' },
      { reason: 'x'.repeat(501) },
    ])
      expect(() => parseRoleReason(body)).toThrow();
    expect(parseAdministrationId('assignment:one')).toBe('assignment:one');
    for (const id of [undefined, [], {}, '', ' ', 'x'.repeat(192)])
      expect(() => parseAdministrationId(id)).toThrow();
  });
  it('rejects non-text or oversized search parameters', () => {
    expect(parseAccountSearch(undefined)).toBe('');
    expect(parseAccountSearch('  giáo viên  ')).toBe('giáo viên');
    for (const value of [['q'], {}, 'x'.repeat(101)])
      expect(() => parseAccountSearch(value)).toThrow();
  });
});
