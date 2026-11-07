/**
 * Đường gửi HTTP dùng chung của UI; chuẩn hóa lỗi để form giữ và hiển thị dữ liệu đang nhập.
 */
/**
 * Mang HTTP status, lỗi từng trường, code nghiệp vụ và thời gian chờ về màn hình gọi.
 * Lớp chỉ đóng gói thông tin; không tự retry hoặc đổi trạng thái đăng nhập.
 */
export class ApiError extends Error {
  status: number;
  // Record<string, string> mô tả object có khóa và giá trị đều là chuỗi, ví dụ tên trường -> thông báo lỗi.
  fieldErrors: Record<string, string>;
  code?: string;
  retryAfterSeconds?: number;
  /**
   * Lưu thông tin lỗi đã đọc từ response hoặc lỗi kết nối để caller quyết định cách phục hồi.
   */
  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string> = {},
    code?: string,
    retryAfterSeconds?: number,
  ) {
    // super gọi constructor của Error trước khi thêm các thông tin riêng; ApiError vẫn là một Error chuẩn.
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Không có body thì GET, có body thì POST; luôn gửi cookie của origin được phép.
 * POST có JSON và header nhận diện; 204 trả null, lỗi được đổi thành ApiError để caller xử lý.
 */
export async function request(
  path: string,
  // ? cho phép bỏ qua đối số; unknown bắt buộc bên sử dụng kiểm tra dữ liệu trước khi dùng như một kiểu cụ thể.
  body?: unknown,
  signal?: AbortSignal,
): Promise<unknown> {
  let response: Response;
  try {
    // fetch trả Promise<Response>: lỗi mạng làm Promise thất bại, nhưng HTTP 4xx/5xx vẫn cần kiểm tra response.ok bên dưới.
    response = await fetch(path, {
      method: body === undefined ? 'GET' : 'POST',
      // Cho phép gửi cookie phiên khi chính sách cookie/CORS của trình duyệt cho phép; không tự tạo phiên đăng nhập.
      credentials: 'include',
      // ... trải các thuộc tính vào object: chỉ thêm signal khi được truyền vào, để có thể yêu cầu hủy fetch.
      ...(signal ? { signal } : {}),
      headers:
        body === undefined
          ? {}
          : { 'Content-Type': 'application/json', 'X-Syntaqma-Request': '1' },
      // JSON.stringify đổi object thành chuỗi JSON để gửi qua HTTP; header phía trên cho máy chủ biết định dạng này.
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      'Không kết nối được với máy chủ. Nội dung bạn nhập vẫn được giữ.',
      0,
    );
  }
  if (response.status === 204) return null;
  // response.json đọc/phân tích body; nếu body không phải JSON hợp lệ thì giữ null để xử lý tiếp.
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    // as chỉ thông báo kiểu cho TypeScript, không kiểm tra cấu trúc lúc chạy; đây là cách đọc lỗi theo hợp đồng API.
    const error =
      data && typeof data === 'object'
        ? (data as {
            message?: string | string[];
            fieldErrors?: Record<string, string>;
            code?: string;
            retryAfterSeconds?: number;
          })
        : {};
    throw new ApiError(
      Array.isArray(error.message)
        ? error.message[0]
        : (error.message ?? 'Máy chủ chưa xử lý được yêu cầu.'),
      response.status,
      error.fieldErrors,
      error.code,
      typeof error.retryAfterSeconds === 'number' &&
        Number.isFinite(error.retryAfterSeconds)
        ? Math.min(3600, Math.max(0, error.retryAfterSeconds))
        : undefined,
    );
  }
  return data;
}
