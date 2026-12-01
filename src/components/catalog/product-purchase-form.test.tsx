import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import type { ProductDetailView } from "@/lib/catalog"

import { ProductPurchaseForm } from "./product-purchase-form"

vi.mock("sonner", () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn() } }))

const noopAddToCart = vi.fn().mockResolvedValue({ ok: true, data: undefined })

const product: ProductDetailView = {
  id: "p1",
  handle: "birthday-cake",
  title: "Classic Birthday Cake",
  description: "Vanilla sponge",
  images: [],
  optionName: "Size",
  variants: [
    { id: "v18", label: "18", unit: "cm", available: true, price: 600000, currencyCode: "IDR" },
    { id: "v20", label: "20", unit: "cm", available: false, price: 700000, currencyCode: "IDR" },
  ],
}

describe("ProductPurchaseForm", () => {
  it("enables Add to Cart for an available size", () => {
    render(<ProductPurchaseForm product={product} onAddToCart={noopAddToCart} />)
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled()
  })

  it("disables Add to Cart when the selected size is out of stock", async () => {
    const user = userEvent.setup()
    render(<ProductPurchaseForm product={product} onAddToCart={noopAddToCart} />)

    await user.click(screen.getByRole("radio", { name: /20/ }))

    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled()
    expect(screen.getByText("This size is currently out of stock.")).toBeInTheDocument()
  })

  it("disables Add to Cart when every variant is sold out", () => {
    render(
      <ProductPurchaseForm
        product={{
          ...product,
          variants: product.variants.map((v) => ({ ...v, available: false })),
        }}
        onAddToCart={noopAddToCart}
      />,
    )
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled()
  })

  it("updates the price when another size is selected", async () => {
    const user = userEvent.setup()
    render(<ProductPurchaseForm product={product} onAddToCart={noopAddToCart} />)

    expect(screen.getByText("600")).toBeInTheDocument()
    await user.click(screen.getByRole("radio", { name: /20/ }))
    expect(screen.getByText("700")).toBeInTheDocument()
  })

  it("submits the selected variant, quantity and messages", async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn().mockResolvedValue({ ok: true, data: undefined })
    render(<ProductPurchaseForm product={product} onAddToCart={onAddToCart} />)

    await user.click(screen.getByRole("button", { name: "Increase quantity" }))
    await user.click(screen.getByRole("checkbox", { name: /add cake wording/i }))
    await user.type(screen.getByRole("textbox", { name: /add cake wording/i }), "Happy Birthday")
    await user.click(screen.getByRole("button", { name: "Add to cart" }))

    expect(onAddToCart).toHaveBeenCalledWith({
      variantId: "v18",
      quantity: 2,
      cakeWording: "Happy Birthday",
    })
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <ProductPurchaseForm product={product} onAddToCart={noopAddToCart} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
