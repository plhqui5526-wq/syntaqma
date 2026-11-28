import { expect, it } from 'vitest';
import { staffAreas } from './areas';
import type { StaffUser } from './areas';
import {
  currentStaffPage,
  staffDestination,
  staffNavigation,
} from './navigation';

const teacher = staffAreas.find((area) => area.id === 'teacher')!;
const admin = staffAreas.find((area) => area.id === 'admin')!;
const user: StaffUser = {
  id: 'staff',
  displayName: 'Staff',
  email: 'staff@example.test',
  roles: ['GiaoVien'],
  permissions: ['BIEN_SOAN_NOI_DUNG'],
};

it('limits teacher destinations to assigned capabilities and matches legacy defaults', () => {
  expect(staffNavigation(teacher, user).map((item) => item.id)).toEqual([
    'overview',
    'lessons',
    'writing',
  ]);
  expect(currentStaffPage(teacher, user, new URLSearchParams()).id).toBe(
    'lessons',
  );
  expect(
    currentStaffPage(teacher, user, new URLSearchParams('work=feedback')).id,
  ).toBe('lessons');
  const reviewer = { ...user, permissions: ['DANH_GIA_BAI_VIET'] };
  expect(staffNavigation(teacher, reviewer).map((item) => item.id)).toEqual([
    'overview',
    'feedback',
    'history',
  ]);
  expect(currentStaffPage(teacher, reviewer, new URLSearchParams()).id).toBe(
    'feedback',
  );
});

it('keeps old administrator overview and job detail URLs mapped to the right menu item', () => {
  expect(
    currentStaffPage(admin, user, new URLSearchParams('view=overview')).id,
  ).toBe('team');
  expect(
    currentStaffPage(
      admin,
      user,
      new URLSearchParams('manage=jobs&queue=content&job=123'),
    ).id,
  ).toBe('content-jobs');
  expect(
    currentStaffPage(
      admin,
      user,
      new URLSearchParams('view=overview&report=mine&section=history'),
    ).id,
  ).toBe('history');
  expect(
    currentStaffPage(admin, user, new URLSearchParams('view=overview&report=activity')).label,
  ).toBe('Nhật ký hoạt động');
});

it('carries month and space across reports without retaining a stale person or page', () => {
  const target = staffNavigation(admin, user).find(
    (item) => item.id === 'learners',
  )!;
  const url = new URL(
    staffDestination(
      admin,
      target,
      new URLSearchParams(
        'view=overview&report=team&month=2026-10&space=practice&person=old&page=3&q=old',
      ),
    ),
    'https://example.test',
  );
  expect(url.pathname).toBe('/studio/admin');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    view: 'overview',
    report: 'learners',
    month: '2026-10',
    space: 'practice',
  });
});

it('preserves queue filters but clears the selected assignment when changing queues', () => {
  const target = staffNavigation(admin, user).find(
    (item) => item.id === 'content-jobs',
  )!;
  const url = new URL(
    staffDestination(
      admin,
      target,
      new URLSearchParams(
        'manage=jobs&queue=writing&status=open&space=study&q=test&job=old&page=2',
      ),
    ),
    'https://example.test',
  );
  expect(Object.fromEntries(url.searchParams)).toEqual({
    manage: 'jobs',
    queue: 'content',
    status: 'open',
    space: 'study',
    q: 'test',
  });
});
