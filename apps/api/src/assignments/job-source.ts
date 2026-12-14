export const jobSourceJoins = `LEFT JOIN BaiNopViet sourceWriting ON sourceWriting.maBaiNop=j.baiNopId
 LEFT JOIN HoSoBaiViet sourcePortfolio ON sourcePortfolio.maHoSoBaiViet=sourceWriting.hoSoBaiVietId
 LEFT JOIN LanGuiDuyetBaiHoc sourceLesson ON sourceLesson.maLanGuiDuyet=j.lanGuiBaiHocId
 LEFT JOIN LanGuiDuyetDeBaiViet sourceTask ON sourceTask.maLanGuiDuyet=j.lanGuiDeBaiId
 LEFT JOIN DeBaiViet sourceWritingTask ON sourceWritingTask.maDeBai=sourcePortfolio.deBaiId
 LEFT JOIN BanNhapBaiHoc sourceLessonDraft ON sourceLessonDraft.maBanNhap=sourceLesson.banNhapBaiHocId
 LEFT JOIN BanNhapDeBaiViet sourceTaskDraft ON sourceTaskDraft.maBanNhapDeBai=sourceTask.banNhapDeBaiId
 LEFT JOIN HocPhan sourceUnit ON sourceUnit.maHocPhan=COALESCE(sourceLessonDraft.hocPhanDichId,sourceTaskDraft.hocPhanDuKienId)
 LEFT JOIN PhienBanKhoaHoc sourceVersion ON sourceVersion.maPhienBanKhoaHoc=sourceUnit.phienBanKhoaHocId
 LEFT JOIN KhoaHoc sourceCourse ON sourceCourse.maKhoaHoc=COALESCE(sourceWritingTask.khoaHocId,sourceVersion.khoaHocId)`;

export const jobSender = 'COALESCE(sourcePortfolio.nguoiHocId,sourceLesson.nguoiGuiId,sourceTask.nguoiGuiId)';
export const jobAttempt = 'COALESCE(sourceWriting.soLanNop,sourceLesson.soLanGui,sourceTask.soLanGui)';
export const jobSubmittedAt = 'COALESCE(sourceWriting.thoiDiemNop,sourceLesson.thoiDiemGui,sourceTask.thoiDiemGui)';

export const jobTitle = `COALESCE(JSON_UNQUOTE(sourcePortfolio.anhChupDeBai->'$.title'),
 JSON_UNQUOTE(sourceLesson.banChup->'$.data.title'),JSON_UNQUOTE(sourceTask.banChup->'$.data.title'),'')`;
export const jobSpace = 'sourceCourse.khongGian';
export const jobCourse = 'sourceCourse.tenKhoaHoc';
export const jobUnit = `COALESCE(sourceUnit.thuTu,CAST(sourcePortfolio.anhChupDeBai->>'$.unitNumber' AS UNSIGNED),0)`;
