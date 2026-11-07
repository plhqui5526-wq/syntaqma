# CP02 — Ma trận đủ 61 handler HTTP

Path đã ghép Controller prefix và method decorator; không có global prefix trong main.ts. Kiểm tra quyền sâu/sở hữu/phân công/phiên bản nằm ở service, không chỉ bảng decorator. Cookie/request guard đọc từ source; CP02 không gọi endpoint. API GET / thuộc cổng API, khác homepage Vite.

| Mã | HTTP | Luồng | Nơi sử dụng |
| --- | --- | --- | --- |
| [HTTP001](HTTP.md#http001) | `GET /api/administration/accounts` | [QT01](../flows/QT.md#qt01) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP002](HTTP.md#http002) | `GET /api/administration/role-events` | [QT05](../flows/QT.md#qt05) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP003](HTTP.md#http003) | `GET /api/administration/roles` | [QT02](../flows/QT.md#qt02) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP004](HTTP.md#http004) | `GET /api/administration/accounts/:id` | [QT01](../flows/QT.md#qt01), [QT06](../flows/QT.md#qt06) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP005](HTTP.md#http005) | `POST /api/administration/accounts/:id/role-assignments/:assignmentId/end` | [QT04](../flows/QT.md#qt04) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP006](HTTP.md#http006) | `POST /api/administration/accounts/:id/role-assignments` | [QT03](../flows/QT.md#qt03) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP007](HTTP.md#http007) | `POST /api/feedback/submissions/:id/ai-suggestion` | [AI02](../flows/AI.md#ai02), [AI03](../flows/AI.md#ai03), [AI04](../flows/AI.md#ai04) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP008](HTTP.md#http008) | `GET /api/feedback/submissions/:id/ai-suggestions` | [AI01](../flows/AI.md#ai01), [AI04](../flows/AI.md#ai04) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP009](HTTP.md#http009) | `GET /api/feedback/submissions/:id/ai-suggestions/:runId` | [AI05](../flows/AI.md#ai05) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP010](HTTP.md#http010) | `GET /` | [VH10](../flows/VH.md#vh10) | Công cụ/test HTTP; chưa thấy UI Vite gọi GET / của API |
| [HTTP011](HTTP.md#http011) | `GET /api/introduction` | [CH05](../flows/CH.md#ch05) | UI gọi nền ở HomePage; hiện chỉ console.log |
| [HTTP012](HTTP.md#http012) | `GET /api/assignments` | [PC02](../flows/PC.md#pc02) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP013](HTTP.md#http013) | `GET /api/assignments/:id` | [PC03](../flows/PC.md#pc03) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP014](HTTP.md#http014) | `GET /api/assignments/:id/candidates` | [PC04](../flows/PC.md#pc04) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP015](HTTP.md#http015) | `POST /api/assignments/:id/change` | [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08), [PC09](../flows/PC.md#pc09) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP016](HTTP.md#http016) | `POST /api/auth/register` | [TK04](../flows/TK.md#tk04) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP017](HTTP.md#http017) | `POST /api/auth/login` | [TK08](../flows/TK.md#tk08) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP018](HTTP.md#http018) | `GET /api/auth/session` | [CH06](../flows/CH.md#ch06), [CH07](../flows/CH.md#ch07) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP019](HTTP.md#http019) | `GET /api/auth/me` | [VH11](../flows/VH.md#vh11) | Test auth.integration gọi; chưa có UI/accountApi.me |
| [HTTP020](HTTP.md#http020) | `POST /api/auth/logout` | [TK10](../flows/TK.md#tk10) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP021](HTTP.md#http021) | `POST /api/auth/verify-email` | [TK06](../flows/TK.md#tk06) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP022](HTTP.md#http022) | `POST /api/auth/resend-verification` | [TK07](../flows/TK.md#tk07) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP023](HTTP.md#http023) | `GET /api/authoring/lessons/contexts` | [ND01](../flows/ND.md#nd01) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP024](HTTP.md#http024) | `GET /api/authoring/lessons` | [ND01](../flows/ND.md#nd01) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP025](HTTP.md#http025) | `POST /api/authoring/lessons` | [ND02](../flows/ND.md#nd02) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP026](HTTP.md#http026) | `GET /api/authoring/lessons/:id` | [ND01](../flows/ND.md#nd01), [ND07](../flows/ND.md#nd07) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP027](HTTP.md#http027) | `POST /api/authoring/lessons/:id/save` | [ND06](../flows/ND.md#nd06) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP028](HTTP.md#http028) | `POST /api/authoring/lessons/:id/submit` | [ND08](../flows/ND.md#nd08) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP029](HTTP.md#http029) | `GET /api/editorial/lessons` | [ND09](../flows/ND.md#nd09) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP030](HTTP.md#http030) | `GET /api/editorial/lessons/:id` | [ND07](../flows/ND.md#nd07), [ND09](../flows/ND.md#nd09) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP031](HTTP.md#http031) | `POST /api/editorial/lessons/:id/decision` | [ND10](../flows/ND.md#nd10), [ND11](../flows/ND.md#nd11) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP032](HTTP.md#http032) | `POST /api/editorial/lessons/:id/publish` | [ND12](../flows/ND.md#nd12) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP033](HTTP.md#http033) | `GET /api/feedback/submissions` | [PH01](../flows/PH.md#ph01) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP034](HTTP.md#http034) | `GET /api/feedback/submissions/:id` | [PH01](../flows/PH.md#ph01), [PH06](../flows/PH.md#ph06) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP035](HTTP.md#http035) | `POST /api/feedback/submissions/:id/draft` | [PH05](../flows/PH.md#ph05) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP036](HTTP.md#http036) | `POST /api/feedback/submissions/:id/publish` | [PH07](../flows/PH.md#ph07) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP037](HTTP.md#http037) | `GET /api/learning/catalog` | [HC01](../flows/HC.md#hc01) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP038](HTTP.md#http038) | `GET /api/learning/lessons/:id` | [HC06](../flows/HC.md#hc06), [HC14](../flows/HC.md#hc14) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP039](HTTP.md#http039) | `GET /api/learning/writing-tasks/:id` | [HC16](../flows/HC.md#hc16) | Có wrapper export nhưng chưa thấy UI gọi; writing page dùng POST writing/tasks/:id/open |
| [HTTP040](HTTP.md#http040) | `POST /api/learning/lessons/:id/open` | [HC06](../flows/HC.md#hc06), [HC14](../flows/HC.md#hc14) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP041](HTTP.md#http041) | `POST /api/learning/lessons/:id/progress` | [HC08](../flows/HC.md#hc08), [HC09](../flows/HC.md#hc09), [HC10](../flows/HC.md#hc10), [HC12](../flows/HC.md#hc12), [HC15](../flows/HC.md#hc15), [HC16](../flows/HC.md#hc16) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP042](HTTP.md#http042) | `GET /api/reports/mine` | [BC01](../flows/BC.md#bc01) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP043](HTTP.md#http043) | `GET /api/reports/team` | [BC02](../flows/BC.md#bc02) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP044](HTTP.md#http044) | `GET /api/reports/team/:id` | [BC03](../flows/BC.md#bc03) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP045](HTTP.md#http045) | `GET /api/reports/learners` | [BC06](../flows/BC.md#bc06) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP046](HTTP.md#http046) | `GET /api/writing-authoring/drafts/contexts` | [ND14](../flows/ND.md#nd14) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP047](HTTP.md#http047) | `GET /api/writing-authoring/drafts` | [ND14](../flows/ND.md#nd14) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP048](HTTP.md#http048) | `POST /api/writing-authoring/drafts` | [ND15](../flows/ND.md#nd15) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP049](HTTP.md#http049) | `GET /api/writing-authoring/drafts/:id` | [ND14](../flows/ND.md#nd14), [ND20](../flows/ND.md#nd20) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP050](HTTP.md#http050) | `POST /api/writing-authoring/drafts/:id/save` | [ND19](../flows/ND.md#nd19) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP051](HTTP.md#http051) | `POST /api/writing-authoring/drafts/:id/submit` | [ND22](../flows/ND.md#nd22) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP052](HTTP.md#http052) | `POST /api/writing-authoring/drafts/:id/successor` | [ND26](../flows/ND.md#nd26) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP053](HTTP.md#http053) | `GET /api/writing-editorial/drafts` | [ND23](../flows/ND.md#nd23) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP054](HTTP.md#http054) | `GET /api/writing-editorial/drafts/:id` | [ND20](../flows/ND.md#nd20), [ND23](../flows/ND.md#nd23) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP055](HTTP.md#http055) | `POST /api/writing-editorial/drafts/:id/decision` | [ND24](../flows/ND.md#nd24) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP056](HTTP.md#http056) | `POST /api/writing-editorial/drafts/:id/publish` | [ND25](../flows/ND.md#nd25) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP057](HTTP.md#http057) | `GET /api/writing/workspaces` | [BV02](../flows/BV.md#bv02) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP058](HTTP.md#http058) | `POST /api/writing/tasks/:id/open` | [BV01](../flows/BV.md#bv01) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP059](HTTP.md#http059) | `GET /api/writing/workspaces/:id` | [BV06](../flows/BV.md#bv06), [BV08](../flows/BV.md#bv08) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP060](HTTP.md#http060) | `POST /api/writing/workspaces/:id/draft` | [BV04](../flows/BV.md#bv04) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |
| [HTTP061](HTTP.md#http061) | `POST /api/writing/workspaces/:id/submissions` | [BV07](../flows/BV.md#bv07), [BV08](../flows/BV.md#bv08) | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

<a id="http001"></a>

## HTTP001 — GET /api/administration/accounts

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [QT01](../flows/QT.md#qt01) |
| Controller | [apps/api/src/administration/administration.controller.ts](../sources/VH-14.md#cp02-f056) · `AdministrationController.accounts`:35–39 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/administration/api.ts](../sources/VH-22.md#cp02-f176) · `administrationApi.accounts`:51–59 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.administration.accounts` | [apps/api/src/administration/administration.service.ts](../sources/VH-14.md#cp02-f058) · `AdministrationService.accounts`:17 | 38 |
| `parseAccountSearch` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAccountSearch`:14 | 38 |

<a id="http002"></a>

## HTTP002 — GET /api/administration/role-events

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [QT05](../flows/QT.md#qt05) |
| Controller | [apps/api/src/administration/administration.controller.ts](../sources/VH-14.md#cp02-f056) · `AdministrationController.events`:41–47 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/administration/api.ts](../sources/VH-22.md#cp02-f176) · `administrationApi.events`:89–98 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.administration.events` | [apps/api/src/administration/administration.service.ts](../sources/VH-14.md#cp02-f058) · `AdministrationService.events`:56 | 44 |
| `parseAdministrationId` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAdministrationId`:50 | 45 |

<a id="http003"></a>

## HTTP003 — GET /api/administration/roles

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [QT02](../flows/QT.md#qt02) |
| Controller | [apps/api/src/administration/administration.controller.ts](../sources/VH-14.md#cp02-f056) · `AdministrationController.roles`:49–53 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/administration/api.ts](../sources/VH-22.md#cp02-f176) · `administrationApi.roles`:65–78 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.administration.roles` | [apps/api/src/administration/administration.service.ts](../sources/VH-14.md#cp02-f058) · `AdministrationService.roles`:76 | 52 |

<a id="http004"></a>

## HTTP004 — GET /api/administration/accounts/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [QT01](../flows/QT.md#qt01), [QT06](../flows/QT.md#qt06) |
| Controller | [apps/api/src/administration/administration.controller.ts](../sources/VH-14.md#cp02-f056) · `AdministrationController.account`:55–59 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/administration/api.ts](../sources/VH-22.md#cp02-f176) · `administrationApi.account`:60–64 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.administration.account` | [apps/api/src/administration/administration.service.ts](../sources/VH-14.md#cp02-f058) · `AdministrationService.account`:105 | 58 |
| `parseAdministrationId` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAdministrationId`:50 | 58 |

<a id="http005"></a>

## HTTP005 — POST /api/administration/accounts/:id/role-assignments/:assignmentId/end

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [QT04](../flows/QT.md#qt04) |
| Controller | [apps/api/src/administration/administration.controller.ts](../sources/VH-14.md#cp02-f056) · `AdministrationController.end`:61–76 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/administration/api.ts](../sources/VH-22.md#cp02-f176) · `administrationApi.end`:79–88 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.administration.end` | [apps/api/src/administration/administration.service.ts](../sources/VH-14.md#cp02-f058) · `AdministrationService.end`:143 | 70 |
| `parseAdministrationId` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAdministrationId`:50 | 72 |
| `parseAdministrationId` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAdministrationId`:50 | 73 |
| `parseRoleReason` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseRoleReason`:37 | 74 |

<a id="http006"></a>

## HTTP006 — POST /api/administration/accounts/:id/role-assignments

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [QT03](../flows/QT.md#qt03) |
| Controller | [apps/api/src/administration/administration.controller.ts](../sources/VH-14.md#cp02-f056) · `AdministrationController.assign`:78–93 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/administration/api.ts](../sources/VH-22.md#cp02-f176) · `administrationApi.assign`:99–110 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.administration.assign` | [apps/api/src/administration/administration.service.ts](../sources/VH-14.md#cp02-f058) · `AdministrationService.assign`:231 | 88 |
| `parseAssignRole` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAssignRole`:23 | 91 |

<a id="http007"></a>

## HTTP007 — POST /api/feedback/submissions/:id/ai-suggestion

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [AI02](../flows/AI.md#ai02), [AI03](../flows/AI.md#ai03), [AI04](../flows/AI.md#ai04) |
| Controller | [apps/api/src/ai-feedback/ai-feedback.controller.ts](../sources/VH-14.md#cp02-f063) · `AiFeedbackController.create`:27–36 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `DANH_GIA_BAI_VIET` |
| Client | [apps/web/src/features/feedback/api.ts](../sources/VH-27.md#cp02-f195) · `aiFeedbackApi.create`:170–181 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.ai.create` | [apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/VH-07.md#cp02-f065) · `AiFeedbackService.create`:132 | 35 |
| `parseAiRequest` | [apps/api/src/ai-feedback/ai-contract.ts](../sources/VH-14.md#cp02-f062) · `parseAiRequest`:29 | 35 |

<a id="http008"></a>

## HTTP008 — GET /api/feedback/submissions/:id/ai-suggestions

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [AI01](../flows/AI.md#ai01), [AI04](../flows/AI.md#ai04) |
| Controller | [apps/api/src/ai-feedback/ai-feedback.controller.ts](../sources/VH-14.md#cp02-f063) · `AiFeedbackController.list`:37–41 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `DANH_GIA_BAI_VIET` |
| Client | [apps/web/src/features/feedback/api.ts](../sources/VH-27.md#cp02-f195) · `aiFeedbackApi.list`:152–160 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.ai.list` | [apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/VH-07.md#cp02-f065) · `AiFeedbackService.list`:96 | 40 |

<a id="http009"></a>

## HTTP009 — GET /api/feedback/submissions/:id/ai-suggestions/:runId

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [AI05](../flows/AI.md#ai05) |
| Controller | [apps/api/src/ai-feedback/ai-feedback.controller.ts](../sources/VH-14.md#cp02-f063) · `AiFeedbackController.get`:42–50 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `DANH_GIA_BAI_VIET` |
| Client | [apps/web/src/features/feedback/api.ts](../sources/VH-27.md#cp02-f195) · `aiFeedbackApi.get`:161–169 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.ai.get` | [apps/api/src/ai-feedback/ai-feedback.service.ts](../sources/VH-07.md#cp02-f065) · `AiFeedbackService.get`:115 | 49 |

<a id="http010"></a>

## HTTP010 — GET /

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [VH10](../flows/VH.md#vh10) |
| Controller | [apps/api/src/app.controller.ts](../sources/VH-14.md#cp02-f070) · `AppController.getIntroduction`:8–11 |
| Guard | Không có @UseGuards được khai báo ở controller/method này |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | Chưa có wrapper UI trực tiếp |
| Phạm vi dùng | Công cụ/test HTTP; chưa thấy UI Vite gọi GET / của API |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.appService.getIntroduction` | [apps/api/src/app.service.ts](../sources/VH-14.md#cp02-f072) · `AppService.getIntroduction`:5 | 10 |

<a id="http011"></a>

## HTTP011 — GET /api/introduction

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [CH05](../flows/CH.md#ch05) |
| Controller | [apps/api/src/app.controller.ts](../sources/VH-14.md#cp02-f070) · `AppController.getIntroductionApi`:13–18 |
| Guard | Không có @UseGuards được khai báo ở controller/method này |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | [apps/web/src/features/home/pages/HomePage.tsx](../sources/VH-27.md#cp02-f210):1–37 |
| Phạm vi dùng | UI gọi nền ở HomePage; hiện chỉ console.log |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.appService.getIntroduction` | [apps/api/src/app.service.ts](../sources/VH-14.md#cp02-f072) · `AppService.getIntroduction`:5 | 16 |

<a id="http012"></a>

## HTTP012 — GET /api/assignments

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [PC02](../flows/PC.md#pc02) |
| Controller | [apps/api/src/assignments/assignment.controller.ts](../sources/VH-15.md#cp02-f073) · `AssignmentController.list`:30–34 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/assignments/api.ts](../sources/VH-23.md#cp02-f182) · `assignmentApi.list`:53–62 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.assignments.list` | [apps/api/src/assignments/assignment.service.ts](../sources/VH-15.md#cp02-f075) · `AssignmentService.list`:38 | 33 |

<a id="http013"></a>

## HTTP013 — GET /api/assignments/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [PC03](../flows/PC.md#pc03) |
| Controller | [apps/api/src/assignments/assignment.controller.ts](../sources/VH-15.md#cp02-f073) · `AssignmentController.detail`:36–40 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/assignments/api.ts](../sources/VH-23.md#cp02-f182) · `assignmentApi.detail`:63–67 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.assignments.detail` | [apps/api/src/assignments/assignment.service.ts](../sources/VH-15.md#cp02-f075) · `AssignmentService.detail`:115 | 39 |
| `parseAdministrationId` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAdministrationId`:50 | 39 |

<a id="http014"></a>

## HTTP014 — GET /api/assignments/:id/candidates

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [PC04](../flows/PC.md#pc04) |
| Controller | [apps/api/src/assignments/assignment.controller.ts](../sources/VH-15.md#cp02-f073) · `AssignmentController.candidates`:42–46 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/assignments/api.ts](../sources/VH-23.md#cp02-f182) · `assignmentApi.candidates`:68–89 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.assignments.candidates` | [apps/api/src/assignments/assignment.service.ts](../sources/VH-15.md#cp02-f075) · `AssignmentService.candidates`:141 | 45 |
| `parseAdministrationId` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAdministrationId`:50 | 45 |

<a id="http015"></a>

## HTTP015 — POST /api/assignments/:id/change

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08), [PC09](../flows/PC.md#pc09) |
| Controller | [apps/api/src/assignments/assignment.controller.ts](../sources/VH-15.md#cp02-f073) · `AssignmentController.change`:48–61 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/assignments/api.ts](../sources/VH-23.md#cp02-f182) · `assignmentApi.change`:90–97 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.assignments.change` | [apps/api/src/assignments/assignment.service.ts](../sources/VH-15.md#cp02-f075) · `AssignmentService.change`:166 | 56 |
| `parseAdministrationId` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAdministrationId`:50 | 58 |
| `assignmentInput` | [apps/api/src/assignments/assignment.validation.ts](../sources/VH-15.md#cp02-f077) · `assignmentInput`:12 | 59 |

<a id="http016"></a>

## HTTP016 — POST /api/auth/register

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [TK04](../flows/TK.md#tk04) |
| Controller | [apps/api/src/auth/auth.controller.ts](../sources/VH-15.md#cp02-f082) · `AuthController.register`:40–44 |
| Guard | `AuthRequestGuard` |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | [apps/web/src/features/account/api.ts](../sources/VH-21.md#cp02-f165) · `accountApi.register`:30–42 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.auth.register` | [apps/api/src/auth/auth.service.ts](../sources/VH-07.md#cp02-f084) · `AuthService.register`:38 | 43 |
| `parseRegisterInput` | [apps/api/src/auth/auth.validation.ts](../sources/VH-15.md#cp02-f086) · `parseRegisterInput`:177 | 43 |

<a id="http017"></a>

## HTTP017 — POST /api/auth/login

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [TK08](../flows/TK.md#tk08) |
| Controller | [apps/api/src/auth/auth.controller.ts](../sources/VH-15.md#cp02-f082) · `AuthController.login`:46–65 |
| Guard | `AuthRequestGuard` |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | [apps/web/src/features/account/api.ts](../sources/VH-21.md#cp02-f165) · `accountApi.login`:25–29 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.auth.login` | [apps/api/src/auth/auth.service.ts](../sources/VH-07.md#cp02-f084) · `AuthService.login`:109 | 54 |
| `parseLoginInput` | [apps/api/src/auth/auth.validation.ts](../sources/VH-15.md#cp02-f086) · `parseLoginInput`:192 | 54 |
| `this.sessions.revoke` | [apps/api/src/auth/session.service.ts](../sources/VH-16.md#cp02-f096) · `SessionService.revoke`:149 | 58 |
| `readSessionCookie` | [apps/api/src/auth/session-cookie.ts](../sources/VH-16.md#cp02-f095) · `readSessionCookie`:6 | 58 |
| `cookieOptions` | [apps/api/src/auth/session-cookie.ts](../sources/VH-16.md#cp02-f095) · `cookieOptions`:19 | 62 |

<a id="http018"></a>

## HTTP018 — GET /api/auth/session

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [CH06](../flows/CH.md#ch06), [CH07](../flows/CH.md#ch07) |
| Controller | [apps/api/src/auth/auth.controller.ts](../sources/VH-15.md#cp02-f082) · `AuthController.session`:67–71 |
| Guard | `AuthRequestGuard` |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | [apps/web/src/features/account/api.ts](../sources/VH-21.md#cp02-f165) · `accountApi.session`:22–24 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.sessions.get` | [apps/api/src/auth/session.service.ts](../sources/VH-16.md#cp02-f096) · `SessionService.get`:128 | 70 |
| `readSessionCookie` | [apps/api/src/auth/session-cookie.ts](../sources/VH-16.md#cp02-f095) · `readSessionCookie`:6 | 70 |

<a id="http019"></a>

## HTTP019 — GET /api/auth/me

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [VH11](../flows/VH.md#vh11) |
| Controller | [apps/api/src/auth/auth.controller.ts](../sources/VH-15.md#cp02-f082) · `AuthController.me`:73–78 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard` |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | Chưa có wrapper UI trực tiếp |
| Phạm vi dùng | Test auth.integration gọi; chưa có UI/accountApi.me |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

Chưa nối được lời gọi nội bộ; xem đầy đủ handler trong phần mã.

<a id="http020"></a>

## HTTP020 — POST /api/auth/logout

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [TK10](../flows/TK.md#tk10) |
| Controller | [apps/api/src/auth/auth.controller.ts](../sources/VH-15.md#cp02-f082) · `AuthController.logout`:80–89 |
| Guard | `AuthRequestGuard` |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | [apps/web/src/features/account/api.ts](../sources/VH-21.md#cp02-f165) · `accountApi.logout`:49–51 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.sessions.revoke` | [apps/api/src/auth/session.service.ts](../sources/VH-16.md#cp02-f096) · `SessionService.revoke`:149 | 87 |
| `readSessionCookie` | [apps/api/src/auth/session-cookie.ts](../sources/VH-16.md#cp02-f095) · `readSessionCookie`:6 | 87 |
| `cookieOptions` | [apps/api/src/auth/session-cookie.ts](../sources/VH-16.md#cp02-f095) · `cookieOptions`:19 | 88 |

<a id="http021"></a>

## HTTP021 — POST /api/auth/verify-email

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [TK06](../flows/TK.md#tk06) |
| Controller | [apps/api/src/auth/auth.controller.ts](../sources/VH-15.md#cp02-f082) · `AuthController.verify`:91–98 |
| Guard | `AuthRequestGuard` |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | [apps/web/src/features/account/api.ts](../sources/VH-21.md#cp02-f165) · `accountApi.verify`:43–45 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `parseVerificationInput` | [apps/api/src/auth/auth.validation.ts](../sources/VH-15.md#cp02-f086) · `parseVerificationInput`:147 | 95 |
| `this.verification.confirm` | [apps/api/src/auth/email-verification.service.ts](../sources/VH-15.md#cp02-f087) · `EmailVerificationService.confirm`:95 | 96 |

<a id="http022"></a>

## HTTP022 — POST /api/auth/resend-verification

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [TK07](../flows/TK.md#tk07) |
| Controller | [apps/api/src/auth/auth.controller.ts](../sources/VH-15.md#cp02-f082) · `AuthController.resend`:100–109 |
| Guard | `AuthRequestGuard` |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | [apps/web/src/features/account/api.ts](../sources/VH-21.md#cp02-f165) · `accountApi.resend`:46–48 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.verification.resend` | [apps/api/src/auth/email-verification.service.ts](../sources/VH-15.md#cp02-f087) · `EmailVerificationService.resend`:69 | 104 |
| `parseEmailInput` | [apps/api/src/auth/auth.validation.ts](../sources/VH-15.md#cp02-f086) · `parseEmailInput`:141 | 104 |

<a id="http023"></a>

## HTTP023 — GET /api/authoring/lessons/contexts

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND01](../flows/ND.md#nd01) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `AuthoringController.contexts`:27–29 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.contexts`:66–80 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.contexts` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.contexts`:24 | 28 |

<a id="http024"></a>

## HTTP024 — GET /api/authoring/lessons

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND01](../flows/ND.md#nd01) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `AuthoringController.list`:30–34 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.list`:81–105 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.list` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.list`:32 | 33 |

<a id="http025"></a>

## HTTP025 — POST /api/authoring/lessons

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND02](../flows/ND.md#nd02) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `AuthoringController.create`:35–42 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.create`:106–110 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.create` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.create`:56 | 41 |

<a id="http026"></a>

## HTTP026 — GET /api/authoring/lessons/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND01](../flows/ND.md#nd01), [ND07](../flows/ND.md#nd07) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `AuthoringController.get`:43–48 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.get`:111–117 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.get` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.get`:179 | 47 |

<a id="http027"></a>

## HTTP027 — POST /api/authoring/lessons/:id/save

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND06](../flows/ND.md#nd06) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `AuthoringController.save`:49–55 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.save`:118–126 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.save` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.save`:184 | 54 |
| `parseLesson` | [apps/api/src/authoring/authoring.validation.ts](../sources/VH-16.md#cp02-f101) · `parseLesson`:47 | 54 |

<a id="http028"></a>

## HTTP028 — POST /api/authoring/lessons/:id/submit

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND08](../flows/ND.md#nd08) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `AuthoringController.submit`:56–69 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.submit`:127–134 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.submit` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.submit`:228 | 64 |
| `revisionInput` | [apps/api/src/authoring/authoring.validation.ts](../sources/VH-16.md#cp02-f101) · `revisionInput`:35 | 67 |

<a id="http029"></a>

## HTTP029 — GET /api/editorial/lessons

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND09](../flows/ND.md#nd09) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `EditorialController.list`:76–80 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `KIEM_DUYET_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.list`:81–105 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.list` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.list`:32 | 79 |

<a id="http030"></a>

## HTTP030 — GET /api/editorial/lessons/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND07](../flows/ND.md#nd07), [ND09](../flows/ND.md#nd09) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `EditorialController.get`:81–86 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `KIEM_DUYET_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.get`:111–117 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.get` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.get`:179 | 85 |

<a id="http031"></a>

## HTTP031 — POST /api/editorial/lessons/:id/decision

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND10](../flows/ND.md#nd10), [ND11](../flows/ND.md#nd11) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `EditorialController.decide`:87–118 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `KIEM_DUYET_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.decide`:135–147 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `revisionInput` | [apps/api/src/authoring/authoring.validation.ts](../sources/VH-16.md#cp02-f101) · `revisionInput`:35 | 101 |
| `this.service.decide` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.decide`:268 | 111 |

<a id="http032"></a>

## HTTP032 — POST /api/editorial/lessons/:id/publish

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND12](../flows/ND.md#nd12) |
| Controller | [apps/api/src/authoring/authoring.controller.ts](../sources/VH-16.md#cp02-f097) · `EditorialController.publish`:119–132 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `KIEM_DUYET_NOI_DUNG` |
| Client | [apps/web/src/features/authoring/api.ts](../sources/VH-24.md#cp02-f187) · `authoringApi.publish`:148–155 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.publish` | [apps/api/src/authoring/authoring.service.ts](../sources/VH-16.md#cp02-f099) · `AuthoringService.publish`:311 | 127 |
| `revisionInput` | [apps/api/src/authoring/authoring.validation.ts](../sources/VH-16.md#cp02-f101) · `revisionInput`:35 | 130 |

<a id="http033"></a>

## HTTP033 — GET /api/feedback/submissions

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [PH01](../flows/PH.md#ph01) |
| Controller | [apps/api/src/feedback/feedback.controller.ts](../sources/VH-17.md#cp02-f105) · `FeedbackController.list`:27–31 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `DANH_GIA_BAI_VIET` |
| Client | [apps/web/src/features/feedback/api.ts](../sources/VH-27.md#cp02-f195) · `feedbackApi.list`:72–90 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.feedback.list` | [apps/api/src/feedback/feedback.service.ts](../sources/VH-17.md#cp02-f107) · `FeedbackService.list`:20 | 30 |

<a id="http034"></a>

## HTTP034 — GET /api/feedback/submissions/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [PH01](../flows/PH.md#ph01), [PH06](../flows/PH.md#ph06) |
| Controller | [apps/api/src/feedback/feedback.controller.ts](../sources/VH-17.md#cp02-f105) · `FeedbackController.get`:32–37 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `DANH_GIA_BAI_VIET` |
| Client | [apps/web/src/features/feedback/api.ts](../sources/VH-27.md#cp02-f195) · `feedbackApi.get`:91–95 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.feedback.get` | [apps/api/src/feedback/feedback.service.ts](../sources/VH-17.md#cp02-f107) · `FeedbackService.get`:57 | 36 |

<a id="http035"></a>

## HTTP035 — POST /api/feedback/submissions/:id/draft

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [PH05](../flows/PH.md#ph05) |
| Controller | [apps/api/src/feedback/feedback.controller.ts](../sources/VH-17.md#cp02-f105) · `FeedbackController.save`:38–44 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `DANH_GIA_BAI_VIET` |
| Client | [apps/web/src/features/feedback/api.ts](../sources/VH-27.md#cp02-f195) · `feedbackApi.save`:96–111 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.feedback.save` | [apps/api/src/feedback/feedback.service.ts](../sources/VH-17.md#cp02-f107) · `FeedbackService.save`:81 | 43 |
| `parseFeedback` | [apps/api/src/feedback/feedback.validation.ts](../sources/VH-17.md#cp02-f108) · `parseFeedback`:10 | 43 |

<a id="http036"></a>

## HTTP036 — POST /api/feedback/submissions/:id/publish

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [PH07](../flows/PH.md#ph07) |
| Controller | [apps/api/src/feedback/feedback.controller.ts](../sources/VH-17.md#cp02-f105) · `FeedbackController.publish`:45–66 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `DANH_GIA_BAI_VIET` |
| Client | [apps/web/src/features/feedback/api.ts](../sources/VH-27.md#cp02-f195) · `feedbackApi.publish`:112–123 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.feedback.publish` | [apps/api/src/feedback/feedback.service.ts](../sources/VH-17.md#cp02-f107) · `FeedbackService.publish`:176 | 60 |

<a id="http037"></a>

## HTTP037 — GET /api/learning/catalog

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [HC01](../flows/HC.md#hc01) |
| Controller | [apps/api/src/learning/learning.controller.ts](../sources/VH-18.md#cp02-f116) · `LearningController.catalogPage`:34–44 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/learning/api.ts](../sources/VH-30.md#cp02-f225) · `learningApi.catalog`:141–145 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.catalog.catalog` | [apps/api/src/learning/catalog.service.ts](../sources/VH-17.md#cp02-f110) · `CatalogService.catalog`:17 | 40 |
| `parseSpace` | [apps/api/src/learning/learning-space.ts](../sources/VH-17.md#cp02-f114) · `parseSpace`:5 | 42 |

<a id="http038"></a>

## HTTP038 — GET /api/learning/lessons/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [HC06](../flows/HC.md#hc06), [HC14](../flows/HC.md#hc14) |
| Controller | [apps/api/src/learning/learning.controller.ts](../sources/VH-18.md#cp02-f116) · `LearningController.lesson`:46–58 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/learning/api.ts](../sources/VH-30.md#cp02-f225) · `learningApi.lesson`:146–152 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.catalog.accessibleLesson` | [apps/api/src/learning/catalog.service.ts](../sources/VH-17.md#cp02-f110) · `CatalogService.accessibleLesson`:204 | 53 |
| `parseSpace` | [apps/api/src/learning/learning-space.ts](../sources/VH-17.md#cp02-f114) · `parseSpace`:5 | 56 |

<a id="http039"></a>

## HTTP039 — GET /api/learning/writing-tasks/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [HC16](../flows/HC.md#hc16) |
| Controller | [apps/api/src/learning/learning.controller.ts](../sources/VH-18.md#cp02-f116) · `LearningController.writingTask`:60–72 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/learning/api.ts](../sources/VH-30.md#cp02-f225) · `learningApi.writingTask`:134–140 |
| Phạm vi dùng | Có wrapper export nhưng chưa thấy UI gọi; writing page dùng POST writing/tasks/:id/open |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.catalog.writingTask` | [apps/api/src/learning/catalog.service.ts](../sources/VH-17.md#cp02-f110) · `CatalogService.writingTask`:177 | 67 |
| `parseSpace` | [apps/api/src/learning/learning-space.ts](../sources/VH-17.md#cp02-f114) · `parseSpace`:5 | 70 |

Đã tìm tên learningApi.writingTask trong UI: chỉ thấy khai báo wrapper; kiểm thử learning.integration có gọi đường dẫn này. Không dùng làm bằng chứng trang viết hiện gọi GET này.

<a id="http040"></a>

## HTTP040 — POST /api/learning/lessons/:id/open

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [HC06](../flows/HC.md#hc06), [HC14](../flows/HC.md#hc14) |
| Controller | [apps/api/src/learning/learning.controller.ts](../sources/VH-18.md#cp02-f116) · `LearningController.open`:74–87 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/learning/api.ts](../sources/VH-30.md#cp02-f225) · `learningApi.open`:153–160 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.progress.open` | [apps/api/src/learning/progress.service.ts](../sources/VH-18.md#cp02-f120) · `ProgressService.open`:89 | 82 |
| `parseSpace` | [apps/api/src/learning/learning-space.ts](../sources/VH-17.md#cp02-f114) · `parseSpace`:5 | 85 |

<a id="http041"></a>

## HTTP041 — POST /api/learning/lessons/:id/progress

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [HC08](../flows/HC.md#hc08), [HC09](../flows/HC.md#hc09), [HC10](../flows/HC.md#hc10), [HC12](../flows/HC.md#hc12), [HC15](../flows/HC.md#hc15), [HC16](../flows/HC.md#hc16) |
| Controller | [apps/api/src/learning/learning.controller.ts](../sources/VH-18.md#cp02-f116) · `LearningController.save`:89–104 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/learning/api.ts](../sources/VH-30.md#cp02-f225) · `learningApi.save`:161–168 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.progress.save` | [apps/api/src/learning/progress.service.ts](../sources/VH-18.md#cp02-f120) · `ProgressService.save`:106 | 98 |
| `parseProgressInput` | [apps/api/src/learning/grading.ts](../sources/VH-17.md#cp02-f112) · `parseProgressInput`:41 | 101 |
| `parseSpace` | [apps/api/src/learning/learning-space.ts](../sources/VH-17.md#cp02-f114) · `parseSpace`:5 | 102 |

Một handler có các action visit/read/answer/continue/reading-part/back; read có mã nhưng UI hiện không gửi riêng action này. Nhánh cụ thể xem HC08–HC16.

<a id="http042"></a>

## HTTP042 — GET /api/reports/mine

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BC01](../flows/BC.md#bc01) |
| Controller | [apps/api/src/reports/reports.controller.ts](../sources/VH-18.md#cp02-f122) · `ReportsController.mine`:28–44 |
| Guard | `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | Không có RequirePermissions; kiểm tra phiên/điều kiện nội bộ vẫn có thể áp dụng |
| Client | [apps/web/src/features/reports/api.ts](../sources/VH-32.md#cp02-f238) · `reportsApi.load`:112–131 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `reportQuery` | [apps/api/src/reports/reports.validation.ts](../sources/VH-18.md#cp02-f127) · `reportQuery`:8 | 34 |
| `this.reports.person` | [apps/api/src/reports/reports.service.ts](../sources/VH-18.md#cp02-f125) · `ReportsService.person`:77 | 43 |

ReportsController.mine còn kiểm tra rolePermissions từ query trước khi đọc báo cáo chính tài khoản.

<a id="http043"></a>

## HTTP043 — GET /api/reports/team

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BC02](../flows/BC.md#bc02) |
| Controller | [apps/api/src/reports/reports.controller.ts](../sources/VH-18.md#cp02-f122) · `ReportsController.team`:45–50 |
| Guard | `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/reports/api.ts](../sources/VH-32.md#cp02-f238) · `reportsApi.load`:112–131 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `RequirePermissions` | [apps/api/src/auth/access.guard.ts](../sources/VH-15.md#cp02-f079) · `RequirePermissions`:18 | 46 |
| `this.reports.team` | [apps/api/src/reports/reports.service.ts](../sources/VH-18.md#cp02-f125) · `ReportsService.team`:118 | 49 |
| `reportQuery` | [apps/api/src/reports/reports.validation.ts](../sources/VH-18.md#cp02-f127) · `reportQuery`:8 | 49 |

<a id="http044"></a>

## HTTP044 — GET /api/reports/team/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BC03](../flows/BC.md#bc03) |
| Controller | [apps/api/src/reports/reports.controller.ts](../sources/VH-18.md#cp02-f122) · `ReportsController.person`:51–56 |
| Guard | `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/reports/api.ts](../sources/VH-32.md#cp02-f238) · `reportsApi.load`:112–131 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `RequirePermissions` | [apps/api/src/auth/access.guard.ts](../sources/VH-15.md#cp02-f079) · `RequirePermissions`:18 | 52 |
| `this.reports.person` | [apps/api/src/reports/reports.service.ts](../sources/VH-18.md#cp02-f125) · `ReportsService.person`:77 | 55 |
| `reportQuery` | [apps/api/src/reports/reports.validation.ts](../sources/VH-18.md#cp02-f127) · `reportQuery`:8 | 55 |
| `parseAdministrationId` | [apps/api/src/administration/administration.validation.ts](../sources/VH-14.md#cp02-f060) · `parseAdministrationId`:50 | 55 |

<a id="http045"></a>

## HTTP045 — GET /api/reports/learners

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BC06](../flows/BC.md#bc06) |
| Controller | [apps/api/src/reports/reports.controller.ts](../sources/VH-18.md#cp02-f122) · `ReportsController.learners`:57–65 |
| Guard | `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `VAN_HANH_HE_THONG` |
| Client | [apps/web/src/features/reports/api.ts](../sources/VH-32.md#cp02-f238) · `reportsApi.load`:112–131 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `RequirePermissions` | [apps/api/src/auth/access.guard.ts](../sources/VH-15.md#cp02-f079) · `RequirePermissions`:18 | 58 |
| `this.reports.learners` | [apps/api/src/reports/reports.service.ts](../sources/VH-18.md#cp02-f125) · `ReportsService.learners`:160 | 61 |
| `reportQuery` | [apps/api/src/reports/reports.validation.ts](../sources/VH-18.md#cp02-f127) · `reportQuery`:8 | 62 |
| `inactivityDays` | [apps/api/src/reports/reports.validation.ts](../sources/VH-18.md#cp02-f127) · `inactivityDays`:63 | 63 |

<a id="http046"></a>

## HTTP046 — GET /api/writing-authoring/drafts/contexts

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND14](../flows/ND.md#nd14) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingAuthoringController.contexts`:28–30 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.contexts`:73–87 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.contexts` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.contexts`:30 | 29 |

<a id="http047"></a>

## HTTP047 — GET /api/writing-authoring/drafts

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND14](../flows/ND.md#nd14) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingAuthoringController.list`:31–35 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.list`:88–108 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.list` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.list`:33 | 34 |

<a id="http048"></a>

## HTTP048 — POST /api/writing-authoring/drafts

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND15](../flows/ND.md#nd15) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingAuthoringController.create`:36–48 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.create`:109–111 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.create` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.create`:56 | 42 |

<a id="http049"></a>

## HTTP049 — GET /api/writing-authoring/drafts/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND14](../flows/ND.md#nd14), [ND20](../flows/ND.md#nd20) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingAuthoringController.get`:49–54 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.get`:112–116 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.get` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.get`:204 | 53 |

<a id="http050"></a>

## HTTP050 — POST /api/writing-authoring/drafts/:id/save

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND19](../flows/ND.md#nd19) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingAuthoringController.save`:55–61 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.save`:117–125 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.save` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.save`:209 | 60 |
| `parseTask` | [apps/api/src/writing-authoring/contracts.ts](../sources/VH-18.md#cp02-f129) · `parseTask`:24 | 60 |

<a id="http051"></a>

## HTTP051 — POST /api/writing-authoring/drafts/:id/submit

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND22](../flows/ND.md#nd22) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingAuthoringController.submit`:62–75 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.submit`:126–133 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.submit` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.submit`:254 | 70 |
| `revisionInput` | [apps/api/src/authoring/authoring.validation.ts](../sources/VH-16.md#cp02-f101) · `revisionInput`:35 | 73 |

<a id="http052"></a>

## HTTP052 — POST /api/writing-authoring/drafts/:id/successor

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND26](../flows/ND.md#nd26) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingAuthoringController.successor`:76–89 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `BIEN_SOAN_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.successor`:134–141 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.successor` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.successor`:356 | 84 |
| `revisionInput` | [apps/api/src/authoring/authoring.validation.ts](../sources/VH-16.md#cp02-f101) · `revisionInput`:35 | 87 |

<a id="http053"></a>

## HTTP053 — GET /api/writing-editorial/drafts

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND23](../flows/ND.md#nd23) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingEditorialController.list`:96–100 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `KIEM_DUYET_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.list`:88–108 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.list` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.list`:33 | 99 |

<a id="http054"></a>

## HTTP054 — GET /api/writing-editorial/drafts/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND20](../flows/ND.md#nd20), [ND23](../flows/ND.md#nd23) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingEditorialController.get`:101–106 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `KIEM_DUYET_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.get`:112–116 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.get` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.get`:204 | 105 |

<a id="http055"></a>

## HTTP055 — POST /api/writing-editorial/drafts/:id/decision

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND24](../flows/ND.md#nd24) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingEditorialController.decide`:107–136 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `KIEM_DUYET_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.decide`:142–156 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `revisionInput` | [apps/api/src/authoring/authoring.validation.ts](../sources/VH-16.md#cp02-f101) · `revisionInput`:35 | 121 |
| `this.service.decide` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.decide`:286 | 129 |

<a id="http056"></a>

## HTTP056 — POST /api/writing-editorial/drafts/:id/publish

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [ND25](../flows/ND.md#nd25) |
| Controller | [apps/api/src/writing-authoring/writing-authoring.controller.ts](../sources/VH-19.md#cp02-f132) · `WritingEditorialController.publish`:137–150 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `KIEM_DUYET_NOI_DUNG` |
| Client | [apps/web/src/features/writing-authoring/api.ts](../sources/VH-35.md#cp02-f254) · `writingAuthoringApi.publish`:157–164 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.service.publish` | [apps/api/src/writing-authoring/writing-authoring.service.ts](../sources/VH-19.md#cp02-f134) · `WritingAuthoringService.publish`:329 | 145 |
| `revisionInput` | [apps/api/src/authoring/authoring.validation.ts](../sources/VH-16.md#cp02-f101) · `revisionInput`:35 | 148 |

<a id="http057"></a>

## HTTP057 — GET /api/writing/workspaces

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BV02](../flows/BV.md#bv02) |
| Controller | [apps/api/src/writing/writing.controller.ts](../sources/VH-19.md#cp02-f135) · `WritingController.list`:29–33 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/writing/api.ts](../sources/VH-36.md#cp02-f262) · `writingApi.list`:85–100 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.writing.list` | [apps/api/src/writing/writing.service.ts](../sources/VH-19.md#cp02-f137) · `WritingService.list`:27 | 32 |

<a id="http058"></a>

## HTTP058 — POST /api/writing/tasks/:id/open

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BV01](../flows/BV.md#bv01) |
| Controller | [apps/api/src/writing/writing.controller.ts](../sources/VH-19.md#cp02-f135) · `WritingController.open`:34–47 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/writing/api.ts](../sources/VH-36.md#cp02-f262) · `writingApi.open`:101–108 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.writing.open` | [apps/api/src/writing/writing.service.ts](../sources/VH-19.md#cp02-f137) · `WritingService.open`:40 | 42 |
| `parseSpace` | [apps/api/src/learning/learning-space.ts](../sources/VH-17.md#cp02-f114) · `parseSpace`:5 | 45 |

<a id="http059"></a>

## HTTP059 — GET /api/writing/workspaces/:id

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BV06](../flows/BV.md#bv06), [BV08](../flows/BV.md#bv08) |
| Controller | [apps/api/src/writing/writing.controller.ts](../sources/VH-19.md#cp02-f135) · `WritingController.get`:48–52 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/writing/api.ts](../sources/VH-36.md#cp02-f262) · `writingApi.get`:109–113 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.writing.get` | [apps/api/src/writing/writing.service.ts](../sources/VH-19.md#cp02-f137) · `WritingService.get`:147 | 51 |

<a id="http060"></a>

## HTTP060 — POST /api/writing/workspaces/:id/draft

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BV04](../flows/BV.md#bv04) |
| Controller | [apps/api/src/writing/writing.controller.ts](../sources/VH-19.md#cp02-f135) · `WritingController.save`:53–66 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/writing/api.ts](../sources/VH-36.md#cp02-f262) · `writingApi.save`:114–121 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.writing.save` | [apps/api/src/writing/writing.service.ts](../sources/VH-19.md#cp02-f137) · `WritingService.save`:187 | 61 |
| `draftInput` | [apps/api/src/writing/writing.validation.ts](../sources/VH-19.md#cp02-f138) · `draftInput`:17 | 64 |

<a id="http061"></a>

## HTTP061 — POST /api/writing/workspaces/:id/submissions

| Mục | Đối chiếu |
| --- | --- |
| Luồng | [BV07](../flows/BV.md#bv07), [BV08](../flows/BV.md#bv08) |
| Controller | [apps/api/src/writing/writing.controller.ts](../sources/VH-19.md#cp02-f135) · `WritingController.submit`:67–80 |
| Guard | `AuthRequestGuard`, `SessionAuthGuard`, `PermissionGuard` |
| Quyền decorator | `HOC_KHOA_HOC` |
| Client | [apps/web/src/features/writing/api.ts](../sources/VH-36.md#cp02-f262) · `writingApi.submit`:122–129 |
| Phạm vi dùng | Có wrapper và màn hình gọi trực tiếp hoặc qua handler/effect |

Các hàm nội bộ được nối trực tiếp trong handler (gồm validation trước service):

| Biểu thức gọi | Định nghĩa đích | Dòng gọi |
| --- | --- | --- |
| `this.writing.submit` | [apps/api/src/writing/writing.service.ts](../sources/VH-19.md#cp02-f137) · `WritingService.submit`:224 | 75 |
| `writingInput` | [apps/api/src/writing/writing.validation.ts](../sources/VH-19.md#cp02-f138) · `writingInput`:3 | 78 |
