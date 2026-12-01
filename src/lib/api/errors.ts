import type { ApiFieldError } from "./types"

export const API_ERROR_CODE = {
  SERVER: 0,
  RATE_LIMITED: 2,
  INVALID_INPUT: 3,
  EMAIL_TAKEN: 4,
  INVALID_CREDENTIALS: 5,
  NOT_AUTHENTICATED: 6,
} as const

/** Used when the request never produced an API envelope (network failure, timeout, bad JSON). */
export const NETWORK_ERROR_CODE = -1

export type FieldErrors = Record<string, string>

type ApiErrorInit = {
  status: number
  code: number
  message: string
  fieldErrors?: FieldErrors
}

export class ApiError extends Error {
  readonly status: number
  readonly code: number
  readonly fieldErrors: FieldErrors

  constructor({ status, code, message, fieldErrors = {} }: ApiErrorInit) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }

  get isRateLimited(): boolean {
    return this.code === API_ERROR_CODE.RATE_LIMITED || this.status === 429
  }

  get isUnauthenticated(): boolean {
    return this.code === API_ERROR_CODE.NOT_AUTHENTICATED || this.status === 401
  }
}

export function toFieldErrors(errors: ApiFieldError[] | null | undefined): FieldErrors {
  if (!errors) return {}
  return errors.reduce<FieldErrors>((acc, { error, message }) => {
    if (error && !(error in acc)) acc[error] = message
    return acc
  }, {})
}

const FRIENDLY_MESSAGES: Record<number, string> = {
  [API_ERROR_CODE.SERVER]: "Something went wrong on our side. Please try again.",
  [API_ERROR_CODE.RATE_LIMITED]: "You're going a little fast. Please wait a moment and try again.",
  [API_ERROR_CODE.INVALID_INPUT]:
    "Some of the information looks invalid. Please check and try again.",
  [API_ERROR_CODE.EMAIL_TAKEN]: "This email is already registered. Try logging in instead.",
  [API_ERROR_CODE.INVALID_CREDENTIALS]: "Incorrect email or password.",
  [API_ERROR_CODE.NOT_AUTHENTICATED]: "Your session has expired. Please log in again.",
  [NETWORK_ERROR_CODE]: "We couldn't reach the store. Check your connection and try again.",
}

const FALLBACK_MESSAGE = "Something went wrong. Please try again."

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return FRIENDLY_MESSAGES[error.code] ?? FALLBACK_MESSAGE
  return FALLBACK_MESSAGE
}
