export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  code?: string;
  retryAfterSeconds?: number;
  details?: unknown;

  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string> = {},
    code?: string,
    retryAfterSeconds?: number,
    details?: unknown,
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
    this.details = details;
  }
}

export async function request(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<unknown> {
  const isPost = body !== undefined;
  const headers: Record<string, string> = {};
  if (isPost) {
    headers["Content-Type"] = "application/json";
    headers["X-Syntaqma-Request"] = "1";
  }
  // Các API học và viết trả mã nội dung chuẩn cho client này.
  if (/^\/api\/(learning|writing)(?:\/|$)/.test(path)) {
    headers["X-Syntaqma-Content-Ids"] = "pk";
  }

  let response: Response;
  try {
    response = await fetch(path, {
      method: isPost ? "POST" : "GET",
      credentials: "include",
      ...(signal ? { signal } : {}),
      headers,
      body: isPost ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Không kết nối được với máy chủ. Nội dung bạn nhập vẫn được giữ.",
      0,
    );
  }

  if (response.status === 204) return null;
  const data: unknown = await response.json().catch(() => null);
  if (response.ok) return data;

  const error =
    data && typeof data === "object"
      ? (data as {
          message?: string | string[];
          fieldErrors?: Record<string, string>;
          code?: string;
          retryAfterSeconds?: number;
          details?: unknown;
        })
      : {};
  const retryAfter = error.retryAfterSeconds;
  throw new ApiError(
    Array.isArray(error.message)
      ? error.message[0]
      : (error.message ?? "Máy chủ chưa xử lý được yêu cầu."),
    response.status,
    error.fieldErrors,
    error.code,
    typeof retryAfter === "number" && Number.isFinite(retryAfter)
      ? Math.min(3600, Math.max(0, retryAfter))
      : undefined,
    error.details,
  );
}
