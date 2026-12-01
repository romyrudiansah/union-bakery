import { ApiError, getErrorMessage, type FieldErrors } from "./api/errors"

export type ActionSuccess<T> = { ok: true; data: T }
export type ActionFailure = { ok: false; error: string; fieldErrors?: FieldErrors }
export type ActionResult<T = undefined> = ActionSuccess<T> | ActionFailure

export function actionSuccess<T>(data: T): ActionSuccess<T> {
  return { ok: true, data }
}

export function actionFailure(error: string, fieldErrors?: FieldErrors): ActionFailure {
  return { ok: false, error, fieldErrors }
}

/** Converts any thrown value into a user-safe failure result. */
export function toActionFailure(error: unknown): ActionFailure {
  if (error instanceof ApiError) {
    const hasFieldErrors = Object.keys(error.fieldErrors).length > 0
    return actionFailure(getErrorMessage(error), hasFieldErrors ? error.fieldErrors : undefined)
  }
  return actionFailure(getErrorMessage(error))
}
