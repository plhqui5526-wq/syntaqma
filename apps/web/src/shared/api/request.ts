export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  code?: string;
  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string> = {},
    code?: string,
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

export async function request(path: string, body?: unknown): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'include',
      headers:
        body === undefined
          ? {}
          : { 'Content-Type': 'application/json', 'X-Syntaqma-Request': '1' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      'Không kết nối được với máy chủ. Nội dung bạn nhập vẫn được giữ.',
      0,
    );
  }
  if (response.status === 204) return null;
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error =
      data && typeof data === 'object'
        ? (data as {
            message?: string | string[];
            fieldErrors?: Record<string, string>;
            code?: string;
          })
        : {};
    throw new ApiError(
      Array.isArray(error.message)
        ? error.message[0]
        : (error.message ?? 'Máy chủ chưa xử lý được yêu cầu.'),
      response.status,
      error.fieldErrors,
      error.code,
    );
  }
  return data;
}
