import { expect, expectNoAxeViolations, SOLD_OUT_PRODUCT, test } from "./support"

test("a sold-out size disables Add to Cart", async ({ page, consoleErrors }) => {
  await page.goto(`/shop/${SOLD_OUT_PRODUCT.handle}`)

  const sizes = page.getByRole("group", { name: "Cake size" })
  const inStock = sizes.getByRole("radio", { name: SOLD_OUT_PRODUCT.inStockSize })
  const soldOut = sizes.getByRole("radio", { name: SOLD_OUT_PRODUCT.soldOutSize })
  await expect(inStock).toBeChecked({ timeout: 15_000 })
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeEnabled()
  await expectNoAxeViolations(page)

  // The size radios are visually hidden behind their labels; arrow keys move the selection.
  await inStock.focus()
  await page.keyboard.press("ArrowRight")
  await expect(soldOut).toBeChecked()

  await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled()
  await expect(page.getByRole("status").filter({ hasText: "out of stock" })).toHaveText(
    "This size is currently out of stock.",
  )

  await page.keyboard.press("ArrowLeft")
  await expect(inStock).toBeChecked()
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeEnabled()
  expect(consoleErrors).toEqual([])
})
