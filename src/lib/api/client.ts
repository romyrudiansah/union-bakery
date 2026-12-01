import "server-only"

import { API_ERROR_CODE, ApiError, NETWORK_ERROR_CODE, toFieldErrors } from "./errors"
import type { ApiEnvelope } from "./types"

const DEFAULT_TIMEOUT_MS = 10_000
// Reads are limited to 3 requests/second; parallel prerender workers routinely exceed that.
const DEFAULT_READ_RETRIES = 4
const RETRY_BASE_DELAY_MS = 1_000
const MAX_RETRY_DELAY_MS = 5_000

type ApiRequestOptions = {
  method?: "GET" | "POST"
  body?: unknown
  token?: string
  timeoutMs?: number
  /** Retries after a 429 response. Defaults to 4 for GET reads and 0 for mutations. */
  retries?: number
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function getRetryDelay(response: Response, attempt: number): number {
  const retryAfterSeconds = Number(response.headers.get("retry-after"))
  const delay =
    Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
      ? retryAfterSeconds * 1000
      : RETRY_BASE_DELAY_MS * (attempt + 1) + Math.random() * 250
  return Math.min(delay, MAX_RETRY_DELAY_MS)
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
  const {
    method = "GET",
    body,
    token,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = method === "GET" ? DEFAULT_READ_RETRIES : 0,
  } = options

  const headers: Record<string, string> = { Accept: "application/json" }
  if (body !== undefined) headers["Content-Type"] = "application/json"
  if (token) headers.Authorization = token

  const url = `${getBaseUrl()}${path}`
  let response: Response
  for (let attempt = 0; ; attempt++) {
    try {
      response = await fetch(url, {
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

    if (response.status !== 429 || attempt >= retries) break
    await sleep(getRetryDelay(response, attempt))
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
