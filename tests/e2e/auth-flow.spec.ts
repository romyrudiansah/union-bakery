import { randomUUID } from "node:crypto"

import type { Page } from "@playwright/test"

import { expect, expectNoAxeViolations, MUTATION_PAUSE_MS, SOLD_OUT_PRODUCT, test } from "./support"

const API_TIMEOUT = { timeout: 30_000 }

// A throwaway customer is registered per run, so no real credentials are needed or stored.
const runId = `${Date.now()}${Math.floor(Math.random() * 1_000)}`
const customer = {
  email: `union-e2e-${runId}@example.com`,
  password: randomUUID().slice(0, 20),
  firstName: "Union",
  lastName: `Tester${runId.slice(-4)}`,
}

// Register, login and cart endpoints allow only a few calls per 5–10 s; run once, in order.
test.describe.configure({ mode: "serial" })
test.skip(
  ({ isMobile }) => isMobile,
  "Account flows run on the desktop project only to respect the API rate limits",
)

async function startGuestCheckout(page: Page) {
  await page.goto(`/shop/${SOLD_OUT_PRODUCT.handle}`)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible(API_TIMEOUT)
  await page.getByRole("button", { name: "Add to cart" }).click()

  const cart = page.getByRole("dialog", { name: "Cart" })
  await expect(cart).toBeVisible(API_TIMEOUT)
  await cart.getByRole("button", { name: "Choose delivery time" }).click()

  const delivery = page.getByRole("dialog", { name: "Delivery details" })
  await delivery.getByRole("button", { name: /delivery date/i }).click()
  await page.getByRole("grid").getByRole("button", { disabled: false }).first().click()
  await delivery.getByRole("combobox", { name: /delivery time/i }).click()
  await page.getByRole("option", { name: "3PM - 5PM" }).click()
  await delivery.getByLabel("Phone number").fill("081234567890")
  await page.getByRole("button", { name: "Proceed to checkout" }).click()

  await expect(page).toHaveURL(/\/login\?next=checkout$/, API_TIMEOUT)
}

test("a new customer registers mid-checkout and the order completes", async ({
  page,
  consoleErrors,
}) => {
  test.setTimeout(150_000)
  await startGuestCheckout(page)

  await page.getByRole("link", { name: "Register" }).click()
  await expect(page).toHaveURL(/\/register$/)
  await expect(page.getByRole("heading", { name: "New customers" })).toBeVisible()
  await expect(
    page.getByRole("status").filter({ hasText: "Your delivery details are saved" }),
  ).toBeVisible()

  await page.locator("#register-email").fill(customer.email)
  await page.locator("#register-password").fill(customer.password)
  await page.locator("#register-first-name").fill(customer.firstName)
  await page.locator("#register-last-name").fill(customer.lastName)
  await page.waitForTimeout(MUTATION_PAUSE_MS)
  await page.getByRole("button", { name: "Register" }).click()

  await expect(page.getByText("Thank you! Your order has been placed.")).toBeVisible(API_TIMEOUT)
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole("button", { name: "Cart, empty" })).toBeVisible(API_TIMEOUT)
  expect(consoleErrors).toEqual([])
})

test("the account page shows the customer and supports logout and login", async ({
  page,
  consoleErrors,
}) => {
  test.setTimeout(150_000)
  await page.goto("/login")
  await page.getByLabel("Email").fill(customer.email)
  await page.getByLabel("Password", { exact: true }).fill(customer.password)
  await page.getByRole("button", { name: "Login" }).click()

  await expect(page).toHaveURL(/\/account$/, API_TIMEOUT)
  await expect(page.getByText(customer.email)).toBeVisible(API_TIMEOUT)
  await expect(page.getByText(`${customer.firstName} ${customer.lastName}`)).toBeVisible()
  await expectNoAxeViolations(page, "main")

  await page.getByRole("button", { name: "Logout" }).click()
  await expect(page.getByText("You have been logged out.")).toBeVisible(API_TIMEOUT)
  await expect(page).toHaveURL(/\/$/)

  await page.goto("/account")
  await expect(page).toHaveURL(/\/login$/, API_TIMEOUT)

  await page.waitForTimeout(MUTATION_PAUSE_MS)
  await page.getByLabel("Email").fill(customer.email)
  await page.getByLabel("Password", { exact: true }).fill("definitely-wrong")
  await page.getByRole("button", { name: "Login" }).click()
  await expect(page.getByRole("alert")).toBeVisible(API_TIMEOUT)
  await expect(page).toHaveURL(/\/login$/)
  expect(consoleErrors).toEqual([])
})
