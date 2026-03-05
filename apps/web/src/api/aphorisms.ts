const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export type Aphorism = {
  id: string;
  text: string;
  createdAt: string;
};

export type AphorismListResponse = {
  items: Aphorism[];
  total: number;
};

export type ApiError = {
  error: string;
  details?: Record<string, string>;
};

export class ApiRequestError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(message: string, status: number, details?: Record<string, string>) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    let apiError: ApiError | null = null;
    try {
      apiError = await res.json() as ApiError;
    } catch {}
    throw new ApiRequestError(
      apiError?.error ?? `Request failed with status ${res.status}`,
      res.status,
      apiError?.details
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export async function fetchAphorisms(
  page: number = 1,
  limit: number = 20
): Promise<AphorismListResponse> {
  const offset = (page - 1) * limit;
  return request<AphorismListResponse>(`/api/aphorisms?offset=${offset}&limit=${limit}`);
}

export async function createAphorism(text: string): Promise<Aphorism> {
  return request<Aphorism>("/api/aphorisms", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export async function updateAphorism(id: string, text: string): Promise<Aphorism> {
  return request<Aphorism>(`/api/aphorisms/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ text }),
  });
}

export async function deleteAphorism(id: string): Promise<void> {
  return request<void>(`/api/aphorisms/${id}`, {
    method: "DELETE",
  });
}
