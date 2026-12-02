import { expect, expectNoAxeViolations, expectNoHorizontalOverflow, test } from "./support"

test.describe.configure({ mode: "serial" })

test("home shows the hero and four signature cakes", async ({ page, consoleErrors }) => {
  await page.goto("/")

  await expect(
    page.getByRole("heading", { level: 1, name: /handcrafted delights for every occasion/i }),
  ).toBeVisible()
  const signature = page.getByRole("region", { name: "Our signature cakes" })
  await expect(signature.getByRole("listitem")).toHaveCount(4, { timeout: 15_000 })
  await expect(signature.getByRole("listitem").first().getByRole("link")).toHaveAttribute(
    "href",
    /^\/shop\/.+/,
  )

  await expectNoHorizontalOverflow(page)
  await expectNoAxeViolations(page)
  expect(consoleErrors).toEqual([])
})

test("shop lists the cakes and opens a product page", async ({ page, consoleErrors }) => {
  await page.goto("/shop")

  await expect(
    page.getByRole("heading", { level: 1, name: "Handcrafted Signature Cakes" }),
  ).toBeVisible()
  const products = page.getByRole("main").getByRole("list").first().getByRole("listitem")
  await expect(products.first()).toBeVisible({ timeout: 15_000 })
  expect(await products.count()).toBeGreaterThanOrEqual(4)
  await expectNoHorizontalOverflow(page)
  await expectNoAxeViolations(page)

  const firstProduct = products.first().getByRole("link")
  const title = (await firstProduct.textContent())?.trim() ?? ""
  await firstProduct.click()

  await expect(page).toHaveURL(/\/shop\/[^/]+$/)
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible({
    timeout: 15_000,
  })
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible()
  await expect(page.getByRole("button", { name: /add to cart|sold out/i })).toBeVisible()
  expect(consoleErrors).toEqual([])
})

test("main navigation reaches the shop", async ({ page, consoleErrors, isMobile }) => {
  await page.goto("/")

  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click()
    const menu = page.getByRole("dialog", { name: "Menu" })
    await menu.getByRole("link", { name: "Shop" }).click()
    await expect(menu).toBeHidden()
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Shop" }).click()
  }

  await expect(page).toHaveURL(/\/shop$/)
  await expect(
    page.getByRole("heading", { level: 1, name: "Handcrafted Signature Cakes" }),
  ).toBeVisible()
  if (!isMobile) {
    await expect(
      page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Shop" }),
    ).toHaveAttribute("aria-current", "page")
  }
  expect(consoleErrors).toEqual([])
})

test("unknown pages and products show the not-found page", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist")
  expect(response?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible()
  await expectNoAxeViolations(page)

  await page.goto("/shop/this-cake-does-not-exist")
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible({
    timeout: 15_000,
  })
  await page.getByRole("link", { name: "Browse our cakes" }).click()
  await expect(page).toHaveURL(/\/shop$/)
})

test("login and register pages are accessible", async ({ page, consoleErrors }) => {
  await page.goto("/login")
  await expect(page.getByRole("heading", { level: 1, name: "Returning customers" })).toBeVisible()
  await expect(page.getByLabel("Email")).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await expectNoAxeViolations(page)

  await page.getByRole("link", { name: "Register" }).click()
  await expect(page).toHaveURL(/\/register$/)
  await expect(page.getByRole("heading", { level: 1, name: "New customers" })).toBeVisible()
  await expect(page.getByLabel("First name")).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await expectNoAxeViolations(page)
  expect(consoleErrors).toEqual([])
})
