import { z } from 'zod';
import { request } from '../../shared/api/request';

const roleName = z.enum(['NguoiHoc', 'GiaoVien', 'BienTapVien', 'QuanTriVien']);
const assignment = z.object({
  assignmentId: z.string(),
  roleName,
  assignedAt: z.string(),
});
const account = z.object({
  id: z.string(),
  email: z.string(),
  displayName: z.string(),
  verified: z.boolean(),
  status: z.enum([
    'DangHoatDong',
    'BiKhoa',
    'ChoXoa',
    'DaXoa',
    'ChoXacMinhEmail',
  ]),
  activeRoles: z.array(assignment),
});
const event = z.object({
  id: z.string(),
  action: z.enum(['KhoiTaoQuanTriVien', 'GanVaiTro', 'KetThucVaiTro']),
  roleName,
  actorName: z.string(),
  targetEmail: z.string(),
  targetName: z.string(),
  reason: z.string(),
  occurredAt: z.string(),
});
export type ManagedAccount = z.infer<typeof account>;
export type RoleAssignment = z.infer<typeof assignment>;
const permission = z.object({ name: z.string(), description: z.string() });
const accountDetail = z.object({
  account,
  permissions: z.array(permission),
  assignments: z.array(
    assignment.extend({
      endedAt: z.string().nullable(),
      status: z.enum(['DangHieuLuc', 'DaKetThuc']),
      effective: z.boolean(),
    }),
  ),
});
export type ManagedAccountDetail = z.infer<typeof accountDetail>;

export const administrationApi = {
  async accounts(query: string) {
    return z
      .object({ accounts: z.array(account) })
      .parse(
        await request(
          `/api/administration/accounts?q=${encodeURIComponent(query)}`,
        ),
      ).accounts;
  },
  async account(id: string) {
    return accountDetail.parse(
      await request(`/api/administration/accounts/${encodeURIComponent(id)}`),
    );
  },
  async roles() {
    return z
      .object({
        roles: z.array(
          z.object({
            id: z.string(),
            name: roleName,
            description: z.string(),
            permissions: z.array(permission),
          }),
        ),
      })
      .parse(await request('/api/administration/roles')).roles;
  },
  async end(id: string, assignmentId: string, reason: string) {
    return z
      .object({ assignmentId: z.string(), roleName, endedAt: z.string() })
      .parse(
        await request(
          `/api/administration/accounts/${encodeURIComponent(id)}/role-assignments/${encodeURIComponent(assignmentId)}/end`,
          { reason },
        ),
      );
  },
  async events(accountId?: string) {
    return z
      .object({ events: z.array(event) })
      .parse(
        await request(
          '/api/administration/role-events' +
            (accountId ? `?accountId=${encodeURIComponent(accountId)}` : ''),
        ),
      ).events;
  },
  async assign(
    id: string,
    roleName: RoleAssignment['roleName'],
    reason: string,
  ) {
    return assignment.parse(
      await request(
        `/api/administration/accounts/${encodeURIComponent(id)}/role-assignments`,
        { roleName, reason },
      ),
    );
  },
};
