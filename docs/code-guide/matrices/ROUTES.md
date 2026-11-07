# CP02 — Tuyến trang, query và sidebar

App.tsx có 19 khai báo Route gồm hai layout không path và một mẫu staffAreas.map; sau mở rộng ba staff area và loại hai wrapper, vẫn có 19 pathname kể cả fallback. Hai số bằng nhau do cấu trúc này, không phải mọi khai báo đều là một trang.

| Path | Thành phần khai báo / nơi ghép | Dòng | Luồng chính |
| --- | --- | --- | --- |
| `/studio` | `{<StaffPage />}` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):39 | [CH11](../flows/CH.md#ch11) |
| `/studio/editor` | staffAreas.map | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):41 | [CH11](../flows/CH.md#ch11), [CH12](../flows/CH.md#ch12), [ND09](../flows/ND.md#nd09), [ND23](../flows/ND.md#nd23), [BC01](../flows/BC.md#bc01) |
| `/studio/teacher` | staffAreas.map | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):41 | [CH11](../flows/CH.md#ch11), [CH12](../flows/CH.md#ch12), [PH01](../flows/PH.md#ph01), [ND01](../flows/ND.md#nd01), [ND14](../flows/ND.md#nd14), [BC01](../flows/BC.md#bc01) |
| `/studio/admin` | staffAreas.map | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):41 | [CH11](../flows/CH.md#ch11), [CH12](../flows/CH.md#ch12), [QT01](../flows/QT.md#qt01), [PC02](../flows/PC.md#pc02), [BC02](../flows/BC.md#bc02), [BC06](../flows/BC.md#bc06) |
| `/learn/writing` | `{ <LearningGate> <WritingHub /> </LearningGate> }` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):49 | [BV02](../flows/BV.md#bv02) |
| `/learn/writing/:id` | `{ <LearningGate> <WritingTaskPage /> </LearningGate> }` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):57 | [BV01](../flows/BV.md#bv01) |
| `/learn` | `{ <LearningGate> <CatalogPage /> </LearningGate> }` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):65 | [HC01](../flows/HC.md#hc01) |
| `/practice/lessons/:id` | `{ <LearningGate> <LessonPage space="practice" /> </LearningGate> }` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):73 | [HC06](../flows/HC.md#hc06) |
| `/practice/writing/:id` | `{ <LearningGate> <WritingTaskPage space="practice" /> </LearningGate> }` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):81 | [BV01](../flows/BV.md#bv01) |
| `/practice` | `{ <LearningGate> <PracticeEntryPage /> </LearningGate> }` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):89 | [HC01](../flows/HC.md#hc01) |
| `/learn/lessons/:id` | `{ <LearningGate> <LessonPage /> </LearningGate> }` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):97 | [HC06](../flows/HC.md#hc06) |
| `/account` | `{<AccountPage />}` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):105 | [TK09](../flows/TK.md#tk09), [TK10](../flows/TK.md#tk10) |
| `/` | `{<HomePage />}` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):107 | [CH04](../flows/CH.md#ch04), [CH05](../flows/CH.md#ch05) |
| `/survey` | `{<SurveyPage />}` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):108 | [TK01](../flows/TK.md#tk01), [TK02](../flows/TK.md#tk02), [TK03](../flows/TK.md#tk03) |
| `/register` | `{<AuthPage key="register" mode="register" />}` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):109 | [TK04](../flows/TK.md#tk04) |
| `/login` | `{<AuthPage key="login" mode="login" />}` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):113 | [TK08](../flows/TK.md#tk08) |
| `/verify-email` | `{<VerificationPage />}` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):114 | [TK06](../flows/TK.md#tk06) |
| `/resend-verification` | `{<ResendVerificationPage />}` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):115 | [TK07](../flows/TK.md#tk07) |
| `*` | `{ <NoticePage title="Không tìm thấy trang" description="Địa chỉ này không có trên Syntaqma. Bạn có thể trở về trang chủ để tiếp tục." /> }` | [apps/web/src/App.tsx](../sources/VH-20.md#cp02-f153):119 | [CH03](../flows/CH.md#ch03) |

## Query và dữ liệu điều hướng

| Tên | Vị trí | Cách dùng | Luồng |
| --- | --- | --- | --- |
| `course` | /learn /practice | Chọn/thu và nhớ khóa học | [HC02](../flows/HC.md#hc02) |
| `logout` | /account | logout=1 đổi tiêu đề và hiện Hủy; POST logout chỉ khi bấm nút | [TK10](../flows/TK.md#tk10) |
| `id,token (fragment)` | /verify-email | Đọc một lần rồi replaceState bỏ fragment | [TK06](../flows/TK.md#tk06) |
| `returnTo (router state)` | /login | Đích quay lại do gate truyền; kiểm tra đích được phép | [TK08](../flows/TK.md#tk08) |
| `work` | /studio/teacher /studio/editor | feedback/lessons/writing; mặc định tùy area/quyền | [CH12](../flows/CH.md#ch12) |
| `view,section` | /studio/* | overview/history; staff layout dùng sidebar | [BC01](../flows/BC.md#bc01) |
| `manage,queue` | /studio/admin | roles/jobs; writing/content | [PC02](../flows/PC.md#pc02) |
| `status,space,q,page,job` | /studio/admin?manage=jobs | Lọc/tìm/phân trang/chọn job; filter reset page | [PC02](../flows/PC.md#pc02) |
| `ownerId (API)` | GET /api/assignments | Service nhận bộ lọc ownerId; UI hiện không có ô lọc này | [PC02](../flows/PC.md#pc02) |
| `report,reportRole,person` | /studio/admin?view=overview | mine/team/learners; vai trò báo cáo và nhân sự | [BC02](../flows/BC.md#bc02) |
| `month,space,action,page,q` | /studio/*?view=overview | Kỳ tháng/không gian/bảng chi tiết; không phải mọi filter tác động summary | [BC04](../flows/BC.md#bc04) |
| `days` | Báo cáo learners | 0/7/14/30/60/90; lọc bảng inactive | [BC06](../flows/BC.md#bc06) |
| `space (API)` | Learning/writing open/catalog | parseSpace, phân biệt Study/Practice; không suy space từ màu UI | [HC01](../flows/HC.md#hc01) |
| `q,accountId (API)` | Administration | Tìm tài khoản và giới hạn nhật ký vai trò | [QT01](../flows/QT.md#qt01) |
| `revision,key/requestId,action` | POST nghiệp vụ | Phiên bản/ý định gửi và action; không phải tham số điều hướng URL | [HC15](../flows/HC.md#hc15) |

## Mục sidebar có thể sinh theo quyền

| Area | Mục | Query | Luồng |
| --- | --- | --- | --- |
| teacher | Tổng quan | `view=overview` | [BC01](../flows/BC.md#bc01) |
| teacher | Phản hồi bài viết | `work=feedback` | [PH01](../flows/PH.md#ph01) |
| teacher | Lịch sử phản hồi | `view=overview&section=history&action=graded` | [BC01](../flows/BC.md#bc01), [BC04](../flows/BC.md#bc04) |
| teacher | Biên soạn bài học | `work=lessons` | [ND01](../flows/ND.md#nd01) |
| teacher | Biên soạn đề viết | `work=writing` | [ND14](../flows/ND.md#nd14) |
| editor | Tổng quan | `view=overview` | [BC01](../flows/BC.md#bc01) |
| editor | Duyệt bài học | `work=lessons` | [ND09](../flows/ND.md#nd09) |
| editor | Duyệt đề viết | `work=writing` | [ND23](../flows/ND.md#nd23) |
| editor | Lịch sử duyệt và xuất bản | `view=overview&section=history` | [BC01](../flows/BC.md#bc01), [BC04](../flows/BC.md#bc04) |
| admin | Tổng quan vận hành | `view=overview&report=mine` | [BC01](../flows/BC.md#bc01) |
| admin | Phân công bài viết | `manage=jobs&queue=writing` | [PC02](../flows/PC.md#pc02) |
| admin | Phân công nội dung | `manage=jobs&queue=content` | [PC02](../flows/PC.md#pc02) |
| admin | Tài khoản và quyền | `manage=roles` | [QT01](../flows/QT.md#qt01) |
| admin | Báo cáo đội ngũ | `view=overview&report=team` | [BC02](../flows/BC.md#bc02) |
| admin | Theo dõi học viên | `view=overview&report=learners` | [BC06](../flows/BC.md#bc06) |
| admin | Nhật ký thao tác của tôi | `view=overview&report=mine&section=history` | [BC01](../flows/BC.md#bc01) |

Nguồn điều hướng: [apps/web/src/features/staff/navigation.ts](../sources/VH-33.md#cp02-f250):5; quyền vùng dùng any permission trong staffAreas, còn guard API theo yêu cầu cụ thể. Chuyển tab/bộ lọc không phải tạo Route mới. Các nút điều hướng component độc lập đang ẩn khi navigationInSidebar=true được giữ trong ma trận UI với nhãn riêng.
