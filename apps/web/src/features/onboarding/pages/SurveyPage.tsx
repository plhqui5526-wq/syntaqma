import type { SurveyPurpose, SurveyConfidence, SurveyStudyTime, SurveyTopic } from "../model/survey";

const purposeOptions = [
  ["NenTang", "Viết câu và đoạn văn cơ bản vững hơn"],
  ["HocTap", "Phục vụ việc học"],
  ["CongViec", "Phục vụ công việc"],
  ["KyThi", "Chuẩn bị cho một kỳ thi"],
  ["TuLap", "Viết tự tin và độc lập hơn"],
  ["ChuaXacDinh", "Mình vẫn đang tìm hướng đi"],
] as const satisfies readonly (readonly [SurveyPurpose, string])[];

const confidenceOptions = [
  ["ChuaTuTin", "Mình chưa tự tin"],
  ["HoiTuTin", "Hơi tự tin một chút"],
  ["KhaTuTin", "Khá tự tin"],
  ["RatTuTin", "Rất tự tin"],
  ["KhongMuonTraLoi", "Mình chưa muốn trả lời"],
] as const satisfies readonly (readonly [SurveyConfidence, string])[];

const studyTimeOptions = [
  ["Duoi30Phut", "Dưới 30 phút"],
  ["Tu30Den60Phut", "30–60 phút"],
  ["Tu1Den2Gio", "1–2 giờ"],
  ["Tren2Gio", "Trên 2 giờ"],
  ["ChuaCoLich", "Chưa có lịch cố định"],
] as const satisfies readonly (readonly [SurveyStudyTime, string])[];

const topicOptions = [
  ["CuocSongHangNgay", "Bản thân và cuộc sống hằng ngày"],
  ["HocTap", "Học tập"],
  ["CongViec", "Công việc"],
  ["MoiQuanHe", "Con người và các mối quan hệ"],
  ["DuLich", "Du lịch và địa điểm"],
  ["CongNghe", "Công nghệ"],
  ["CongDong", "Môi trường và cộng đồng"],
  ["ChuaXacDinh", "Chưa xác định"],
] as const satisfies readonly (readonly [SurveyTopic, string])[];
