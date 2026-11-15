import type {
  SurveyPurpose,
  SurveyConfidence,
  SurveyStudyTime,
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
