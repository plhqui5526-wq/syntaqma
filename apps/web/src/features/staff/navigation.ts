/**
 * Tạo mục sidebar, nhận diện mục hiện tại và dựng URL với bộ lọc phù hợp.
 */
import type { StaffArea, StaffUser } from './areas';

type StaffLink = { id: string; label: string; group: string; query: string };

/**
 * Sinh danh sách mục công việc/báo cáo theo vùng và quyền.
 * Query là đích điều hướng trong cùng Route; không tạo một endpoint mới cho mỗi mục.
 */
export function staffNavigation(area: StaffArea, user: StaffUser) {
  const items: StaffLink[] = [];
  /**
   * Gom một mục có id ổn định, nhãn, nhóm và query vào danh sách điều hướng.
   */
  const add = (id: string, label: string, group: string, query: string) =>
    items.push({ id, label, group, query });
  if (area.id === 'teacher') {
    add('overview', 'Tổng quan', 'Báo cáo', 'view=overview');
    if (user.permissions.includes('DANH_GIA_BAI_VIET')) {
      add('feedback', 'Phản hồi bài viết', 'Công việc', 'work=feedback');
      add(
        'history',
        'Lịch sử phản hồi',
        'Báo cáo',
        'view=overview&section=history&action=graded',
      );
    }
    if (user.permissions.includes('BIEN_SOAN_NOI_DUNG')) {
      add('lessons', 'Biên soạn bài học', 'Công việc', 'work=lessons');
      add('writing', 'Biên soạn đề viết', 'Công việc', 'work=writing');
    }
  } else if (area.id === 'editor') {
    add('overview', 'Tổng quan', 'Báo cáo', 'view=overview');
    add('lessons', 'Duyệt bài học', 'Công việc', 'work=lessons');
    add('writing', 'Duyệt đề viết', 'Công việc', 'work=writing');
    add(
      'history',
      'Lịch sử duyệt và xuất bản',
      'Báo cáo',
      'view=overview&section=history',
    );
  } else {
    add(
      'overview',
      'Tổng quan vận hành',
      'Báo cáo',
      'view=overview&report=mine',
    );
    add(
      'writing-jobs',
      'Phân công bài viết',
      'Công việc',
      'manage=jobs&queue=writing',
    );
    add(
      'content-jobs',
      'Phân công nội dung',
      'Công việc',
      'manage=jobs&queue=content',
    );
    add('accounts', 'Tài khoản và quyền', 'Công việc', 'manage=roles');
    add('team', 'Báo cáo đội ngũ', 'Báo cáo', 'view=overview&report=team');
    add(
      'learners',
      'Theo dõi học viên',
      'Báo cáo',
      'view=overview&report=learners',
    );
    add(
      'history',
      'Nhật ký hoạt động',
      'Báo cáo',
      'view=overview&report=activity',
    );
  }
  return items;
}

/**
 * Đọc query và quyền để chọn đúng mục đang mở, gồm các URL mặc định cũ.
 * Nếu query không khớp mục được phép, trả mục đầu của danh sách vùng.
 */
export function currentStaffPage(
  area: StaffArea,
  user: StaffUser,
  params: URLSearchParams,
) {
  let id: string;
  if (params.get('view') === 'overview') {
    id = params.get('section') === 'history' ? 'history' : 'overview';
    if (area.id === 'admin' && id !== 'history') {
      id =
        params.get('report') === 'learners'
          ? 'learners'
          : params.get('report') === 'activity'
            ? 'history'
            : params.get('report') === 'mine'
            ? 'overview'
            : 'team';
    }
  } else if (area.id === 'admin') {
    id =
      params.get('manage') === 'jobs'
        ? params.get('queue') === 'content'
          ? 'content-jobs'
          : 'writing-jobs'
        : 'accounts';
  } else if (area.id === 'editor') {
    id = params.get('work') === 'writing' ? 'writing' : 'lessons';
  } else {
    const canAuthor = user.permissions.includes('BIEN_SOAN_NOI_DUNG');
    id =
      canAuthor && params.get('work') === 'writing'
        ? 'writing'
        : canAuthor &&
            (params.get('work') === 'lessons' ||
              !user.permissions.includes('DANH_GIA_BAI_VIET'))
          ? 'lessons'
          : 'feedback';
  }
  const items = staffNavigation(area, user);
  return items.find((item) => item.id === id) ?? items[0];
}

/**
 * Dựng URL mới từ mục được chọn; chỉ mang theo các bộ lọc dùng chung giữa hai ngữ cảnh.
 * Không giữ page/person/job đã chọn khi đổi sang bảng hoặc hàng chờ khác.
 */
export function staffDestination(
  area: StaffArea,
  item: StaffLink,
  current: URLSearchParams,
) {
  // URLSearchParams đọc/ghi các cặp tên=giá trị sau dấu ?; toString bên dưới mã hóa chúng thành query hợp lệ.
  const next = new URLSearchParams(item.query);
  // Chỉ mang bộ lọc dùng chung; bỏ trang, người/việc đang chọn và các tìm kiếm không phù hợp khi đổi ngữ cảnh.
  const keys =
    next.get('view') === 'overview' && current.get('view') === 'overview'
      ? ['month', 'space']
      : next.get('manage') === 'jobs' && current.get('manage') === 'jobs'
        ? ['status', 'space', 'q']
        : [];
  for (const key of keys)
    // has đã xác nhận có khóa; dấu ! báo TypeScript rằng get không null, không phải phép phủ định boolean.
    if (current.has(key)) next.set(key, current.get(key)!);
  return area.path + '?' + next.toString();
}
