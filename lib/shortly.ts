export interface CreateRequest {
  originalUrl: string;
  customAlias?: string;
  expirationDays?: number;
}
export interface ShortLink {
  originalUrl: string;
  shortUrl: string;
  shortCode: string;
  expiresAt: number;
}
export interface LinkStats {
  originalUrl: string;
  shortCode: string;
  clickCount: number;
  createdAt: number;
  expiresAt: number;
}
const base = "";
const messages: Record<number, string> = {
  400: "Invalid URL or request. Check your inputs and try again.",
  404: "Short URL not found.",
  409: "This custom alias already exists. Try another.",
  410: "This URL has expired.",
  500: "Something went wrong. Please try again.",
  503: "Service temporarily unavailable. Try again shortly.",
};
export class ApiError extends Error {
  constructor(public status: number) {
    super(messages[status] || "Something went wrong. Please try again.");
  }
}
export function httpUrl(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^https?:\/\//i.test(value) ||
    /\s/.test(value)
  )
    return false;
  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}
export function isLink(value: unknown): value is ShortLink {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<ShortLink>;
  return (
    httpUrl(v.originalUrl) &&
    httpUrl(v.shortUrl) &&
    typeof v.shortCode === "string" &&
    !!v.shortCode &&
    Number.isFinite(v.expiresAt)
  );
}
async function request(path: string, options?: RequestInit) {
  let response: Response;
  try {
    response = await fetch(base + path, {
      ...options,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error("Unable to connect to the server. Please try again.");
  }
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
}
export async function createLink(body: CreateRequest): Promise<ShortLink> {
  const data = await request("/api/shorten", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!isLink(data))
    throw new Error("The server returned an invalid link. Please try again.");
  return data;
}
export async function getStats(code: string): Promise<LinkStats> {
  const data = await request("/api/stats/" + encodeURIComponent(code));
  if (
    !data ||
    data.shortCode !== code ||
    !Number.isFinite(data.clickCount) ||
    !Number.isFinite(data.createdAt) ||
    !Number.isFinite(data.expiresAt)
  )
    throw new Error("Unable to read link statistics.");
  return data;
}
