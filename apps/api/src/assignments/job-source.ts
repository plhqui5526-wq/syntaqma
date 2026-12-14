export const jobSourceJoins = `LEFT JOIN BaiNopViet sourceWriting ON sourceWriting.maBaiNop=j.baiNopId
 LEFT JOIN HoSoBaiViet sourcePortfolio ON sourcePortfolio.maHoSoBaiViet=sourceWriting.hoSoBaiVietId
 LEFT JOIN LanGuiDuyetBaiHoc sourceLesson ON sourceLesson.maLanGuiDuyet=j.lanGuiBaiHocId
 LEFT JOIN LanGuiDuyetDeBaiViet sourceTask ON sourceTask.maLanGuiDuyet=j.lanGuiDeBaiId`;

export const jobSender = 'COALESCE(sourcePortfolio.nguoiHocId,sourceLesson.nguoiGuiId,sourceTask.nguoiGuiId)';
export const jobAttempt = 'COALESCE(sourceWriting.soLanNop,sourceLesson.soLanGui,sourceTask.soLanGui)';
export const jobSubmittedAt = 'COALESCE(sourceWriting.thoiDiemNop,sourceLesson.thoiDiemGui,sourceTask.thoiDiemGui)';
