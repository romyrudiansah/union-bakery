import "server-only"

import { apiFetch } from "./client"
import type { AuthToken, Customer } from "./types"

export type LoginInput = {
  email: string
  password: string
}

export type RegisterInput = LoginInput & {
  firstName: string
  lastName: string
}

export function login(input: LoginInput): Promise<AuthToken> {
  return apiFetch<AuthToken>("/login", { method: "POST", body: input })
}

export function register(input: RegisterInput): Promise<AuthToken> {
  // The published docs show snake_case, but the live API only accepts camelCase names.
  return apiFetch<AuthToken>("/register", {
    method: "POST",
    body: {
      email: input.email,
      password: input.password,
      firstName: input.firstName,
      lastName: input.lastName,
    },
  })
}

export function getCustomer(token: string): Promise<Customer> {
  return apiFetch<Customer>("/customer", { token })
}
