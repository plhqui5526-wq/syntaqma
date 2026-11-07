import type {
  SurveyPurpose,
  SurveyConfidence,
  SurveyStudyTime,
  SurveyTopic,
} from './survey';

export const purposeOptions: { value: SurveyPurpose; label: string }[] = [
  { value: 'NenTang', label: 'Viết câu và đoạn văn cơ bản vững hơn' },
  { value: 'HocTap', label: 'Phục vụ việc học' },
  { value: 'CongViec', label: 'Phục vụ công việc' },
  { value: 'KyThi', label: 'Chuẩn bị cho một kỳ thi' },
  { value: 'TuLap', label: 'Viết tự tin và độc lập hơn' },
  { value: 'ChuaXacDinh', label: 'Mình vẫn đang tìm hướng đi' },
];

export const confidenceOptions: { value: SurveyConfidence; label: string }[] = [
  { value: 'ChuaTuTin', label: 'Mình chưa tự tin' },
  { value: 'HoiTuTin', label: 'Hơi tự tin một chút' },
  { value: 'KhaTuTin', label: 'Khá tự tin' },
  { value: 'RatTuTin', label: 'Rất tự tin' },
  { value: 'KhongMuonTraLoi', label: 'Mình chưa muốn trả lời' },
];

export const studyTimeOptions: { value: SurveyStudyTime; label: string }[] = [
  { value: 'Duoi30Phut', label: 'Dưới 30 phút' },
  { value: 'Tu30Den60Phut', label: '30–60 phút' },
  { value: 'Tu1Den2Gio', label: '1–2 giờ' },
  { value: 'Tren2Gio', label: 'Trên 2 giờ' },
  { value: 'ChuaCoLich', label: 'Chưa có lịch cố định' },
];

export const topicOptions: { value: SurveyTopic; label: string }[] = [
  { value: 'CuocSongHangNgay', label: 'Bản thân và cuộc sống hằng ngày' },
  { value: 'HocTap', label: 'Học tập' },
  { value: 'CongViec', label: 'Công việc' },
  { value: 'MoiQuanHe', label: 'Con người và các mối quan hệ' },
  { value: 'DuLich', label: 'Du lịch và địa điểm' },
  { value: 'CongNghe', label: 'Công nghệ' },
  { value: 'CongDong', label: 'Môi trường và cộng đồng' },
  { value: 'ChuaXacDinh', label: 'Chưa xác định' },
];
