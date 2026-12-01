import "server-only"

import { API_ERROR_CODE, ApiError, NETWORK_ERROR_CODE, toFieldErrors } from "./errors"
import type { ApiEnvelope } from "./types"

const DEFAULT_TIMEOUT_MS = 10_000

type ApiRequestOptions = {
  method?: "GET" | "POST"
  body?: unknown
  token?: string
  timeoutMs?: number
}

function getBaseUrl(): string {
  const baseUrl = process.env.API_BASE_URL
  if (!baseUrl) throw new Error("API_BASE_URL is not configured")
  return baseUrl.replace(/\/+$/, "")
}

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  try {
    return (await response.json()) as ApiEnvelope<T>
  } catch {
    throw new ApiError({
      status: response.status,
      code: response.status === 429 ? API_ERROR_CODE.RATE_LIMITED : API_ERROR_CODE.SERVER,
      message: `Unexpected response from API (${response.status})`,
    })
  }
}

export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, token, timeoutMs = DEFAULT_TIMEOUT_MS } = options

  const headers: Record<string, string> = { Accept: "application/json" }
  if (body !== undefined) headers["Content-Type"] = "application/json"
  if (token) headers.Authorization = token

  let response: Response
  try {
    response = await fetch(`${getBaseUrl()}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch (cause) {
    throw new ApiError({
      status: 0,
      code: NETWORK_ERROR_CODE,
      message: cause instanceof Error ? cause.message : "Network request failed",
    })
  }

  const envelope = await parseEnvelope<T>(response)

  if (!response.ok || !envelope.success) {
    const failure = envelope.success ? undefined : envelope
    throw new ApiError({
      status: response.status,
      code:
        failure?.code ??
        (response.status === 429 ? API_ERROR_CODE.RATE_LIMITED : API_ERROR_CODE.SERVER),
      message: failure?.message ?? `Request failed with status ${response.status}`,
      fieldErrors: toFieldErrors(failure?.errors),
    })
  }

  return envelope.data
}
