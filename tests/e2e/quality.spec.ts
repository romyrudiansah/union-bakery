import { expect, expectNoHorizontalOverflow, SOLD_OUT_PRODUCT, test } from "./support"

const ROUTES = ["/", "/shop", `/shop/${SOLD_OUT_PRODUCT.handle}`, "/login", "/register"]
const WIDTHS = [360, 768, 1024, 1280, 1440]

// Viewport sweeps resize a single page, so they only need one project.
test.skip(({ isMobile }) => isMobile, "Viewport sweep runs on the desktop project")

for (const route of ROUTES) {
  test(`${route} has no horizontal overflow or console errors`, async ({ page, consoleErrors }) => {
    await page.goto(route)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 15_000 })

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 })
      await test.step(`${width}px`, async () => {
        await expectNoHorizontalOverflow(page)
      })
    }
    expect(consoleErrors).toEqual([])
  })
}

test("home preloads the hero image and every responsive image declares sizes", async ({ page }) => {
  await page.goto("/")
  const hero = page.getByRole("img", { name: /layered union bakery cake/i }).first()
  await expect(hero).toBeVisible()

  const preloadedImages = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="image"]')).map(
      (link) => link.getAttribute("imagesrcset") ?? link.href,
    ),
  )
  expect(preloadedImages.some((href) => href.includes("/home/hero"))).toBe(true)

  const imagesWithoutSizes = await page.evaluate(() =>
    Array.from(document.querySelectorAll("img[srcset]"))
      .filter((image) => !image.getAttribute("sizes"))
      .map((image) => image.getAttribute("alt")),
  )
  expect(imagesWithoutSizes).toEqual([])
})
