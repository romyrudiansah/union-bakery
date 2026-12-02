import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { CartButton } from "./cart-button"
import { CartDrawerProvider, useCartDrawer } from "./cart-drawer-provider"

function DrawerState() {
  const { isOpen, view } = useCartDrawer()
  return <p>{isOpen ? `open: ${view.name}` : "closed"}</p>
}

function renderButton(count: number) {
  return render(
    <CartDrawerProvider>
      <CartButton count={count} />
      <DrawerState />
    </CartDrawerProvider>,
  )
}

describe("CartButton", () => {
  it("announces an empty cart", () => {
    renderButton(0)

    const button = screen.getByRole("button", { name: "Cart, empty" })
    expect(button).toHaveTextContent(/^Cart$/)
    expect(button).toHaveAttribute("aria-haspopup", "dialog")
  })

  it("shows the item count with correct pluralisation", () => {
    const { rerender } = renderButton(1)
    expect(screen.getByRole("button", { name: "Cart, 1 item" })).toHaveTextContent("Cart (1)")

    rerender(
      <CartDrawerProvider>
        <CartButton count={3} />
      </CartDrawerProvider>,
    )
    expect(screen.getByRole("button", { name: "Cart, 3 items" })).toHaveTextContent("Cart (3)")
  })

  it("opens the drawer on the cart view", async () => {
    const user = userEvent.setup()
    renderButton(2)

    expect(screen.getByText("closed")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Cart, 2 items" }))
    expect(screen.getByText("open: cart")).toBeInTheDocument()
  })
})
