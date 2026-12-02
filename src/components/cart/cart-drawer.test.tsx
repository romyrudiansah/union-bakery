import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import type { CartView } from "@/lib/cart"

import { CartDrawer } from "./cart-drawer"
import { CartDrawerProvider, useCartDrawer } from "./cart-drawer-provider"

vi.mock("@/actions/cart", () => ({ removeCartLineAction: vi.fn(), updateCartLineAction: vi.fn() }))
vi.mock("@/actions/checkout", () => ({ checkoutAction: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock("sonner", () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn() } }))

const cart: CartView = {
  id: "cart-1",
  totalQuantity: 2,
  subtotal: 1_600_000,
  currencyCode: "IDR",
  lines: [
    {
      id: "line-1",
      variantId: "v20",
      productTitle: "Red Velvet Cake",
      sizeLabel: "20 cm",
      quantity: 2,
      unitPrice: 800_000,
      lineTotal: 1_600_000,
      currencyCode: "IDR",
      available: true,
      image: null,
      cakeWording: "Happy Birthday",
      greetingCard: null,
    },
  ],
}

function OpenCartButton() {
  const { openCart } = useCartDrawer()
  return (
    <button type="button" onClick={() => openCart()}>
      Open cart
    </button>
  )
}

function renderDrawer(cartView: CartView | null) {
  return render(
    <CartDrawerProvider>
      <OpenCartButton />
      <CartDrawer cart={cartView} />
    </CartDrawerProvider>,
  )
}

describe("CartDrawer", () => {
  it("shows the empty state and returns focus to the opener on Escape", async () => {
    const user = userEvent.setup()
    renderDrawer(null)
    const opener = screen.getByRole("button", { name: "Open cart" })

    await user.click(opener)

    const dialog = screen.getByRole("dialog", { name: "Cart" })
    expect(dialog).toHaveTextContent("Your cart is empty")
    expect(await axe(dialog)).toHaveNoViolations()

    await user.keyboard("{Escape}")

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it("lists lines with their summary and moves between views", async () => {
    const user = userEvent.setup()
    renderDrawer(cart)

    await user.click(screen.getByRole("button", { name: "Open cart" }))

    expect(screen.getByText("20 cm with cake wording")).toBeInTheDocument()
    expect(screen.getAllByText("1.600")).toHaveLength(2)
    expect(screen.getByText("2")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Edit Red Velvet Cake" }))
    expect(screen.getByRole("dialog", { name: "Red Velvet Cake" })).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: /add cake wording/i })).toHaveValue("Happy Birthday")

    await user.click(screen.getByRole("button", { name: "Back" }))
    await user.click(screen.getByRole("button", { name: "Choose delivery time" }))
    expect(screen.getByRole("dialog", { name: "Delivery details" })).toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("Loading delivery options…")
    expect(
      await screen.findByRole("button", { name: "Proceed to checkout" }, { timeout: 10_000 }),
    ).toBeEnabled()
  })
})
