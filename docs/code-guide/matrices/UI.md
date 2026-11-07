# CP02 — Ma trận điều khiển, form, liên kết và thao tác native

Có 384 vị trí cú pháp, không phải 384 nút khác nhau nhìn thấy cùng lúc. Bao gồm input/button/form, Link/Navigate, callback chuyển tiếp ở component, phần native details/summary và handler bàn phím/pointer/blur/select. Nhánh/disabled/readOnly/inert và biểu thức handler giữ đầy đủ trong JSON; mã nguồn nguyên vẹn ở các phần mã CP02.

Mỗi mục có dòng và luồng cụ thể. Bấm/chạm/Enter/Tab/native mở summary theo CH14/CH17; một điều khiển có thể phục vụ nhiều luồng theo mode/action. Không gán mỗi trường nhập thành một endpoint riêng.

<a id="ui0001"></a>

**UI0001 — Button** · [apps/web/src/features/account/AccountPage.tsx](../sources/VH-20.md#cp02-f158):50 · [CH07](../flows/CH.md#ch07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountPage.<onClick callback @50>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => void refresh()}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0002"></a>

**UI0002 — Navigate** · [apps/web/src/features/account/AccountPage.tsx](../sources/VH-20.md#cp02-f158):56 · [CH08](../flows/CH.md#ch08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountPage` |
| Nhận diện | `{"to":"\"/login\""}` |
| Phân loại | router-redirect |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0003"></a>

**UI0003 — Link** · [apps/web/src/features/account/AccountPage.tsx](../sources/VH-20.md#cp02-f158):87 · [TK10](../flows/TK.md#tk10)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountPage` |
| Nhận diện | `{"to":"\"/account\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `confirmLogout` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0004"></a>

**UI0004 — Link** · [apps/web/src/features/account/AccountPage.tsx](../sources/VH-20.md#cp02-f158):89 · [CH11](../flows/CH.md#ch11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountPage.<accessibleStaffAreas(session.user).map callback @88>` |
| Nhận diện | `{"to":"{area.path}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0005"></a>

**UI0005 — Link** · [apps/web/src/features/account/AccountPage.tsx](../sources/VH-20.md#cp02-f158):94 · [CH09](../flows/CH.md#ch09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountPage` |
| Nhận diện | `{"to":"\"/learn\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `session.user.permissions.includes('HOC_KHOA_HOC')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0006"></a>

**UI0006 — Button** · [apps/web/src/features/account/AccountPage.tsx](../sources/VH-20.md#cp02-f158):96 · [CH07](../flows/CH.md#ch07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountPage` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void refresh()}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0007"></a>

**UI0007 — Button** · [apps/web/src/features/account/AccountPage.tsx](../sources/VH-20.md#cp02-f158):103 · [TK10](../flows/TK.md#tk10)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountPage.<onClick callback @103>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void logout()}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0008"></a>

**UI0008 — Link** · [apps/web/src/features/account/AccountPage.tsx](../sources/VH-20.md#cp02-f158):106 · [TK09](../flows/TK.md#tk09), [CH02](../flows/CH.md#ch02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountPage` |
| Nhận diện | `{"to":"\"/\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0009"></a>

**UI0009 — Navigate** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):36 · [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"to":"{signInDestination(session.user, state?.returnTo)}"}` |
| Phân loại | router-redirect |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0010"></a>

**UI0010 — Link** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):95 · [TK07](../flows/TK.md#tk07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"to":"\"/resend-verification\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0011"></a>

**UI0011 — Link** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):96 · [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"to":"\"/login\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0012"></a>

**UI0012 — form** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):118 · [TK04](../flows/TK.md#tk04), [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onSubmit={submit}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0013"></a>

**UI0013 — Input** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):122 · [TK04](../flows/TK.md#tk04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"name":"\"displayName\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onChange={(event) => setDisplayName(event.target.value)}` |
| Điều kiện bao quanh | `registering` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0014"></a>

**UI0014 — Input** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):141 · [TK04](../flows/TK.md#tk04), [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"name":"\"email\"","type":"\"email\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onChange={(event) => setEmail(event.target.value)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0015"></a>

**UI0015 — Input** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):159 · [TK04](../flows/TK.md#tk04), [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"name":"\"password\"","type":"\"password\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onChange={(event) => setPassword(event.target.value)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0016"></a>

**UI0016 — Input** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):179 · [TK04](../flows/TK.md#tk04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"name":"\"confirmation\"","type":"\"password\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onChange={(event) => setConfirmation(event.target.value)}` |
| Điều kiện bao quanh | `registering` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0017"></a>

**UI0017 — Link** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):203 · [TK07](../flows/TK.md#tk07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"to":"\"/resend-verification\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `unverified` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0018"></a>

**UI0018 — Button** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):205 · [TK04](../flows/TK.md#tk04), [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"type":"\"submit\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0019"></a>

**UI0019 — Link** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):212 · [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"to":"\"/login\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `registering` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0020"></a>

**UI0020 — Link** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):216 · [TK01](../flows/TK.md#tk01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"to":"\"/survey\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `registering` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0021"></a>

**UI0021 — Link** · [apps/web/src/features/account/AuthPage.tsx](../sources/VH-20.md#cp02-f160):221 · [TK07](../flows/TK.md#tk07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthPage` |
| Nhận diện | `{"to":"\"/resend-verification\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `!registering` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0022"></a>

**UI0022 — Link** · [apps/web/src/features/account/VerificationPage.tsx](../sources/VH-20.md#cp02-f162):50 · [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `VerificationPage` |
| Nhận diện | `{"to":"\"/login\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `status === 'done'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0023"></a>

**UI0023 — Button** · [apps/web/src/features/account/VerificationPage.tsx](../sources/VH-20.md#cp02-f162):66 · [TK06](../flows/TK.md#tk06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `VerificationPage` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={status === 'busy'}`<br>`onClick={() => void confirm()}` |
| Điều kiện bao quanh | `id && token`<br>`status === 'done'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0024"></a>

**UI0024 — Link** · [apps/web/src/features/account/VerificationPage.tsx](../sources/VH-20.md#cp02-f162):75 · [TK07](../flows/TK.md#tk07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `VerificationPage` |
| Nhận diện | `{"to":"\"/resend-verification\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `status === 'done'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0025"></a>

**UI0025 — form** · [apps/web/src/features/account/VerificationPage.tsx](../sources/VH-20.md#cp02-f162):115 · [TK07](../flows/TK.md#tk07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ResendVerificationPage` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onSubmit={resend}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0026"></a>

**UI0026 — Input** · [apps/web/src/features/account/VerificationPage.tsx](../sources/VH-20.md#cp02-f162):118 · [TK07](../flows/TK.md#tk07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ResendVerificationPage` |
| Nhận diện | `{"name":"\"email\"","type":"\"email\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onChange={(event) => setEmail(event.target.value)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0027"></a>

**UI0027 — Button** · [apps/web/src/features/account/VerificationPage.tsx](../sources/VH-20.md#cp02-f162):135 · [TK07](../flows/TK.md#tk07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ResendVerificationPage` |
| Nhận diện | `{"type":"\"submit\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0028"></a>

**UI0028 — Link** · [apps/web/src/features/account/VerificationPage.tsx](../sources/VH-20.md#cp02-f162):140 · [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ResendVerificationPage` |
| Nhận diện | `{"to":"\"/login\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0029"></a>

**UI0029 — Link** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):49 · [CH02](../flows/CH.md#ch02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WorkspaceHeader` |
| Nhận diện | `{"to":"\"/\"","aria-label":"\"Syntaqma, trang chủ\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0030"></a>

**UI0030 — Link** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):63 · [CH09](../flows/CH.md#ch09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WorkspaceHeader.<tabs.map callback @62>` |
| Nhận diện | `{"to":"{tab.to}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | `onClick={(event) => { if ( index === currentIndex && pathname === tab.to.split('?')[0] ) { event.preventDefault(); } }}` |
| Điều kiện bao quanh | `tabs.length > 0` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0031"></a>

**UI0031 — div** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):140 · [CH10](../flows/CH.md#ch10)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ProfileMenu` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onBlur={(event) => { if ( profileOpen && !event.currentTarget.contains(event.relatedTarget) && !insideDialog(event.relatedTarget) ) { setProfileOpen(false); } }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0032"></a>

**UI0032 — button** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):154 · [CH10](../flows/CH.md#ch10)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ProfileMenu` |
| Nhận diện | `{"type":"\"button\"","aria-label":"\"Hồ sơ của bạn\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setProfileOpen(!profileOpen)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0033"></a>

**UI0033 — Link** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):181 · [TK09](../flows/TK.md#tk09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ProfileMenu` |
| Nhận diện | `{"to":"\"/account\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `profileOpen` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0034"></a>

**UI0034 — Link** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):182 · [BV02](../flows/BV.md#bv02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ProfileMenu` |
| Nhận diện | `{"to":"\"/learn/writing\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `canStudy`<br>`profileOpen` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0035"></a>

**UI0035 — Link** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):186 · [CH09](../flows/CH.md#ch09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ProfileMenu` |
| Nhận diện | `{"to":"\"/learn\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `canStudy && placement === 'header' && (pathname.startsWith('/studio') \|\| pathname === '/account')`<br>`profileOpen` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0036"></a>

**UI0036 — Link** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):190 · [CH11](../flows/CH.md#ch11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ProfileMenu.<areas.map callback @189>` |
| Nhận diện | `{"to":"{item.path}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `placement === 'header'`<br>`profileOpen` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0037"></a>

**UI0037 — Link** · [apps/web/src/features/account/WorkspaceHeader.tsx](../sources/VH-21.md#cp02-f164):198 · [TK10](../flows/TK.md#tk10)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ProfileMenu` |
| Nhận diện | `{"to":"\"/account?logout=1\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `profileOpen` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0038"></a>

**UI0038 — RoleAssignmentForm** · [apps/web/src/features/administration/AccountAccess.tsx](../sources/VH-21.md#cp02-f167):93 · [QT03](../flows/QT.md#qt03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountAccess` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `disabled={loading \|\| writing \|\| Boolean(error)}`<br>`onBusy={setWriting}`<br>`onAssigned={changed}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0039"></a>

**UI0039 — RoleEndForm** · [apps/web/src/features/administration/AccountAccess.tsx](../sources/VH-21.md#cp02-f167):114 · [QT04](../flows/QT.md#qt04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountAccess` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `disabled={loading \|\| writing \|\| Boolean(error)}`<br>`onBusy={setWriting}`<br>`onEnded={() => changed()}`<br>`onReload={() => void load()}` |
| Điều kiện bao quanh | `detail` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0040"></a>

**UI0040 — Button** · [apps/web/src/features/administration/AccountAccess.tsx](../sources/VH-21.md#cp02-f167):123 · [QT01](../flows/QT.md#qt01), [QT06](../flows/QT.md#qt06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountAccess` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={loading \|\| writing}`<br>`onClick={() => void load()}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0041"></a>

**UI0041 — form** · [apps/web/src/features/administration/AccountSearch.tsx](../sources/VH-21.md#cp02-f168):78 · [QT01](../flows/QT.md#qt01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountSearch` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onSubmit={(event) => { event.preventDefault(); if (!loading && !disabled) void search(); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0042"></a>

**UI0042 — Input** · [apps/web/src/features/administration/AccountSearch.tsx](../sources/VH-21.md#cp02-f168):87 · [QT01](../flows/QT.md#qt01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountSearch` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled}`<br>`onChange={(event) => setQuery(event.target.value)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0043"></a>

**UI0043 — Button** · [apps/web/src/features/administration/AccountSearch.tsx](../sources/VH-21.md#cp02-f168):94 · [QT01](../flows/QT.md#qt01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountSearch` |
| Nhận diện | `{"type":"\"submit\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={loading \|\| disabled}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0044"></a>

**UI0044 — Button** · [apps/web/src/features/administration/AccountSearch.tsx](../sources/VH-21.md#cp02-f168):114 · [QT01](../flows/QT.md#qt01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AccountSearch.<accounts.map callback @112>` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled}`<br>`onClick={() => onSelect(account)}` |
| Điều kiện bao quanh | `accounts.length === 0`<br>`!error`<br>`loading` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0045"></a>

**UI0045 — AccountSearch** · [apps/web/src/features/administration/AdministrationWorkspace.tsx](../sources/VH-21.md#cp02-f171):19 · [QT01](../flows/QT.md#qt01), [QT06](../flows/QT.md#qt06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AdministrationWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onSelect={setSelected}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0046"></a>

**UI0046 — AccountAccess** · [apps/web/src/features/administration/AdministrationWorkspace.tsx](../sources/VH-21.md#cp02-f171):26 · [QT01](../flows/QT.md#qt01), [QT06](../flows/QT.md#qt06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AdministrationWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onBusy={setBusy}`<br>`onChanged={() => setEventVersion((current) => current + 1)}` |
| Điều kiện bao quanh | `selected` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0047"></a>

**UI0047 — form** · [apps/web/src/features/administration/RoleAssignmentForm.tsx](../sources/VH-21.md#cp02-f172):102 · [QT03](../flows/QT.md#qt03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleAssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onSubmit={(event) => { event.preventDefault(); if (!disabled) setConfirm(true); }}` |
| Điều kiện bao quanh | `available.length === 0`<br>`!eligible` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0048"></a>

**UI0048 — Select** · [apps/web/src/features/administration/RoleAssignmentForm.tsx](../sources/VH-21.md#cp02-f172):111 · [QT03](../flows/QT.md#qt03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleAssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| disabled}`<br>`onChange={(event) => setRole(event.target.value as typeof role)}` |
| Điều kiện bao quanh | `available.length === 0`<br>`!eligible` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0049"></a>

**UI0049 — Textarea** · [apps/web/src/features/administration/RoleAssignmentForm.tsx](../sources/VH-21.md#cp02-f172):127 · [QT03](../flows/QT.md#qt03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleAssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| disabled}`<br>`onChange={(event) => setReason(event.target.value)}` |
| Điều kiện bao quanh | `available.length === 0`<br>`!eligible` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0050"></a>

**UI0050 — Button** · [apps/web/src/features/administration/RoleAssignmentForm.tsx](../sources/VH-21.md#cp02-f172):138 · [QT03](../flows/QT.md#qt03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleAssignmentForm` |
| Nhận diện | `{"type":"\"submit\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={ busy \|\| disabled \|\| !role \|\| !available.includes(role) \|\| reason.trim().length < 10 }` |
| Điều kiện bao quanh | `available.length === 0`<br>`!eligible` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0051"></a>

**UI0051 — WritingDialog** · [apps/web/src/features/administration/RoleAssignmentForm.tsx](../sources/VH-21.md#cp02-f172):164 · [QT03](../flows/QT.md#qt03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleAssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => setConfirm(false)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0052"></a>

**UI0052 — Button** · [apps/web/src/features/administration/RoleAssignmentForm.tsx](../sources/VH-21.md#cp02-f172):180 · [QT03](../flows/QT.md#qt03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleAssignmentForm.<onClick callback @180>` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setConfirm(false)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0053"></a>

**UI0053 — Button** · [apps/web/src/features/administration/RoleAssignmentForm.tsx](../sources/VH-21.md#cp02-f172):183 · [QT03](../flows/QT.md#qt03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleAssignmentForm` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| disabled}`<br>`onClick={() => { setConfirm(false); void assign(); }}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0054"></a>

**UI0054 — Button** · [apps/web/src/features/administration/RoleCatalog.tsx](../sources/VH-22.md#cp02-f173):42 · [QT02](../flows/QT.md#qt02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleCatalog` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setError(''); setAttempt(attempt + 1); }}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0055"></a>

**UI0055 — details** · [apps/web/src/features/administration/RoleCatalog.tsx](../sources/VH-22.md#cp02-f173):55 · [QT02](../flows/QT.md#qt02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleCatalog.<roles.map callback @54>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `!roles`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0056"></a>

**UI0056 — summary** · [apps/web/src/features/administration/RoleCatalog.tsx](../sources/VH-22.md#cp02-f173):56 · [QT02](../flows/QT.md#qt02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleCatalog.<roles.map callback @54>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `!roles`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0057"></a>

**UI0057 — Button** · [apps/web/src/features/administration/RoleEndForm.tsx](../sources/VH-22.md#cp02-f174):90 · [QT04](../flows/QT.md#qt04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEndForm.<detail.assignments .filter((a) => a.status === 'Da callback @80>` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled \|\| selfAdmin(a.roleName)}`<br>`onClick={() => { setSelected(a.assignmentId); setReason(''); setError(''); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0058"></a>

**UI0058 — details** · [apps/web/src/features/administration/RoleEndForm.tsx](../sources/VH-22.md#cp02-f174):107 · [QT02](../flows/QT.md#qt02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEndForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0059"></a>

**UI0059 — summary** · [apps/web/src/features/administration/RoleEndForm.tsx](../sources/VH-22.md#cp02-f174):108 · [QT02](../flows/QT.md#qt02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEndForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0060"></a>

**UI0060 — WritingDialog** · [apps/web/src/features/administration/RoleEndForm.tsx](../sources/VH-22.md#cp02-f174):129 · [QT04](../flows/QT.md#qt04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEndForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => { if (!disabled) setSelected(null); }}` |
| Điều kiện bao quanh | `assignment` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0061"></a>

**UI0061 — Textarea** · [apps/web/src/features/administration/RoleEndForm.tsx](../sources/VH-22.md#cp02-f174):148 · [QT04](../flows/QT.md#qt04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEndForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled}`<br>`onChange={(e) => setReason(e.target.value)}` |
| Điều kiện bao quanh | `assignment` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0062"></a>

**UI0062 — Button** · [apps/web/src/features/administration/RoleEndForm.tsx](../sources/VH-22.md#cp02-f174):169 · [QT06](../flows/QT.md#qt06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEndForm` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled}`<br>`onClick={onReload}` |
| Điều kiện bao quanh | `assignment` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0063"></a>

**UI0063 — Button** · [apps/web/src/features/administration/RoleEndForm.tsx](../sources/VH-22.md#cp02-f174):172 · [QT04](../flows/QT.md#qt04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEndForm` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled}`<br>`onClick={() => setSelected(null)}` |
| Điều kiện bao quanh | `assignment` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0064"></a>

**UI0064 — Button** · [apps/web/src/features/administration/RoleEndForm.tsx](../sources/VH-22.md#cp02-f174):179 · [QT04](../flows/QT.md#qt04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEndForm` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={ disabled \|\| reason.trim().length < 10 \|\| assignment.status !== 'DangHieuLuc' }`<br>`onClick={() => void end()}` |
| Điều kiện bao quanh | `assignment` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0065"></a>

**UI0065 — Button** · [apps/web/src/features/administration/RoleEvents.tsx](../sources/VH-22.md#cp02-f175):42 · [QT05](../flows/QT.md#qt05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEvents` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setEvents(null); setError(''); setAll(!all); }}` |
| Điều kiện bao quanh | `accountId` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0066"></a>

**UI0066 — Button** · [apps/web/src/features/administration/RoleEvents.tsx](../sources/VH-22.md#cp02-f175):62 · [QT05](../flows/QT.md#qt05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RoleEvents` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setError(''); setAttempt(attempt + 1); }}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0067"></a>

**UI0067 — Button** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):64 · [PC03](../flows/PC.md#pc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentDetail.<onClick callback @64>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setAttempt(attempt + 1)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0068"></a>

**UI0068 — AssignmentForm** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):68 · [PC03](../flows/PC.md#pc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentDetail` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onChanged={setData}` |
| Điều kiện bao quanh | `data` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0069"></a>

**UI0069 — Link** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):193 · [PC03](../flows/PC.md#pc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | `{"to":"{'?' + back.toString()}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0070"></a>

**UI0070 — form** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):241 · [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onSubmit={review}` |
| Điều kiện bao quanh | `job.status !== 'completed'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0071"></a>

**UI0071 — Select** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):246 · [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => setAction(event.target.value as AssignmentInput['action']) }` |
| Điều kiện bao quanh | `job.status !== 'completed'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0072"></a>

**UI0072 — Input** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):267 · [PC04](../flows/PC.md#pc04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => setQuery(event.target.value)}` |
| Điều kiện bao quanh | `action === 'assign'`<br>`job.status !== 'completed'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0073"></a>

**UI0073 — Button** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):273 · [PC04](../flows/PC.md#pc04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm.<onClick callback @273>` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setSearch(query)}` |
| Điều kiện bao quanh | `action === 'assign'`<br>`job.status !== 'completed'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0074"></a>

**UI0074 — Select** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):278 · [PC04](../flows/PC.md#pc04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => setAssignee(event.target.value)}` |
| Điều kiện bao quanh | `action === 'assign'`<br>`job.status !== 'completed'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0075"></a>

**UI0075 — Input** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):307 · [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | `{"type":"\"datetime-local\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => setDue(event.target.value)}` |
| Điều kiện bao quanh | `action !== 'unassign' && job.status !== 'reviewed'`<br>`job.status !== 'completed'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0076"></a>

**UI0076 — Textarea** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):317 · [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => setReason(event.target.value)}` |
| Điều kiện bao quanh | `job.status !== 'completed'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0077"></a>

**UI0077 — Button** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):325 · [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | `{"type":"\"submit\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `job.status !== 'completed'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0078"></a>

**UI0078 — WritingDialog** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):350 · [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => { if (!busy) setConfirm(false); }}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0079"></a>

**UI0079 — Button** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):374 · [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm.<onClick callback @374>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => setConfirm(false)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0080"></a>

**UI0080 — Button** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):377 · [PC05](../flows/PC.md#pc05), [PC06](../flows/PC.md#pc06), [PC07](../flows/PC.md#pc07), [PC08](../flows/PC.md#pc08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm.<onClick callback @377>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void save()}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0081"></a>

**UI0081 — WritingDialog** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):383 · [PC09](../flows/PC.md#pc09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => blocker.reset()}` |
| Điều kiện bao quanh | `blocker.state === 'blocked'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0082"></a>

**UI0082 — Button** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):394 · [PC09](../flows/PC.md#pc09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm.<onClick callback @394>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => blocker.reset()}` |
| Điều kiện bao quanh | `blocker.state === 'blocked'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0083"></a>

**UI0083 — Button** · [apps/web/src/features/assignments/AssignmentDetail.tsx](../sources/VH-22.md#cp02-f180):395 · [PC09](../flows/PC.md#pc09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentForm.<onClick callback @395>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => blocker.proceed()}` |
| Điều kiện bao quanh | `blocker.state === 'blocked'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0084"></a>

**UI0084 — Select** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):84 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => filter('queue', event.target.value)}` |
| Điều kiện bao quanh | `!navigationInSidebar` |
| Khả năng xuất hiện | Nhánh component khi navigationInSidebar=false; nơi ghép Staff hiện truyền true nên không hiện trong bố cục đó |

<a id="ui0085"></a>

**UI0085 — Select** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):95 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => filter('status', event.target.value)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0086"></a>

**UI0086 — Select** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):110 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => filter('space', event.target.value)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0087"></a>

**UI0087 — form** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):120 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onSubmit={(event) => { event.preventDefault(); filter('q', search); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0088"></a>

**UI0088 — Input** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):129 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => setSearch(event.target.value)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0089"></a>

**UI0089 — Button** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):135 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace` |
| Nhận diện | `{"type":"\"submit\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0090"></a>

**UI0090 — Button** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):138 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace.<onClick callback @138>` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setAttempt(attempt + 1)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0091"></a>

**UI0091 — Button** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):204 · [PC03](../flows/PC.md#pc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace.<data.jobs.map callback @175>.<onClick callback @204>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => filter('job', job.id)}` |
| Điều kiện bao quanh | `!data.jobs.length`<br>`!data` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0092"></a>

**UI0092 — Button** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):215 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={data.page <= 1}`<br>`onClick={() => filter('page', String(data.page - 1))}` |
| Điều kiện bao quanh | `!data` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0093"></a>

**UI0093 — Button** · [apps/web/src/features/assignments/AssignmentWorkspace.tsx](../sources/VH-22.md#cp02-f181):221 · [PC02](../flows/PC.md#pc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AssignmentWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={data.page * data.pageSize >= data.total}`<br>`onClick={() => filter('page', String(data.page + 1))}` |
| Điều kiện bao quanh | `!data` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0094"></a>

**UI0094 — ActivityAnswer** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):40 · [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `disabled={false}`<br>`onChange={(x) => { setValue(x); setResult(''); }}` |
| Điều kiện bao quanh | `a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0095"></a>

**UI0095 — Button** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):49 · [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { const normalize = (x: string) => x .normalize('NFC') .replace(/[’‘]/g, "'") .replace(/\s+/g, ' ') .trim(); setResult( ( a.kind === 'order' ? Array.isArray(value) && JSON.stringify(value) === JSON.stringify(a.accepted) : typeof value === 'string' && a.accepted.some( (x) => normalize(x) === normalize(value), ) ) ? 'Đúng' : 'Chưa đúng', ); }}` |
| Điều kiện bao quanh | `a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0096"></a>

**UI0096 — details** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):77 · [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0097"></a>

**UI0097 — summary** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):78 · [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0098"></a>

**UI0098 — Select** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):98 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...a, kind: e.target.value as DraftActivity['kind'], accepted: [], }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0099"></a>

**UI0099 — Input** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):117 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...a, title: e.target.value })}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0100"></a>

**UI0100 — Textarea** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):125 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...a, prompt: e.target.value })}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0101"></a>

**UI0101 — Textarea** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):135 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...a, paragraphs: e.target.value.split('\n\n') }) }` |
| Điều kiện bao quanh | `a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0102"></a>

**UI0102 — Input** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):157 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor.<choices.map callback @153>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...a, [field]: choices.map((o) => o.id === x.id ? { ...o, text: e.target.value } : o, ), }) }` |
| Điều kiện bao quanh | `(a.kind === 'choice' \|\| a.kind === 'order')`<br>`a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0103"></a>

**UI0103 — Button** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):170 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor.<choices.map callback @153>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => onChange({ ...a, [field]: choices.filter((o) => o.id !== x.id), accepted: a.accepted.filter((id) => id !== x.id), }) }` |
| Điều kiện bao quanh | `(a.kind === 'choice' \|\| a.kind === 'order')`<br>`a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0104"></a>

**UI0104 — Button** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):183 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={choices.length >= 26}`<br>`onClick={() => { const id = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i), ).find((id) => !choices.some((x) => x.id === id))!; onChange({ ...a, [field]: [...choices, { id, text: '' }] }); }}` |
| Điều kiện bao quanh | `(a.kind === 'choice' \|\| a.kind === 'order')`<br>`a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0105"></a>

**UI0105 — Select** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):199 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...a, accepted: e.target.value ? [e.target.value] : [], }) }` |
| Điều kiện bao quanh | `a.kind === 'choice'`<br>`a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0106"></a>

**UI0106 — Select** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):222 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor.<a.groups.map callback @219>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => { const accepted = Array.from( { length: a.groups.length }, (_, n) => a.accepted[n] ?? '', ); accepted[i] = e.target.value; onChange({ ...a, accepted }); }}` |
| Điều kiện bao quanh | `a.kind === 'order'`<br>`a.kind === 'choice'`<br>`a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0107"></a>

**UI0107 — Input** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):246 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...a, accepted: [e.target.value] })}` |
| Điều kiện bao quanh | `a.kind === 'order'`<br>`a.kind === 'choice'`<br>`a.kind === 'reading'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0108"></a>

**UI0108 — details** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):255 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0109"></a>

**UI0109 — summary** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):256 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0110"></a>

**UI0110 — Input** · [apps/web/src/features/authoring/ActivityEditor.tsx](../sources/VH-23.md#cp02-f183):259 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityEditor.<text.sentences.map callback @257>` |
| Nhận diện | `{"type":"\"checkbox\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...a, references: e.target.checked ? [...a.references, s.number].sort((x, y) => x - y) : a.references.filter((n) => n !== s.number), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0111"></a>

**UI0111 — DraftEditor** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):69 · [ND01](../flows/ND.md#nd01), [ND09](../flows/ND.md#nd09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onBack={() => { setSelected(null); setAttempt(attempt + 1); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0112"></a>

**UI0112 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):87 · [ND01](../flows/ND.md#nd01), [ND09](../flows/ND.md#nd09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { setError(''); setAttempt(attempt + 1); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0113"></a>

**UI0113 — Select** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):101 · [ND01](../flows/ND.md#nd01), [ND09](../flows/ND.md#nd09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => { setSpace(event.target.value as 'study' \| 'practice'); setUnit(''); createKey.current = crypto.randomUUID(); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0114"></a>

**UI0114 — Select** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):117 · [ND02](../flows/ND.md#nd02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => { setUnit(e.target.value); createKey.current = crypto.randomUUID(); }}` |
| Điều kiện bao quanh | `!editor` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0115"></a>

**UI0115 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):134 · [ND02](../flows/ND.md#nd02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={!unit \|\| busy}`<br>`onClick={async () => { setBusy(true); setError(''); try { setSelected( await authoringApi.create(unit, createKey.current), ); createKey.current = crypto.randomUUID(); } catch (e) { setError(e instanceof Error ? e.message : 'Chưa tạo được.'); } finally { setBusy(false); } }}` |
| Điều kiện bao quanh | `!editor` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0116"></a>

**UI0116 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):189 · [ND01](../flows/ND.md#nd01), [ND09](../flows/ND.md#nd09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AuthoringWorkspace.<list.drafts .filter((x) => (x.space ?? 'study') callback @169>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={async () => { setBusy(true); setError(''); try { setSelected(await authoringApi.get(x.id, editor)); } catch (e) { setError( e instanceof Error ? e.message : 'Chưa mở được.', ); } finally { setBusy(false); } }}` |
| Điều kiện bao quanh | `!list.drafts.some((x) => (x.space ?? 'study') === space)`<br>`!list` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0117"></a>

**UI0117 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):407 · [ND13](../flows/ND.md#nd13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => (dirty ? setLeaving(true) : onBack())}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0118"></a>

**UI0118 — details** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):418 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `editor && legacyNote.value` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0119"></a>

**UI0119 — summary** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):419 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `editor && legacyNote.value` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0120"></a>

**UI0120 — Textarea** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):424 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | `{"aria-label":"\"Ghi chú dự phòng cũ\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `readOnly=true` |
| Điều kiện bao quanh | `editor && legacyNote.value` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0121"></a>

**UI0121 — details** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):432 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `editor && server.status !== 'ChoDuyet' && note.trim()` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0122"></a>

**UI0122 — summary** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):433 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `editor && server.status !== 'ChoDuyet' && note.trim()` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0123"></a>

**UI0123 — Textarea** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):434 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | `{"aria-label":"\"Ghi chú chưa gửi\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `readOnly=true` |
| Điều kiện bao quanh | `editor && server.status !== 'ChoDuyet' && note.trim()` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0124"></a>

**UI0124 — details** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):438 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `recoveryData` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0125"></a>

**UI0125 — summary** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):439 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `recoveryData` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0126"></a>

**UI0126 — ActivityEditor** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):445 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<recoveryData.activities.map callback @444>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onChange={() => {}}` |
| Điều kiện bao quanh | `recoveryData` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0127"></a>

**UI0127 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):463 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<onClick callback @463>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void reconcile(false)}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0128"></a>

**UI0128 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):467 · [ND07](../flows/ND.md#nd07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<onClick callback @467>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void reconcile(true)}` |
| Điều kiện bao quanh | `editable`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0129"></a>

**UI0129 — details** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):481 · [ND03](../flows/ND.md#nd03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0130"></a>

**UI0130 — summary** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):482 · [ND03](../flows/ND.md#nd03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0131"></a>

**UI0131 — Input** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):497 · [ND03](../flows/ND.md#nd03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => change({ ...data, centralText: { title: event.target.value, sentences: data.centralText?.sentences ?? [], notes: data.centralText?.notes ?? [], }, }) }` |
| Điều kiện bao quanh | `server.canSetCentralText`<br>`editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0132"></a>

**UI0132 — Textarea** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):514 · [ND03](../flows/ND.md#nd03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => change({ ...data, centralText: { title: data.centralText?.title ?? '', notes: data.centralText?.notes ?? [], sentences: event.target.value .split('\n') .map((text, i) => ({ number: i + 1, text })), }, }) }` |
| Điều kiện bao quanh | `server.canSetCentralText`<br>`editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0133"></a>

**UI0133 — Input** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):542 · [ND03](../flows/ND.md#nd03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => change({ ...data, title: e.target.value })}` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0134"></a>

**UI0134 — Textarea** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):550 · [ND03](../flows/ND.md#nd03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => change({ ...data, objective: e.target.value }) }` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0135"></a>

**UI0135 — Textarea** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):560 · [ND03](../flows/ND.md#nd03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => change({ ...data, description: e.target.value }) }` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0136"></a>

**UI0136 — Input** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):570 · [ND03](../flows/ND.md#nd03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | `{"type":"\"number\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => change({ ...data, minutes: Number(e.target.value \|\| 1) }) }` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0137"></a>

**UI0137 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):596 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<shownData.activities.map callback @595>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setIndex(i)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0138"></a>

**UI0138 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):606 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| shownData.activities.length >= 100}`<br>`onClick={() => { const next: DraftActivity = { id: crypto.randomUUID(), kind: 'reading', title: '', prompt: '', paragraphs: [], options: [], groups: [], accepted: [], references: [], }; change({ ...data, activities: [...shownData.activities, next], }); setIndex(shownData.activities.length); }}` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0139"></a>

**UI0139 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):635 · [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<onClick callback @635>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setPreview(!preview)}` |
| Điều kiện bao quanh | `editable`<br>`activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0140"></a>

**UI0140 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):638 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| index === 0}`<br>`onClick={() => move(-1)}` |
| Điều kiện bao quanh | `editable`<br>`activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0141"></a>

**UI0141 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):644 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={ busy \|\| index === shownData.activities.length - 1 }`<br>`onClick={() => move(1)}` |
| Điều kiện bao quanh | `editable`<br>`activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0142"></a>

**UI0142 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):652 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { change({ ...data, activities: shownData.activities.filter( (_, i) => i !== index, ), }); setIndex(Math.max(0, index - 1)); }}` |
| Điều kiện bao quanh | `editable`<br>`activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0143"></a>

**UI0143 — ActivityEditor** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):670 · [ND04](../flows/ND.md#nd04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onChange={updateActivity}` |
| Điều kiện bao quanh | `activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0144"></a>

**UI0144 — details** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):687 · [ND06](../flows/ND.md#nd06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0145"></a>

**UI0145 — summary** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):688 · [ND06](../flows/ND.md#nd06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0146"></a>

**UI0146 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):707 · [ND06](../flows/ND.md#nd06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<onClick callback @707>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void save()}` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0147"></a>

**UI0147 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):710 · [ND08](../flows/ND.md#nd08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => setConfirm('submit')}` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0148"></a>

**UI0148 — Textarea** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):723 · [ND10](../flows/ND.md#nd10), [ND11](../flows/ND.md#nd11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onChange={(e) => { setNote(e.target.value); setStorageError(!storeTextBackup(noteKey, e.target.value)); }}` |
| Điều kiện bao quanh | `editor && server.status === 'ChoDuyet'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0149"></a>

**UI0149 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):733 · [ND10](../flows/ND.md#nd10)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| !note.trim()}`<br>`onClick={() => setConfirm('revise')}` |
| Điều kiện bao quanh | `editor && server.status === 'ChoDuyet'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0150"></a>

**UI0150 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):739 · [ND11](../flows/ND.md#nd11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| !note.trim()}`<br>`onClick={() => setConfirm('approve')}` |
| Điều kiện bao quanh | `editor && server.status === 'ChoDuyet'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0151"></a>

**UI0151 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):749 · [ND12](../flows/ND.md#nd12)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => setConfirm('publish')}` |
| Điều kiện bao quanh | `editor && server.status === 'DaPheDuyet' && !last?.publishedAt` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0152"></a>

**UI0152 — details** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):772 · [ND13](../flows/ND.md#nd13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<server.history.map callback @771>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0153"></a>

**UI0153 — summary** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):773 · [ND13](../flows/ND.md#nd13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<server.history.map callback @771>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0154"></a>

**UI0154 — WritingDialog** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):811 · [ND08](../flows/ND.md#nd08), [ND10](../flows/ND.md#nd10), [ND11](../flows/ND.md#nd11), [ND12](../flows/ND.md#nd12)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => setConfirm(null)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0155"></a>

**UI0155 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):839 · [ND08](../flows/ND.md#nd08), [ND10](../flows/ND.md#nd10), [ND11](../flows/ND.md#nd11), [ND12](../flows/ND.md#nd12)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor.<onClick callback @839>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setConfirm(null)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0156"></a>

**UI0156 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):840 · [ND08](../flows/ND.md#nd08), [ND10](../flows/ND.md#nd10), [ND11](../flows/ND.md#nd11), [ND12](../flows/ND.md#nd12)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { const action = confirm; setConfirm(null); void act(action); }}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0157"></a>

**UI0157 — WritingDialog** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):854 · [ND13](../flows/ND.md#nd13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => { setLeaving(false); if (blocker.state === 'blocked') blocker.reset(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0158"></a>

**UI0158 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):863 · [ND13](../flows/ND.md#nd13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setLeaving(false); if (blocker.state === 'blocked') blocker.reset(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0159"></a>

**UI0159 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):872 · [ND13](../flows/ND.md#nd13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={async () => { if (await save()) { if (blocker.state === 'blocked') blocker.proceed(); else onBack(); } }}` |
| Điều kiện bao quanh | `editable`<br>`(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0160"></a>

**UI0160 — Button** · [apps/web/src/features/authoring/AuthoringWorkspace.tsx](../sources/VH-24.md#cp02-f186):885 · [ND13](../flows/ND.md#nd13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `DraftEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { if (blocker.state === 'blocked') blocker.proceed(); else onBack(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0161"></a>

**UI0161 — Button** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):215 · [AI02](../flows/AI.md#ai02), [AI03](../flows/AI.md#ai03), [AI04](../flows/AI.md#ai04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={cannotGenerate}`<br>`onClick={() => { setConsent(false); setDialog('generate'); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0162"></a>

**UI0162 — Button** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):231 · [AI01](../flows/AI.md#ai01), [AI04](../flows/AI.md#ai04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={loading \|\| creating \|\| editorBusy}`<br>`onClick={() => setRefresh((x) => x + 1)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0163"></a>

**UI0163 — Select** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):278 · [AI01](../flows/AI.md#ai01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={creating \|\| editorBusy}`<br>`onChange={(e) => setSelectedId(e.target.value)}` |
| Điều kiện bao quanh | `runs.length > 0` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0164"></a>

**UI0164 — details** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):355 · [AI01](../flows/AI.md#ai01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `selected.feedback.inline.length > 0`<br>`selected.feedback`<br>`selected`<br>`runs.length > 0` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0165"></a>

**UI0165 — summary** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):356 · [AI01](../flows/AI.md#ai01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `selected.feedback.inline.length > 0`<br>`selected.feedback`<br>`selected`<br>`runs.length > 0` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0166"></a>

**UI0166 — Button** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):373 · [AI05](../flows/AI.md#ai05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={ !selected.canApply \|\| locked \|\| editorBusy \|\| creating }`<br>`onClick={() => { setApplyError(''); setDialog('apply'); }}` |
| Điều kiện bao quanh | `selected.feedback`<br>`selected`<br>`runs.length > 0` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0167"></a>

**UI0167 — WritingDialog** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):391 · [AI02](../flows/AI.md#ai02), [AI03](../flows/AI.md#ai03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => setDialog(null)}` |
| Điều kiện bao quanh | `dialog === 'generate'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0168"></a>

**UI0168 — Input** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):408 · [AI02](../flows/AI.md#ai02), [AI03](../flows/AI.md#ai03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | `{"type":"\"checkbox\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => setConsent(e.target.checked)}` |
| Điều kiện bao quanh | `dialog === 'generate'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0169"></a>

**UI0169 — Button** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):416 · [AI02](../flows/AI.md#ai02), [AI03](../flows/AI.md#ai03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel.<onClick callback @416>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setDialog(null)}` |
| Điều kiện bao quanh | `dialog === 'generate'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0170"></a>

**UI0170 — Button** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):417 · [AI02](../flows/AI.md#ai02), [AI03](../flows/AI.md#ai03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={!consent \|\| cannotGenerate}`<br>`onClick={() => void generate()}` |
| Điều kiện bao quanh | `dialog === 'generate'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0171"></a>

**UI0171 — WritingDialog** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):428 · [AI05](../flows/AI.md#ai05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => { if (!editorBusy) setDialog(null); }}` |
| Điều kiện bao quanh | `dialog === 'apply' && selected` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0172"></a>

**UI0172 — Button** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):447 · [AI05](../flows/AI.md#ai05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `aria-disabled={editorBusy}`<br>`onClick={() => { if (!editorBusy) setDialog(null); }}` |
| Điều kiện bao quanh | `dialog === 'apply' && selected` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0173"></a>

**UI0173 — Button** · [apps/web/src/features/feedback/AiFeedbackPanel.tsx](../sources/VH-25.md#cp02-f190):455 · [AI05](../flows/AI.md#ai05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `AiFeedbackPanel` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => void onApply(selected).then((ok) => { if (ok) setDialog(null); else setApplyError( 'Chưa áp dụng được. Nội dung đang soạn được giữ nguyên. Đóng hộp thoại để xem thông tin lỗi và tải lại gợi ý.', ); }) }` |
| Điều kiện bao quanh | `dialog === 'apply' && selected` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0174"></a>

**UI0174 — ReviewEditor** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):51 · [PH01](../flows/PH.md#ph01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TeacherWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onBack={() => { setSelected(null); setReload(reload + 1); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0175"></a>

**UI0175 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):66 · [PH01](../flows/PH.md#ph01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TeacherWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setError(''); setReload(reload + 1); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0176"></a>

**UI0176 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):100 · [PH01](../flows/PH.md#ph01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TeacherWorkspace.<queue.submissions.map callback @80>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setError(''); void feedbackApi .get(item.id) .then(setSelected) .catch((e) => setError(e.message)); }}` |
| Điều kiện bao quanh | `!queue.submissions.length`<br>`!queue` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0177"></a>

**UI0177 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):376 · [PH08](../flows/PH.md#ph08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => (dirty ? setLeaving(true) : onBack())}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0178"></a>

**UI0178 — details** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):400 · [PH06](../flows/PH.md#ph06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0179"></a>

**UI0179 — summary** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):401 · [PH06](../flows/PH.md#ph06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0180"></a>

**UI0180 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):405 · [PH06](../flows/PH.md#ph06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<onClick callback @405>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void recover(false)}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0181"></a>

**UI0181 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):408 · [PH06](../flows/PH.md#ph06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<onClick callback @408>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| locked}`<br>`onClick={() => void recover(true)}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0182"></a>

**UI0182 — details** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):415 · [PH06](../flows/PH.md#ph06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `locked && dirty` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0183"></a>

**UI0183 — summary** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):416 · [PH06](../flows/PH.md#ph06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `locked && dirty` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0184"></a>

**UI0184 — AiFeedbackPanel** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):433 · [AI01](../flows/AI.md#ai01), [AI05](../flows/AI.md#ai05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onApply={applyAi}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0185"></a>

**UI0185 — details** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):446 · [PH02](../flows/PH.md#ph02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0186"></a>

**UI0186 — summary** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):447 · [PH02](../flows/PH.md#ph02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0187"></a>

**UI0187 — Textarea** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):454 · [PH03](../flows/PH.md#ph03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | `{"aria-label":"\"Bài viết đã nộp\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `readOnly=true`<br>`onSelect={(e) => { if (requestBusy.current) return; const x = e.currentTarget; const nextSelection = { start: x.selectionStart, end: x.selectionEnd, quote: x.value.slice(x.selectionStart, x.selectionEnd), }; setSelection(nextSelection); if (note.trim()) store(data, note, nextSelection); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0188"></a>

**UI0188 — Input** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):482 · [PH03](../flows/PH.md#ph03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => { const source = submittedText.current; const currentSelection = source && source.selectionEnd > source.selectionStart ? { start: source.selectionStart, end: source.selectionEnd, quote: source.value.slice( source.selectionStart, source.selectionEnd, ), } : selection; change(data, e.target.value, currentSelection); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0189"></a>

**UI0189 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):502 · [PH03](../flows/PH.md#ph03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={ !selection.quote \|\| !note.trim() \|\| visibleData.inline.length >= 50 }`<br>`onClick={() => { change( { ...data, inline: [ ...visibleData.inline, { ...selection, comment: note }, ], }, '', ); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0190"></a>

**UI0190 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):527 · [PH03](../flows/PH.md#ph03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<visibleData.inline.map callback @523>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => change({ ...data, inline: visibleData.inline.filter((_, n) => n !== i), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0191"></a>

**UI0191 — Textarea** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):551 · [PH02](../flows/PH.md#ph02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<(['strengths', 'priorities', 'overall'] as const).map callback @548>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => change({ ...data, [field]: e.target.value }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0192"></a>

**UI0192 — Select** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):574 · [PH04](../flows/PH.md#ph04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<server.task.rubric?.criteria.map callback @564>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => change({ ...data, criteria: [ ...visibleData.criteria.filter( (x) => x.criterionId !== c.id, ), ...(e.target.value ? [ { criterionId: c.id, score: Number(e.target.value), comment: selected?.comment ?? '', }, ] : []), ], }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0193"></a>

**UI0193 — Textarea** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):606 · [PH04](../flows/PH.md#ph04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<server.task.rubric?.criteria.map callback @564>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={!selected}`<br>`onChange={(e) => change({ ...data, criteria: visibleData.criteria.map((x) => x.criterionId === c.id ? { ...x, comment: e.target.value } : x, ), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0194"></a>

**UI0194 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):627 · [PH05](../flows/PH.md#ph05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<onClick callback @627>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => void save()}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0195"></a>

**UI0195 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):628 · [PH07](../flows/PH.md#ph07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<onClick callback @628>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setConfirm('revise')}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0196"></a>

**UI0196 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):631 · [PH07](../flows/PH.md#ph07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<onClick callback @631>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setConfirm('complete')}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0197"></a>

**UI0197 — WritingDialog** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):656 · [PH07](../flows/PH.md#ph07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => setConfirm(null)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0198"></a>

**UI0198 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):668 · [PH07](../flows/PH.md#ph07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor.<onClick callback @668>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setConfirm(null)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0199"></a>

**UI0199 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):669 · [PH07](../flows/PH.md#ph07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { const choice = confirm; setConfirm(null); void publish(choice); }}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0200"></a>

**UI0200 — WritingDialog** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):682 · [PH08](../flows/PH.md#ph08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => { setLeaving(false); if (blocker.state === 'blocked') blocker.reset(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0201"></a>

**UI0201 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):691 · [PH08](../flows/PH.md#ph08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setLeaving(false); if (blocker.state === 'blocked') blocker.reset(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0202"></a>

**UI0202 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):699 · [PH08](../flows/PH.md#ph08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| stagedNote}`<br>`onClick={async () => { if (!stagedNote && (await save())) { if (blocker.state === 'blocked') blocker.proceed(); else onBack(); } }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0203"></a>

**UI0203 — Button** · [apps/web/src/features/feedback/TeacherWorkspace.tsx](../sources/VH-26.md#cp02-f194):711 · [PH08](../flows/PH.md#ph08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReviewEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { if (blocker.state === 'blocked') blocker.proceed(); else onBack(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0204"></a>

**UI0204 — Link** · [apps/web/src/features/home/components/BrandMark.tsx](../sources/VH-27.md#cp02-f197):6 · [CH02](../flows/CH.md#ch02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `BrandMark` |
| Nhận diện | `{"to":"\"/\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0205"></a>

**UI0205 — a** · [apps/web/src/features/home/components/ExplorePrompt.tsx](../sources/VH-27.md#cp02-f199):9 · [CH05](../flows/CH.md#ch05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ExplorePrompt` |
| Nhận diện | `{"href":"{&#96;#${targetId}&#96;}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0206"></a>

**UI0206 — StartOrb** · [apps/web/src/features/home/components/HomeHero.tsx](../sources/VH-27.md#cp02-f205):39 · [CH04](../flows/CH.md#ch04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `HomeHero` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onToggle={onToggleMenu}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0207"></a>

**UI0207 — Link** · [apps/web/src/features/home/components/StartMenu.tsx](../sources/VH-27.md#cp02-f207):21 · [TK09](../flows/TK.md#tk09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StartMenu` |
| Nhận diện | `{"to":"\"/account\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `session.status === 'authenticated'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0208"></a>

**UI0208 — Link** · [apps/web/src/features/home/components/StartMenu.tsx](../sources/VH-27.md#cp02-f207):29 · [TK01](../flows/TK.md#tk01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StartMenu` |
| Nhận diện | `{"to":"\"/survey\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `session.status === 'authenticated'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0209"></a>

**UI0209 — Link** · [apps/web/src/features/home/components/StartMenu.tsx](../sources/VH-27.md#cp02-f207):35 · [TK08](../flows/TK.md#tk08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StartMenu` |
| Nhận diện | `{"to":"\"/login\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `session.status === 'authenticated'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0210"></a>

**UI0210 — button** · [apps/web/src/features/home/components/StartOrb.tsx](../sources/VH-27.md#cp02-f209):13 · [CH04](../flows/CH.md#ch04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StartOrb` |
| Nhận diện | `{"type":"\"button\"","aria-label":"\"Bắt đầu\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={onToggle}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0211"></a>

**UI0211 — HomeHero** · [apps/web/src/features/home/pages/HomePage.tsx](../sources/VH-27.md#cp02-f210):30 · [CH04](../flows/CH.md#ch04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `HomePage` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onToggleMenu={handleToggleMenu}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0212"></a>

**UI0212 — input** · [apps/web/src/features/learning/ActivityAnswer.tsx](../sources/VH-27.md#cp02-f211):24 · [HC07](../flows/HC.md#hc07), [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityAnswer.<activity.options?.map callback @22>` |
| Nhận diện | `{"type":"\"radio\"","name":"{activity.id}"}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={() => onChange(option.id)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0213"></a>

**UI0213 — button** · [apps/web/src/features/learning/ActivityAnswer.tsx](../sources/VH-27.md#cp02-f211):45 · [HC07](../flows/HC.md#hc07), [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityAnswer.<activity.groups?.map callback @44>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled \|\| selected.includes(group.id)}`<br>`onClick={() => onChange([...selected, group.id])}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0214"></a>

**UI0214 — button** · [apps/web/src/features/learning/ActivityAnswer.tsx](../sources/VH-27.md#cp02-f211):57 · [HC07](../flows/HC.md#hc07), [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityAnswer.<selected.map callback @55>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled}`<br>`onClick={() => onChange(selected.filter((item) => item !== id))}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0215"></a>

**UI0215 — textarea** · [apps/web/src/features/learning/ActivityAnswer.tsx](../sources/VH-27.md#cp02-f211):79 · [HC07](../flows/HC.md#hc07), [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityAnswer` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled}`<br>`onChange={(event) => onChange(event.target.value)}` |
| Điều kiện bao quanh | `activity.kind === 'correct'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0216"></a>

**UI0216 — input** · [apps/web/src/features/learning/ActivityAnswer.tsx](../sources/VH-27.md#cp02-f211):87 · [HC07](../flows/HC.md#hc07), [ND05](../flows/ND.md#nd05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ActivityAnswer` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={disabled}`<br>`onChange={(event) => onChange(event.target.value)}` |
| Điều kiện bao quanh | `activity.kind === 'correct'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0217"></a>

**UI0217 — Button** · [apps/web/src/features/learning/CatalogPage.tsx](../sources/VH-27.md#cp02-f212):67 · [HC01](../flows/HC.md#hc01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `CatalogContent` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setError(''); setAttempt(attempt + 1); }}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0218"></a>

**UI0218 — button** · [apps/web/src/features/learning/CatalogPage.tsx](../sources/VH-27.md#cp02-f212):90 · [HC02](../flows/HC.md#hc02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `CatalogContent.<data.courses.map callback @89>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={(event) => { if (selectedId === course.id) { try { sessionStorage.removeItem(memoryKey); } catch { // Selection remains available through the URL. } } setParams( selectedId === course.id ? {} : { course: course.id }, ); event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: window.matchMedia?.( '(prefers-reduced-motion: reduce)', ).matches ? 'auto' : 'smooth', }); }}` |
| Điều kiện bao quanh | `data.courses.length === 0`<br>`!data`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0219"></a>

**UI0219 — details** · [apps/web/src/features/learning/CatalogPage.tsx](../sources/VH-27.md#cp02-f212):170 · [HC03](../flows/HC.md#hc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `CatalogContent.<data.courses .filter((course) => course.id === s callback @136>.<course.units.map callback @149>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `unit.centralText.title`<br>`data.courses.length === 0`<br>`!data`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0220"></a>

**UI0220 — summary** · [apps/web/src/features/learning/CatalogPage.tsx](../sources/VH-27.md#cp02-f212):171 · [HC03](../flows/HC.md#hc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `CatalogContent.<data.courses .filter((course) => course.id === s callback @136>.<course.units.map callback @149>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `unit.centralText.title`<br>`data.courses.length === 0`<br>`!data`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0221"></a>

**UI0221 — Button** · [apps/web/src/features/learning/LearningLayout.tsx](../sources/VH-28.md#cp02-f217):21 · [CH07](../flows/CH.md#ch07), [CH08](../flows/CH.md#ch08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LearningGate.<onClick callback @21>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => void refresh()}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0222"></a>

**UI0222 — Navigate** · [apps/web/src/features/learning/LearningLayout.tsx](../sources/VH-28.md#cp02-f217):26 · [CH07](../flows/CH.md#ch07), [CH08](../flows/CH.md#ch08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LearningGate` |
| Nhận diện | `{"to":"\"/login\""}` |
| Phân loại | router-redirect |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0223"></a>

**UI0223 — Button** · [apps/web/src/features/learning/LearningLayout.tsx](../sources/VH-28.md#cp02-f217):44 · [CH07](../flows/CH.md#ch07), [CH08](../flows/CH.md#ch08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LearningGate.<onClick callback @44>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => void refresh()}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0224"></a>

**UI0224 — details** · [apps/web/src/features/learning/LearningLayout.tsx](../sources/VH-28.md#cp02-f217):101 · [HC03](../flows/HC.md#hc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `CentralText` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0225"></a>

**UI0225 — summary** · [apps/web/src/features/learning/LearningLayout.tsx](../sources/VH-28.md#cp02-f217):102 · [HC03](../flows/HC.md#hc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `CentralText` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0226"></a>

**UI0226 — button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):310 · [HC13](../flows/HC.md#hc13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | `{"aria-label":"\"Thoát bài học\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={leave}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0227"></a>

**UI0227 — div** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):337 · [HC11](../flows/HC.md#hc11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | `{"role":"\"tablist\"","aria-label":"\"Chế độ học\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onKeyDown={(event) => { if ( busy \|\| fading \|\| !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) ) return; event.preventDefault(); const nextMode = event.key === 'Home' ? 'activity' : event.key === 'End' ? 'text' : mode === 'activity' ? 'text' : 'activity'; event.currentTarget .querySelector<HTMLButtonElement>(&#96;#${nextMode}-tab&#96;) ?.focus(); if (mode !== nextMode) transition(() => setMode(nextMode)); }}` |
| Điều kiện bao quanh | `lesson && progress && !finished` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0228"></a>

**UI0228 — button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):363 · [HC11](../flows/HC.md#hc11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | `{"role":"\"tab\"","id":"\"activity-tab\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`aria-disabled={fading \|\| undefined}`<br>`onClick={() => { if (!fading && mode !== 'activity') transition(() => setMode('activity')); }}` |
| Điều kiện bao quanh | `lesson && progress && !finished` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0229"></a>

**UI0229 — button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):378 · [HC11](../flows/HC.md#hc11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | `{"role":"\"tab\"","id":"\"text-tab\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`aria-disabled={fading \|\| undefined}`<br>`onClick={() => { if (!fading && mode !== 'text') transition(() => setMode('text')); }}` |
| Điều kiện bao quanh | `lesson && progress && !finished` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0230"></a>

**UI0230 — Button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):399 · [HC14](../flows/HC.md#hc14)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => lesson ? void reloadProgress() : (setError(''), setAttempt(attempt + 1)) }` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0231"></a>

**UI0231 — Button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):422 · [HC12](../flows/HC.md#hc12)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| fading}`<br>`onClick={() => void mutate('visit', lesson.activities[0].id)}` |
| Điều kiện bao quanh | `finished`<br>`!lesson \|\| !progress \|\| !activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0232"></a>

**UI0232 — details** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):440 · [HC03](../flows/HC.md#hc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `mode === 'text'`<br>`finished`<br>`!lesson \|\| !progress \|\| !activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0233"></a>

**UI0233 — summary** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):441 · [HC03](../flows/HC.md#hc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `mode === 'text'`<br>`finished`<br>`!lesson \|\| !progress \|\| !activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0234"></a>

**UI0234 — ActivityAnswer** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):464 · [HC07](../flows/HC.md#hc07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `disabled={locked}`<br>`onChange={(nextValue) => storeDrafts({ ...drafts, [activity.id]: nextValue }) }` |
| Điều kiện bao quanh | `isReading`<br>`mode === 'text'`<br>`finished`<br>`!lesson \|\| !progress \|\| !activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0235"></a>

**UI0235 — button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):500 · [HC10](../flows/HC.md#hc10)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={ busy \|\| fading \|\| !( part > 0 \|\| (reviewing ? sourceIndex > 0 : progress.navigationHistory.length > 0) ) }`<br>`onClick={back}` |
| Điều kiện bao quanh | `!finished && mode === 'activity'`<br>`feedback`<br>`lesson && progress && activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0236"></a>

**UI0236 — Link** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):520 · [HC12](../flows/HC.md#hc12)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | `{"to":"{catalogPath}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `finished`<br>`lesson && progress && activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0237"></a>

**UI0237 — button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):524 · [HC08](../flows/HC.md#hc08), [HC09](../flows/HC.md#hc09), [HC10](../flows/HC.md#hc10), [HC11](../flows/HC.md#hc11), [HC12](../flows/HC.md#hc12)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| fading \|\| (canCheck && empty)}`<br>`onClick={next}` |
| Điều kiện bao quanh | `finished`<br>`lesson && progress && activity` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0238"></a>

**UI0238 — WritingDialog** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):542 · [HC13](../flows/HC.md#hc13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => { setLeaving(false); if (blocker.state === 'blocked') blocker.reset(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0239"></a>

**UI0239 — Button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):556 · [HC13](../flows/HC.md#hc13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setLeaving(false); if (blocker.state === 'blocked') blocker.reset(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0240"></a>

**UI0240 — Button** · [apps/web/src/features/learning/LessonPage.tsx](../sources/VH-29.md#cp02-f219):564 · [HC13](../flows/HC.md#hc13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { leaveConfirmed.current = true; setLeaving(false); if (blocker.state === 'blocked') blocker.proceed(); else navigate(catalogPath); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0241"></a>

**UI0241 — button** · [apps/web/src/features/learning/LessonTrail.tsx](../sources/VH-30.md#cp02-f222):129 · [HC04](../flows/HC.md#hc04), [HC05](../flows/HC.md#hc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonTrail.<items.map callback @83>` |
| Nhận diện | `{"type":"\"button\"","aria-label":"{ lesson.writing ? &#96;${heading}, ${label}&#96; : &#96;${heading}: ${lesson.title}, ${label}&#96; }"}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={lesson.access === 'locked'}`<br>`onClick={(event) => { trigger.current = event.currentTarget; setSelectedId(selected ? null : lesson.id); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0242"></a>

**UI0242 — button** · [apps/web/src/features/learning/LessonTrail.tsx](../sources/VH-30.md#cp02-f222):173 · [HC04](../flows/HC.md#hc04), [HC05](../flows/HC.md#hc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonTrail.<items.map callback @83>` |
| Nhận diện | `{"type":"\"button\"","aria-label":"\"Đóng thông tin bài học\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={close}` |
| Điều kiện bao quanh | `selected` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0243"></a>

**UI0243 — Link** · [apps/web/src/features/learning/LessonTrail.tsx](../sources/VH-30.md#cp02-f222):189 · [HC04](../flows/HC.md#hc04), [HC05](../flows/HC.md#hc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LessonTrail.<items.map callback @83>` |
| Nhận diện | `{"to":"{lesson.to}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `selected` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0244"></a>

**UI0244 — Link** · [apps/web/src/features/learning/WritingTaskPage.tsx](../sources/VH-30.md#cp02-f224):60 · [BV01](../flows/BV.md#bv01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingTaskContent` |
| Nhận diện | `{"to":"{spacePath(space)}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0245"></a>

**UI0245 — Button** · [apps/web/src/features/learning/WritingTaskPage.tsx](../sources/VH-30.md#cp02-f224):64 · [BV01](../flows/BV.md#bv01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingTaskContent` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setError(''); setAttempt(attempt + 1); }}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0246"></a>

**UI0246 — input** · [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/VH-31.md#cp02-f231):155 · [TK01](../flows/TK.md#tk01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `SurveyPage.<purposeOptions.map callback @153>` |
| Nhận diện | `{"type":"\"radio\"","name":"\"purpose\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={() => commitDraft({ ...draft, purpose: option.value, }) }` |
| Điều kiện bao quanh | `currentStep === 0` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0247"></a>

**UI0247 — input** · [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/VH-31.md#cp02-f231):176 · [TK01](../flows/TK.md#tk01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `SurveyPage.<confidenceOptions.map callback @174>` |
| Nhận diện | `{"type":"\"radio\"","name":"\"confidence\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={() => commitDraft({ ...draft, confidence: option.value, }) }` |
| Điều kiện bao quanh | `currentStep === 1` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0248"></a>

**UI0248 — input** · [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/VH-31.md#cp02-f231):197 · [TK01](../flows/TK.md#tk01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `SurveyPage.<studyTimeOptions.map callback @195>` |
| Nhận diện | `{"type":"\"radio\"","name":"\"studyTime\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={() => commitDraft({ ...draft, studyTime: option.value, }) }` |
| Điều kiện bao quanh | `currentStep === 2` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0249"></a>

**UI0249 — input** · [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/VH-31.md#cp02-f231):223 · [TK01](../flows/TK.md#tk01)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `SurveyPage.<topicOptions.map callback @221>` |
| Nhận diện | `{"type":"\"checkbox\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={() => toggleTopic(option.value)}` |
| Điều kiện bao quanh | `currentStep === 3` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0250"></a>

**UI0250 — Button** · [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/VH-31.md#cp02-f231):245 · [TK02](../flows/TK.md#tk02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `SurveyPage` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={goBack}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0251"></a>

**UI0251 — Button** · [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/VH-31.md#cp02-f231):253 · [TK02](../flows/TK.md#tk02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `SurveyPage` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={goForward}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0252"></a>

**UI0252 — Button** · [apps/web/src/features/onboarding/pages/SurveyPage.tsx](../sources/VH-31.md#cp02-f231):263 · [TK03](../flows/TK.md#tk03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `SurveyPage` |
| Nhận diện | `{"type":"\"button\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={skipSurvey}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0253"></a>

**UI0253 — details** · [apps/web/src/features/reports/ReportSummary.tsx](../sources/VH-31.md#cp02-f233):99 · [BC04](../flows/BC.md#bc04), [BC09](../flows/BC.md#bc09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportSummary` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0254"></a>

**UI0254 — summary** · [apps/web/src/features/reports/ReportSummary.tsx](../sources/VH-31.md#cp02-f233):100 · [BC04](../flows/BC.md#bc04), [BC09](../flows/BC.md#bc09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportSummary` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0255"></a>

**UI0255 — Link** · [apps/web/src/features/reports/ReportSummary.tsx](../sources/VH-31.md#cp02-f233):167 · [BC07](../flows/BC.md#bc07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportSummary` |
| Nhận diện | `{"to":"\"/studio/admin?manage=jobs\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `role === 'admin'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0256"></a>

**UI0256 — Link** · [apps/web/src/features/reports/ReportTables.tsx](../sources/VH-31.md#cp02-f234):114 · [BC07](../flows/BC.md#bc07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `EventTable.<data.events.map callback @48>` |
| Nhận diện | `{"to":"{ '/studio/admin?manage=jobs&job=' + encodeURIComponent(e.jobId) + '&queue=' + (e.type === 'writing' ? 'writing' : 'content') }"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `e.jobId`<br>`admin`<br>`!data.events.length` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0257"></a>

**UI0257 — Button** · [apps/web/src/features/reports/ReportTables.tsx](../sources/VH-31.md#cp02-f234):269 · [BC03](../flows/BC.md#bc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TeamTable.<data.people.map callback @223>.<onClick callback @269>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => onPerson(person.id)}` |
| Điều kiện bao quanh | `!data.people.length` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0258"></a>

**UI0258 — details** · [apps/web/src/features/reports/ReportTables.tsx](../sources/VH-31.md#cp02-f234):315 · [BC06](../flows/BC.md#bc06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LearnerSummary` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0259"></a>

**UI0259 — summary** · [apps/web/src/features/reports/ReportTables.tsx](../sources/VH-31.md#cp02-f234):316 · [BC06](../flows/BC.md#bc06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `LearnerSummary` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0260"></a>

**UI0260 — form** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):115 · [BC05](../flows/BC.md#bc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onSubmit={(event) => { event.preventDefault(); change('q', String(new FormData(event.currentTarget).get('q') ?? '')); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0261"></a>

**UI0261 — Input** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):125 · [BC05](../flows/BC.md#bc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | `{"name":"\"q\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0262"></a>

**UI0262 — Button** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):127 · [BC05](../flows/BC.md#bc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | `{"type":"\"submit\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0263"></a>

**UI0263 — Select** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):135 · [BC04](../flows/BC.md#bc04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => change('action', event.target.value)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0264"></a>

**UI0264 — Button** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):162 · [BC05](../flows/BC.md#bc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={data.page <= 1}`<br>`onClick={() => change('page', String(data.page - 1))}` |
| Điều kiện bao quanh | `data` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0265"></a>

**UI0265 — Button** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):168 · [BC05](../flows/BC.md#bc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={data.page * data.pageSize >= data.total}`<br>`onClick={() => change('page', String(data.page + 1))}` |
| Điều kiện bao quanh | `data` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0266"></a>

**UI0266 — Button** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):187 · [BC01](../flows/BC.md#bc01), [BC02](../flows/BC.md#bc02), [BC06](../flows/BC.md#bc06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace.<[ ['team', 'Đội ngũ'], ['mine', 'Việ callback @186>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => change('report', value)}` |
| Điều kiện bao quanh | `admin && !navigationInSidebar` |
| Khả năng xuất hiện | Nhánh component khi navigationInSidebar=false; nơi ghép Staff hiện truyền true nên không hiện trong bố cục đó |

<a id="ui0267"></a>

**UI0267 — Button** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):198 · [BC03](../flows/BC.md#bc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace.<onClick callback @198>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => change('person', '')}` |
| Điều kiện bao quanh | `person` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0268"></a>

**UI0268 — Button** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):210 · [BC05](../flows/BC.md#bc05)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setAttempt((value) => value + 1)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0269"></a>

**UI0269 — Input** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):222 · [BC04](../flows/BC.md#bc04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | `{"type":"\"month\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => change('month', event.target.value)}` |
| Điều kiện bao quanh | `mode !== 'learners'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0270"></a>

**UI0270 — Select** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):233 · [BC04](../flows/BC.md#bc04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => change('reportRole', event.target.value) }` |
| Điều kiện bao quanh | `mode === 'team'`<br>`mode !== 'learners'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0271"></a>

**UI0271 — Select** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):249 · [BC04](../flows/BC.md#bc04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => change('space', event.target.value)}` |
| Điều kiện bao quanh | `mode !== 'learners'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0272"></a>

**UI0272 — Select** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):262 · [BC06](../flows/BC.md#bc06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => change('days', event.target.value)}` |
| Điều kiện bao quanh | `mode !== 'learners'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0273"></a>

**UI0273 — TeamTable** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):390 · [BC03](../flows/BC.md#bc03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | `{"role":"{selectedRole}"}` |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onPerson={(id) => change('person', id)}` |
| Điều kiện bao quanh | `data.kind === 'person'`<br>`data.kind === 'learners'`<br>`!data`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0274"></a>

**UI0274 — Link** · [apps/web/src/features/reports/ReportsWorkspace.tsx](../sources/VH-32.md#cp02-f237):402 · [CH12](../flows/CH.md#ch12)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `ReportsWorkspace` |
| Nhận diện | `{"to":"{'/studio/' + role}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `!navigationInSidebar` |
| Khả năng xuất hiện | Nhánh component khi navigationInSidebar=false; nơi ghép Staff hiện truyền true nên không hiện trong bố cục đó |

<a id="ui0275"></a>

**UI0275 — a** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):117 · [CH13](../flows/CH.md#ch13), [CH17](../flows/CH.md#ch17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout` |
| Nhận diện | `{"href":"\"#staff-content\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0276"></a>

**UI0276 — Button** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):121 · [CH13](../flows/CH.md#ch13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setOpenKey(location.key)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0277"></a>

**UI0277 — div** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):132 · [CH13](../flows/CH.md#ch13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `aria-hidden="true"`<br>`onPointerDown={() => setOpenKey(null)}` |
| Điều kiện bao quanh | `mobile && open` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0278"></a>

**UI0278 — Link** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):148 · [CH02](../flows/CH.md#ch02), [CH13](../flows/CH.md#ch13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout` |
| Nhận diện | `{"to":"\"/\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | `onClick={() => setOpenKey(null)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0279"></a>

**UI0279 — Button** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):156 · [CH13](../flows/CH.md#ch13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout` |
| Nhận diện | `{"aria-label":"\"Đóng menu công việc\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setOpenKey(null)}` |
| Điều kiện bao quanh | `mobile` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0280"></a>

**UI0280 — Select** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):168 · [CH11](../flows/CH.md#ch11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => { const target = areas.find( (item) => item.id === event.target.value, ); if (target) { setOpenKey(null); navigate(target.path); } }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0281"></a>

**UI0281 — Link** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):199 · [CH12](../flows/CH.md#ch12), [CH13](../flows/CH.md#ch13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout.<groups.map callback @193>.<items .filter((item) => item.group === group callback @198>` |
| Nhận diện | `{"to":"{staffDestination(area!, item, params)}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | `onClick={() => setOpenKey(null)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0282"></a>

**UI0282 — Link** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):214 · [CH09](../flows/CH.md#ch09), [CH13](../flows/CH.md#ch13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout.<onClick callback @214>` |
| Nhận diện | `{"to":"\"/learn\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | `onClick={() => setOpenKey(null)}` |
| Điều kiện bao quanh | `user.permissions.includes('HOC_KHOA_HOC')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0283"></a>

**UI0283 — Link** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):217 · [CH09](../flows/CH.md#ch09), [CH13](../flows/CH.md#ch13)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout.<onClick callback @217>` |
| Nhận diện | `{"to":"\"/practice\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | `onClick={() => setOpenKey(null)}` |
| Điều kiện bao quanh | `user.permissions.includes('HOC_KHOA_HOC')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0284"></a>

**UI0284 — Button** · [apps/web/src/features/staff/StaffLayout.tsx](../sources/VH-33.md#cp02-f244):235 · [CH07](../flows/CH.md#ch07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffLayout` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => void refresh()}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0285"></a>

**UI0285 — Button** · [apps/web/src/features/staff/StaffPage.tsx](../sources/VH-33.md#cp02-f245):48 · [CH07](../flows/CH.md#ch07), [CH08](../flows/CH.md#ch08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffGate.<onClick callback @48>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => void refresh()}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0286"></a>

**UI0286 — Navigate** · [apps/web/src/features/staff/StaffPage.tsx](../sources/VH-33.md#cp02-f245):53 · [CH08](../flows/CH.md#ch08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffGate` |
| Nhận diện | `{"to":"\"/login\""}` |
| Phân loại | router-redirect |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0287"></a>

**UI0287 — Link** · [apps/web/src/features/staff/StaffPage.tsx](../sources/VH-33.md#cp02-f245):69 · [TK09](../flows/TK.md#tk09), [CH08](../flows/CH.md#ch08)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffGate` |
| Nhận diện | `{"to":"\"/account\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0288"></a>

**UI0288 — Link** · [apps/web/src/features/staff/StaffPage.tsx](../sources/VH-33.md#cp02-f245):113 · [CH11](../flows/CH.md#ch11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `StaffContent.<accessibleStaffAreas(session.user).map callback @112>` |
| Nhận diện | `{"to":"{item.path}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `area?.id === 'editor'`<br>`area?.id === 'teacher'`<br>`area?.id === 'admin'`<br>`overview && area` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0289"></a>

**UI0289 — Input** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):24 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...r, title: e.target.value })}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0290"></a>

**UI0290 — Textarea** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):32 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...r, description: e.target.value })}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0291"></a>

**UI0291 — Input** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):48 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm.<r.criteria.map callback @38>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => criterion(i, { ...c, title: e.target.value })}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0292"></a>

**UI0292 — Textarea** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):56 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm.<r.criteria.map callback @38>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => criterion(i, { ...c, description: e.target.value }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0293"></a>

**UI0293 — Input** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):72 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm.<r.criteria.map callback @38>.<c.levels.map callback @65>` |
| Nhận diện | `{"type":"\"number\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => criterion(i, { ...c, levels: c.levels.map((x, n) => n === j ? { ...x, score: Number(e.target.value) } : x, ), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0294"></a>

**UI0294 — Input** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):92 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm.<r.criteria.map callback @38>.<c.levels.map callback @65>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => criterion(i, { ...c, levels: c.levels.map((x, n) => n === j ? { ...x, label: e.target.value } : x, ), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0295"></a>

**UI0295 — Textarea** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):107 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm.<r.criteria.map callback @38>.<c.levels.map callback @65>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => criterion(i, { ...c, levels: c.levels.map((x, n) => n === j ? { ...x, description: e.target.value } : x, ), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0296"></a>

**UI0296 — Button** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):120 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm.<r.criteria.map callback @38>.<c.levels.map callback @65>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => criterion(i, { ...c, levels: c.levels.filter((_, n) => n !== j), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0297"></a>

**UI0297 — Button** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):133 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm.<r.criteria.map callback @38>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={c.levels.length >= 10}`<br>`onClick={() => criterion(i, { ...c, levels: [ ...c.levels, { score: c.levels.length ? Math.min(100, c.levels[c.levels.length - 1].score + 1) : 1, label: '', description: '', }, ], }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0298"></a>

**UI0298 — Button** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):153 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm.<r.criteria.map callback @38>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => onChange({ ...r, criteria: r.criteria.filter((_, n) => n !== i), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0299"></a>

**UI0299 — Button** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):166 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `RubricForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={r.criteria.length >= 20}`<br>`onClick={() => onChange({ ...r, criteria: [ ...r.criteria, { id: crypto.randomUUID(), title: '', description: '', levels: [], }, ], }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0300"></a>

**UI0300 — Input** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):200 · [ND16](../flows/ND.md#nd16)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...d, title: e.target.value })}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0301"></a>

**UI0301 — Textarea** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):208 · [ND16](../flows/ND.md#nd16)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...d, prompt: e.target.value })}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0302"></a>

**UI0302 — Textarea** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):217 · [ND16](../flows/ND.md#nd16)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...d, instructions: e.target.value })}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0303"></a>

**UI0303 — Textarea** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):228 · [ND16](../flows/ND.md#nd16)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm.<d.requirements.map callback @224>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...d, requirements: d.requirements.map((x, n) => n === i ? e.target.value : x, ), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0304"></a>

**UI0304 — Button** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):241 · [ND16](../flows/ND.md#nd16)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm.<d.requirements.map callback @224>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => onChange({ ...d, requirements: d.requirements.filter((_, n) => n !== i), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0305"></a>

**UI0305 — Button** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):253 · [ND16](../flows/ND.md#nd16)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={d.requirements.length >= 30}`<br>`onClick={() => onChange({ ...d, requirements: [...d.requirements, ''] }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0306"></a>

**UI0306 — Input** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):274 · [ND16](../flows/ND.md#nd16)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm.<( ['minSentences', 'maxSentences', 'minWords', 'ma callback @264>` |
| Nhận diện | `{"type":"\"number\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...d, [key]: e.target.value === '' ? null : Number(e.target.value), }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0307"></a>

**UI0307 — Input** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):293 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm` |
| Nhận diện | `{"type":"\"checkbox\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => onChange({ ...d, rubric: e.target.checked ? null : { title: '', description: '', criteria: [] }, }) }` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0308"></a>

**UI0308 — RubricForm** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):308 · [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskForm` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onChange={(rubric) => onChange({ ...d, rubric })}` |
| Điều kiện bao quanh | `d.rubric` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0309"></a>

**UI0309 — details** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):391 · [ND18](../flows/ND.md#nd18)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `CriterionSection` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | `onToggle={(event) => setOpen(event.currentTarget.open)}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0310"></a>

**UI0310 — summary** · [apps/web/src/features/writing-authoring/TaskForm.tsx](../sources/VH-34.md#cp02-f251):395 · [ND18](../flows/ND.md#nd18)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `CriterionSection` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0311"></a>

**UI0311 — TaskEditor** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):74 · [ND14](../flows/ND.md#nd14), [ND23](../flows/ND.md#nd23)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingAuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onBack={() => { setSelected(null); setAttempt(attempt + 1); }}`<br>`onSuccessor={setSelected}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0312"></a>

**UI0312 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):93 · [ND14](../flows/ND.md#nd14), [ND23](../flows/ND.md#nd23)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingAuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { setError(''); setAttempt(attempt + 1); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0313"></a>

**UI0313 — Select** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):107 · [ND14](../flows/ND.md#nd14), [ND23](../flows/ND.md#nd23)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingAuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(event) => { setSpace(event.target.value as 'study' \| 'practice'); setUnit(''); createKey.current = crypto.randomUUID(); }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0314"></a>

**UI0314 — Select** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):123 · [ND15](../flows/ND.md#nd15)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingAuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => { setUnit(e.target.value); createKey.current = crypto.randomUUID(); }}` |
| Điều kiện bao quanh | `!editor` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0315"></a>

**UI0315 — Input** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):141 · [ND15](../flows/ND.md#nd15)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingAuthoringWorkspace` |
| Nhận diện | `{"type":"\"checkbox\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onChange={(e) => { setInherit(e.target.checked); createKey.current = crypto.randomUUID(); }}` |
| Điều kiện bao quanh | `!editor` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0316"></a>

**UI0316 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):151 · [ND15](../flows/ND.md#nd15)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingAuthoringWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| !unit}`<br>`onClick={async () => { setBusy(true); setError(''); try { setSelected( await writingAuthoringApi.create( unit, createKey.current, inherit, ), ); createKey.current = crypto.randomUUID(); } catch (e) { setError(e instanceof Error ? e.message : 'Chưa tạo được.'); } finally { setBusy(false); } }}` |
| Điều kiện bao quanh | `!editor` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0317"></a>

**UI0317 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):210 · [ND14](../flows/ND.md#nd14), [ND23](../flows/ND.md#nd23)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingAuthoringWorkspace.<list.drafts .filter((x) => (x.space ?? 'study') callback @190>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={async () => { setBusy(true); setError(''); try { setSelected(await writingAuthoringApi.get(x.id, editor)); } catch (e) { setError( e instanceof Error ? e.message : 'Chưa mở được.', ); } finally { setBusy(false); } }}` |
| Điều kiện bao quanh | `!list.drafts.some((x) => (x.space ?? 'study') === space)`<br>`!list` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0318"></a>

**UI0318 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):421 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => (dirty ? setLeaving(true) : onBack())}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0319"></a>

**UI0319 — details** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):443 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `editor && legacyNote.value` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0320"></a>

**UI0320 — summary** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):444 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `editor && legacyNote.value` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0321"></a>

**UI0321 — Textarea** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):449 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | `{"aria-label":"\"Ghi chú dự phòng cũ\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `readOnly=true` |
| Điều kiện bao quanh | `editor && legacyNote.value` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0322"></a>

**UI0322 — details** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):457 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `editor && server.status !== 'ChoDuyet' && note.trim()` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0323"></a>

**UI0323 — summary** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):458 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `editor && server.status !== 'ChoDuyet' && note.trim()` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0324"></a>

**UI0324 — Textarea** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):459 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | `{"aria-label":"\"Ghi chú chưa gửi\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `readOnly=true` |
| Điều kiện bao quanh | `editor && server.status !== 'ChoDuyet' && note.trim()` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0325"></a>

**UI0325 — details** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):463 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `recoveryData` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0326"></a>

**UI0326 — summary** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):464 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `recoveryData` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0327"></a>

**UI0327 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):476 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor.<onClick callback @476>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void recover(false)}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0328"></a>

**UI0328 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):480 · [ND20](../flows/ND.md#nd20)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor.<onClick callback @480>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void recover(true)}` |
| Điều kiện bao quanh | `editable`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0329"></a>

**UI0329 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):490 · [ND18](../flows/ND.md#nd18)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor.<onClick callback @490>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setPreview(!preview)}` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0330"></a>

**UI0330 — TaskForm** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):499 · [ND16](../flows/ND.md#nd16), [ND17](../flows/ND.md#nd17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onChange={change}` |
| Điều kiện bao quanh | `preview \|\| !editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0331"></a>

**UI0331 — details** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):507 · [ND18](../flows/ND.md#nd18)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0332"></a>

**UI0332 — summary** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):508 · [ND18](../flows/ND.md#nd18)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0333"></a>

**UI0333 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):524 · [ND19](../flows/ND.md#nd19)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor.<onClick callback @524>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => void save()}` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0334"></a>

**UI0334 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):527 · [ND22](../flows/ND.md#nd22)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => setConfirm('submit')}` |
| Điều kiện bao quanh | `editable` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0335"></a>

**UI0335 — Textarea** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):540 · [ND24](../flows/ND.md#nd24)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onChange={(e) => { setNote(e.target.value); setStorageError(!storeTextBackup(noteKey, e.target.value)); }}` |
| Điều kiện bao quanh | `editor && server.status === 'ChoDuyet'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0336"></a>

**UI0336 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):550 · [ND24](../flows/ND.md#nd24)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| !note.trim()}`<br>`onClick={() => setConfirm('revise')}` |
| Điều kiện bao quanh | `editor && server.status === 'ChoDuyet'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0337"></a>

**UI0337 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):556 · [ND24](../flows/ND.md#nd24)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy \|\| !note.trim()}`<br>`onClick={() => setConfirm('approve')}` |
| Điều kiện bao quanh | `editor && server.status === 'ChoDuyet'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0338"></a>

**UI0338 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):566 · [ND25](../flows/ND.md#nd25)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => setConfirm('publish')}` |
| Điều kiện bao quanh | `editor && server.status === 'DaPheDuyet' && !server.published` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0339"></a>

**UI0339 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):583 · [ND26](../flows/ND.md#nd26)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={async () => { setBusy(true); setError(''); try { onSuccessor( await writingAuthoringApi.successor( initial.id, server.revision, successorKey.current, ), ); } catch (e) { setError( e instanceof Error ? e.message : 'Chưa tạo được bản kế thừa.', ); } finally { setBusy(false); } }}` |
| Điều kiện bao quanh | `!editor && server.published` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0340"></a>

**UI0340 — details** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):615 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `Boolean(server.lineage?.length)` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0341"></a>

**UI0341 — summary** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):616 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `Boolean(server.lineage?.length)` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0342"></a>

**UI0342 — details** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):628 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor.<server.history.map callback @627>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0343"></a>

**UI0343 — summary** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):629 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor.<server.history.map callback @627>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0344"></a>

**UI0344 — WritingDialog** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):643 · [ND22](../flows/ND.md#nd22), [ND24](../flows/ND.md#nd24), [ND25](../flows/ND.md#nd25)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => setConfirm(null)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0345"></a>

**UI0345 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):671 · [ND22](../flows/ND.md#nd22), [ND24](../flows/ND.md#nd24), [ND25](../flows/ND.md#nd25)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor.<onClick callback @671>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setConfirm(null)}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0346"></a>

**UI0346 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):672 · [ND22](../flows/ND.md#nd22), [ND24](../flows/ND.md#nd24), [ND25](../flows/ND.md#nd25)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { const action = confirm; setConfirm(null); void act(action); }}` |
| Điều kiện bao quanh | `confirm` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0347"></a>

**UI0347 — WritingDialog** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):686 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => { setLeaving(false); if (blocker.state === 'blocked') blocker.reset(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0348"></a>

**UI0348 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):695 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setLeaving(false); if (blocker.state === 'blocked') blocker.reset(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0349"></a>

**UI0349 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):704 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={async () => { if (await save()) { if (blocker.state === 'blocked') blocker.proceed(); else onBack(); } }}` |
| Điều kiện bao quanh | `editable`<br>`(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0350"></a>

**UI0350 — Button** · [apps/web/src/features/writing-authoring/WritingAuthoringWorkspace.tsx](../sources/VH-35.md#cp02-f253):717 · [ND21](../flows/ND.md#nd21)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `TaskEditor` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={busy}`<br>`onClick={() => { if (blocker.state === 'blocked') blocker.proceed(); else onBack(); }}` |
| Điều kiện bao quanh | `(leaving \|\| blocker.state === 'blocked')` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0351"></a>

**UI0351 — details** · [apps/web/src/features/writing/WritingBrief.tsx](../sources/VH-36.md#cp02-f257):38 · [BV03](../flows/BV.md#bv03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingBrief` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0352"></a>

**UI0352 — summary** · [apps/web/src/features/writing/WritingBrief.tsx](../sources/VH-36.md#cp02-f257):39 · [BV03](../flows/BV.md#bv03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingBrief` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0353"></a>

**UI0353 — details** · [apps/web/src/features/writing/WritingBrief.tsx](../sources/VH-36.md#cp02-f257):42 · [BV03](../flows/BV.md#bv03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingBrief` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0354"></a>

**UI0354 — summary** · [apps/web/src/features/writing/WritingBrief.tsx](../sources/VH-36.md#cp02-f257):43 · [BV03](../flows/BV.md#bv03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingBrief` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0355"></a>

**UI0355 — section** · [apps/web/src/features/writing/WritingDialog.tsx](../sources/VH-36.md#cp02-f259):31 · [CH14](../flows/CH.md#ch14)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingDialog` |
| Nhận diện | `{"role":"\"dialog\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); onClose(); } if (event.key !== 'Tab') return; const buttons = Array.from( panel.current?.querySelectorAll<HTMLElement>(focusable) ?? [], ); const first = buttons[0]; const last = buttons[buttons.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0356"></a>

**UI0356 — Link** · [apps/web/src/features/writing/WritingHub.tsx](../sources/VH-36.md#cp02-f260):38 · [BV02](../flows/BV.md#bv02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingHub` |
| Nhận diện | `{"to":"\"/learn\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0357"></a>

**UI0357 — Button** · [apps/web/src/features/writing/WritingHub.tsx](../sources/VH-36.md#cp02-f260):43 · [BV02](../flows/BV.md#bv02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingHub` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setError(''); setAttempt(attempt + 1); }}` |
| Điều kiện bao quanh | `error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0358"></a>

**UI0358 — Link** · [apps/web/src/features/writing/WritingHub.tsx](../sources/VH-36.md#cp02-f260):65 · [BV02](../flows/BV.md#bv02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingHub.<data.workspaces.map callback @63>` |
| Nhận diện | `{"to":"{&#96;${spacePath(item.space)}/writing/${encodeURIComponent(item.taskId)}&#96;}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `!data`<br>`error` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0359"></a>

**UI0359 — Link** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):32 · [BV11](../flows/BV.md#bv11), [CH02](../flows/CH.md#ch02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | `{"to":"{&#96;${spacePath(server.task.space)}?course=${encodeURIComponent(server.task.courseId)}&#96;}"}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0360"></a>

**UI0360 — Link** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):37 · [BV11](../flows/BV.md#bv11), [CH02](../flows/CH.md#ch02)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | `{"to":"\"/learn/writing\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0361"></a>

**UI0361 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):51 · [BV03](../flows/BV.md#bv03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setTab('write')}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0362"></a>

**UI0362 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):57 · [BV09](../flows/BV.md#bv09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setTab('history')}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0363"></a>

**UI0363 — details** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):101 · [BV06](../flows/BV.md#bv06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `draft.conflict`<br>`tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0364"></a>

**UI0364 — summary** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):102 · [BV06](../flows/BV.md#bv06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `draft.conflict`<br>`tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0365"></a>

**UI0365 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):112 · [BV06](../flows/BV.md#bv06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={draft.busy \|\| draft.submitting \|\| draft.resolving}`<br>`onClick={() => void draft.resolveConflict(false)}` |
| Điều kiện bao quanh | `draft.conflict`<br>`tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0366"></a>

**UI0366 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):118 · [BV06](../flows/BV.md#bv06)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={draft.busy \|\| draft.submitting \|\| draft.resolving}`<br>`onClick={() => void draft.resolveConflict(true)}` |
| Điều kiện bao quanh | `draft.conflict`<br>`tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0367"></a>

**UI0367 — Textarea** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):135 · [BV03](../flows/BV.md#bv03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | `{"id":"\"writing-outline\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `readOnly={disabled}`<br>`onChange={(event) => draft.change('outline', event.target.value) }` |
| Điều kiện bao quanh | `tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0368"></a>

**UI0368 — Textarea** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):149 · [BV03](../flows/BV.md#bv03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | `{"id":"\"writing-content\""}` |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `readOnly={disabled}`<br>`onChange={(event) => draft.change('content', event.target.value) }` |
| Điều kiện bao quanh | `tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0369"></a>

**UI0369 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):178 · [BV04](../flows/BV.md#bv04)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={draft.busy \|\| draft.submitting \|\| draft.conflict}`<br>`onClick={() => void draft.save()}` |
| Điều kiện bao quanh | `draft.editable`<br>`tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0370"></a>

**UI0370 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):184 · [BV07](../flows/BV.md#bv07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={ draft.busy \|\| draft.submitting \|\| draft.conflict \|\| !text.content.trim() }`<br>`onClick={() => setConfirmSubmit(true)}` |
| Điều kiện bao quanh | `draft.editable`<br>`tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0371"></a>

**UI0371 — details** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):206 · [BV09](../flows/BV.md#bv09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace.<server.history.map callback @205>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0372"></a>

**UI0372 — summary** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):207 · [BV09](../flows/BV.md#bv09)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace.<server.history.map callback @205>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | native-disclosure |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | `tab === 'write'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0373"></a>

**UI0373 — WritingDialog** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):245 · [BV07](../flows/BV.md#bv07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => setConfirmSubmit(false)}` |
| Điều kiện bao quanh | `confirmSubmit` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0374"></a>

**UI0374 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):259 · [BV07](../flows/BV.md#bv07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace.<onClick callback @259>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => setConfirmSubmit(false)}` |
| Điều kiện bao quanh | `confirmSubmit` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0375"></a>

**UI0375 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):262 · [BV07](../flows/BV.md#bv07)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => { setConfirmSubmit(false); void draft.submit(); }}` |
| Điều kiện bao quanh | `confirmSubmit` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0376"></a>

**UI0376 — WritingDialog** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):275 · [BV11](../flows/BV.md#bv11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | callback-delegation |
| Handler/điều kiện tương tác | `onClose={() => blocker.state === 'blocked' && blocker.reset()}` |
| Điều kiện bao quanh | `blocker.state === 'blocked'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0377"></a>

**UI0377 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):284 · [BV11](../flows/BV.md#bv11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace.<onClick callback @284>` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `onClick={() => blocker.reset()}` |
| Điều kiện bao quanh | `blocker.state === 'blocked'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0378"></a>

**UI0378 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):287 · [BV11](../flows/BV.md#bv11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={ draft.busy \|\| draft.submitting \|\| draft.resolving \|\| draft.conflict }`<br>`onClick={async () => { if (await draft.save()) blocker.proceed(); }}` |
| Điều kiện bao quanh | `blocker.state === 'blocked'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0379"></a>

**UI0379 — Button** · [apps/web/src/features/writing/WritingWorkspace.tsx](../sources/VH-36.md#cp02-f261):301 · [BV11](../flows/BV.md#bv11)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `WritingWorkspace` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | control-or-handler |
| Handler/điều kiện tương tác | `disabled={draft.busy \|\| draft.submitting \|\| draft.resolving}`<br>`onClick={() => blocker.proceed()}` |
| Điều kiện bao quanh | `blocker.state === 'blocked'` |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0380"></a>

**UI0380 — button** · [apps/web/src/shared/components/Button.tsx](../sources/VH-37.md#cp02-f270):19 · [CH16](../flows/CH.md#ch16), [CH17](../flows/CH.md#ch17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `Button` |
| Nhận diện | `{"type":"{type}"}` |
| Phân loại | reusable-control |
| Handler/điều kiện tương tác | `disabled={disabled \|\| loading}` |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0381"></a>

**UI0381 — input** · [apps/web/src/shared/components/FormControls.tsx](../sources/VH-37.md#cp02-f272):5 · [CH16](../flows/CH.md#ch16), [CH17](../flows/CH.md#ch17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `Input` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | reusable-control |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0382"></a>

**UI0382 — select** · [apps/web/src/shared/components/FormControls.tsx](../sources/VH-37.md#cp02-f272):9 · [CH16](../flows/CH.md#ch16), [CH17](../flows/CH.md#ch17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `Select` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | reusable-control |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0383"></a>

**UI0383 — textarea** · [apps/web/src/shared/components/FormControls.tsx](../sources/VH-37.md#cp02-f272):17 · [CH16](../flows/CH.md#ch16), [CH17](../flows/CH.md#ch17)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `Textarea` |
| Nhận diện | Theo nội dung/props trong source của dòng trên |
| Phân loại | reusable-control |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

<a id="ui0384"></a>

**UI0384 — Link** · [apps/web/src/shared/pages/NoticePage.tsx](../sources/VH-37.md#cp02-f281):20 · [CH03](../flows/CH.md#ch03)

| Thông tin | Giá trị |
| --- | --- |
| Chủ sở hữu | `NoticePage` |
| Nhận diện | `{"to":"\"/\""}` |
| Phân loại | navigation |
| Handler/điều kiện tương tác | Điều khiển native/link/submit hoặc chuyển props từ cha |
| Điều kiện bao quanh | Không có conditional expression bao quanh theo bộ trích; vẫn cần xét props/if/return trong component |
| Khả năng xuất hiện | Theo điều kiện props/nhánh trong source; chưa thao tác UI |

