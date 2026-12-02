import type { Page } from "@playwright/test"

import { expect, expectNoAxeViolations, MUTATION_PAUSE_MS, SOLD_OUT_PRODUCT, test } from "./support"

const CAKE_WORDING = "Happy Birthday E2E"
const PHONE = "081234567890"
const API_TIMEOUT = { timeout: 20_000 }

// Each run creates and mutates a real cart upstream; running it once keeps us under the rate limits.
test.describe.configure({ mode: "serial" })
test.skip(
  ({ isMobile }) => isMobile,
  "Cart mutations run on the desktop project only to respect the API rate limits",
)

function cartDrawer(page: Page) {
  return page.getByRole("dialog", { name: "Cart" })
}

async function addCakeWithWording(page: Page): Promise<string> {
  await page.goto(`/shop/${SOLD_OUT_PRODUCT.handle}`)
  const heading = page.getByRole("heading", { level: 1 })
  await expect(heading).toBeVisible(API_TIMEOUT)
  const title = (await heading.textContent())?.trim() ?? ""

  await page.getByRole("checkbox", { name: /add cake wording/i }).check()
  await page.getByRole("textbox", { name: /add cake wording/i }).fill(CAKE_WORDING)
  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(cartDrawer(page)).toBeVisible(API_TIMEOUT)

  return title
}

async function fillDeliveryDetails(page: Page) {
  const drawer = page.getByRole("dialog", { name: "Delivery details" })
  await drawer.getByRole("button", { name: /delivery date/i }).click()
  await page.getByRole("grid").getByRole("button", { disabled: false }).first().click()
  await drawer.getByRole("combobox", { name: /delivery time/i }).click()
  await page.getByRole("option", { name: "11AM - 2PM" }).click()
  await drawer.getByLabel("Phone number").fill(PHONE)
}

/** Empties the visitor's cart so runs do not leave lines behind upstream. */
async function emptyCart(page: Page) {
  const drawer = cartDrawer(page)
  const removeButtons = drawer.getByRole("button", { name: /^Remove / })
  let remaining = await removeButtons.count()
  while (remaining > 0) {
    await removeButtons.first().click()
    remaining -= 1
    await expect(removeButtons).toHaveCount(remaining, API_TIMEOUT)
    await page.waitForTimeout(MUTATION_PAUSE_MS)
  }
  await expect(drawer.getByText("Your cart is empty")).toBeVisible()
}

test("guest adds, edits and removes a cake with wording", async ({ page, consoleErrors }) => {
  test.setTimeout(120_000)
  const title = await addCakeWithWording(page)

  const drawer = cartDrawer(page)
  const line = drawer.getByRole("listitem").filter({ hasText: title })
  await expect(line).toContainText("18 cm with cake wording", { ignoreCase: true })
  await expectNoAxeViolations(page, '[role="dialog"]')

  await page.keyboard.press("Escape")
  await expect(drawer).toBeHidden()
  await page.getByRole("button", { name: "Cart, 1 item" }).click()

  await page.waitForTimeout(MUTATION_PAUSE_MS)
  await line.getByRole("button", { name: `Edit ${title}` }).click()
  const editor = page.getByRole("dialog", { name: title })
  await expect(editor.getByRole("textbox", { name: /add cake wording/i })).toHaveValue(CAKE_WORDING)
  await editor.getByRole("button", { name: "Increase quantity" }).click()
  await editor.getByRole("button", { name: "Update" }).click()

  await expect(line).toContainText("2x", API_TIMEOUT)
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Cart, 2 items" }).click()

  await page.waitForTimeout(MUTATION_PAUSE_MS)
  await emptyCart(page)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("button", { name: "Cart, empty" })).toBeVisible()
  expect(consoleErrors).toEqual([])
})

test("guest checkout asks to log in and keeps the delivery details", async ({ page }) => {
  test.setTimeout(120_000)
  await page.waitForTimeout(MUTATION_PAUSE_MS)
  await addCakeWithWording(page)

  await cartDrawer(page).getByRole("button", { name: "Choose delivery time" }).click()
  await fillDeliveryDetails(page)
  await expectNoAxeViolations(page, '[role="dialog"]')
  await page.getByRole("button", { name: "Proceed to checkout" }).click()

  await expect(page).toHaveURL(/\/login\?next=checkout$/, API_TIMEOUT)
  await expect(
    page.getByRole("status").filter({ hasText: "Your delivery details are saved" }),
  ).toBeVisible()
  await expect(page.getByRole("button", { name: "Login" })).toBeEnabled()

  await page.waitForTimeout(MUTATION_PAUSE_MS)
  await page.goto("/shop")
  await page.getByRole("button", { name: "Cart, 1 item" }).click()
  await emptyCart(page)
})

test("signed-in checkout resumes right after login", async ({ page }) => {
  const email = process.env.E2E_EMAIL
  const password = process.env.E2E_PASSWORD
  test.skip(!email || !password, "Set E2E_EMAIL and E2E_PASSWORD to run the authenticated flow")
  test.setTimeout(120_000)

  await page.waitForTimeout(MUTATION_PAUSE_MS)
  await addCakeWithWording(page)
  await cartDrawer(page).getByRole("button", { name: "Choose delivery time" }).click()
  await fillDeliveryDetails(page)
  await page.getByRole("button", { name: "Proceed to checkout" }).click()
  await expect(page).toHaveURL(/\/login\?next=checkout$/, API_TIMEOUT)

  await page.getByLabel("Email").fill(email ?? "")
  await page.getByLabel("Password", { exact: true }).fill(password ?? "")
  await page.getByRole("button", { name: "Login" }).click()

  await expect(page.getByText("Thank you! Your order has been placed.")).toBeVisible({
    timeout: 30_000,
  })
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole("button", { name: "Cart, empty" })).toBeVisible()
})
