// Codes and order preserve the existing survey API and the old ENUM ordering.
export const topicCatalogue = [
  { code: 'CuocSongHangNgay', name: 'Bản thân và cuộc sống hằng ngày' },
  { code: 'HocTap', name: 'Học tập' },
  { code: 'CongViec', name: 'Công việc' },
  { code: 'MoiQuanHe', name: 'Con người và các mối quan hệ' },
  { code: 'DuLich', name: 'Du lịch và địa điểm' },
  { code: 'CongNghe', name: 'Công nghệ' },
  { code: 'CongDong', name: 'Môi trường và cộng đồng' },
  { code: 'ChuaXacDinh', name: 'Chưa xác định' },
] as const;

export const surveyTopics = topicCatalogue.map((topic) => topic.code);
