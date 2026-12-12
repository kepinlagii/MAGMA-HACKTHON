import { ApiFailure } from "./types";

const DEFAULT_BASE_URL = "https://vsi.esdm.go.id/data";

type TokenCache = { token: string; expiresAt: number };
let tokenCache: TokenCache | null = null;

export function isMockMode(): boolean {
  return process.env.MAGMA_USE_MOCK !== "false";
}

function baseUrl(): string {
  return (process.env.MAGMA_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

function tokenTtlMs(): number {
  const minutes = Number(process.env.MAGMA_TOKEN_TTL_MINUTES ?? "55");
  return (Number.isFinite(minutes) && minutes > 0 ? minutes : 55) * 60_000;
}

/**
 * Login MAGMA: 1 successful login per app_id per hour.
 * Token disimpan di memory server, never dikirim ke frontend.
 */
export async function getAccessToken(): Promise<string> {
  if (tokenCache && tokenCache.expiresAt > Date.now()) return tokenCache.token;

  const appId = process.env.MAGMA_APP_ID;
  const secretKey = process.env.MAGMA_SECRET_KEY;
  if (!appId || !secretKey) {
    throw new ApiFailure("CREDENTIALS_MISSING", "MAGMA_APP_ID / MAGMA_SECRET_KEY belum diisi.", 503);
  }

  const url =
    `${baseUrl()}/api/login/stakeholder` +
    `?app_id=${encodeURIComponent(appId)}&secret_key=${encodeURIComponent(secretKey)}`;

  let response: Response;
  try {
    response = await fetch(url, { method: "POST", cache: "no-store" });
  } catch {
    throw new ApiFailure("UPSTREAM_UNREACHABLE", "Gagal menghubungi layanan login MAGMA.", 502);
  }

  if (response.status === 429) {
    throw new ApiFailure("LOGIN_LIMIT", "Batas login API MAGMA tercapai; token lama dipakai bila tersedia.", 429);
  }
  if (!response.ok) {
    throw new ApiFailure("LOGIN_FAILED", `Login MAGMA gagal (${response.status}).`, 502);
  }

  const payload = (await response.json()) as { token?: unknown };
  if (typeof payload.token !== "string" || !payload.token) {
    throw new ApiFailure("LOGIN_BAD_RESPONSE", "Respons login tidak memuat token.", 502);
  }

  tokenCache = { token: payload.token, expiresAt: Date.now() + tokenTtlMs() };
  return tokenCache.token;
}

export async function magmaGet<T>(path: string): Promise<T> {
  const token = await getAccessToken();
  let response: Response;
  try {
    response = await fetch(`${baseUrl()}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    throw new ApiFailure("UPSTREAM_UNREACHABLE", "Gagal menghubungi API MAGMA.", 502);
  }

  if (!response.ok) {
    throw new ApiFailure("UPSTREAM_ERROR", `API MAGMA merespons ${response.status}.`, 502);
  }
  return (await response.json()) as T;
}

export function resetTokenCacheForTests(): void {
  tokenCache = null;
}
