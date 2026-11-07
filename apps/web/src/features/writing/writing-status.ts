export const writingStatus = (status: string) =>
  ({
    BanNhap: 'Bản nháp',
    ChoPhanHoi: 'Đã nộp · Chờ giáo viên phản hồi',
    CanChinhSua: 'Cần chỉnh sửa',
    HoanThanh: 'Hoàn thành',
  })[status] ?? status;
