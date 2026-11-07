/**
 * Chọn đích sau đăng nhập theo đường quay lại được phép và quyền hiện hành.
 */
import { matchPath } from 'react-router-dom';
import { accessibleStaffAreas } from '../staff/areas';
import type { StaffUser } from '../staff/areas';

/**
 * Chỉ dùng returnTo nếu pathname thuộc các tuyến học/vùng nhân sự người này được phép vào.
 * Nếu không, ưu tiên /learn khi có quyền học, rồi một vùng nhân sự, /studio hoặc /account.
 */
export function signInDestination(user: StaffUser, returnTo: unknown) {
  const canStudy = user.permissions.includes('HOC_KHOA_HOC');
  const areas = accessibleStaffAreas(user);

  if (typeof returnTo === 'string' && returnTo.startsWith('/')) {
    const path = returnTo.split(/[?#]/, 1)[0];
    const learning = [
      '/learn',
      '/practice',
      '/practice/lessons/:id',
      '/practice/writing/:id',
      '/learn/writing',
      '/learn/writing/:id',
      '/learn/lessons/:id',
    ];
    const allowed =
      (canStudy && learning.some((pattern) => matchPath(pattern, path))) ||
      (path === '/studio' && areas.length > 0) ||
      areas.some((area) => area.path === path);

    if (allowed) return returnTo;
  }

  if (canStudy) return '/learn';
  if (areas.length === 1) return areas[0].path;
  return areas.length > 0 ? '/studio' : '/account';
}
