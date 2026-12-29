import { loginPath } from "../../utils/paths";
import { endSession, getToken } from "../../utils/session";

const API_URL = process.env.REACT_APP_API_URL ?? "http://localhost:8080";

/** Every endpoint answers with either `data` or `error`. */
interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export type ApiResult<T> =
  { status: true; message: T } | { status: false; message: string | undefined };

/** IDs may still be loading when a request is made. */
export type Id = number | string | null | undefined;

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const token = getToken();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...options?.headers,
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  } catch {
    return { error: "ติดต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง" };
  }
  // Only a missing, invalid or expired token is answered with 401.
  if (response.status === 401) {
    endSession();
    const { pathname, search } = window.location;
    window.location.assign(loginPath(pathname + search));
  }
  return response.json();
}

function toResult<T>({ data, error }: ApiResponse<T>): ApiResult<T> {
  return data
    ? { status: true, message: data }
    : { status: false, message: error };
}

/** GET that resolves to the data, or `false` when the API returned none. */
export async function getData<T>(path: string): Promise<T | false> {
  const { data } = await request<T>(path);
  return data || false;
}

const sendJson = async <T>(method: string, path: string, body: unknown) =>
  toResult(
    await request<T>(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

/** POST a JSON body, or nothing when the path says it all. */
export const postResult = <T>(path: string, body?: unknown) =>
  sendJson<T>("POST", path, body);

/** PUT a JSON body that replaces a record. */
export const putResult = <T>(path: string, body: unknown) =>
  sendJson<T>("PUT", path, body);

/** DELETE that resolves to the data, or `false` when the API returned none. */
export async function deleteData<T>(path: string): Promise<T | false> {
  const { data } = await request<T>(path, { method: "DELETE" });
  return data || false;
}

/** DELETE that keeps the error message of a refused request. */
export async function deleteResult<T>(path: string): Promise<ApiResult<T>> {
  return toResult(await request<T>(path, { method: "DELETE" }));
}
