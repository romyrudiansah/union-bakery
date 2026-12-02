import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import type { CartLineView } from "@/lib/cart"

import { CartLineEditor } from "./cart-line-editor"

const updateCartLineAction = vi.hoisted(() => vi.fn())
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock("@/actions/cart", () => ({ updateCartLineAction }))
vi.mock("sonner", () => ({ toast }))

const line: CartLineView = {
  id: "line-1",
  variantId: "v20",
  productTitle: "Red Velvet Cake",
  sizeLabel: "20 cm",
  quantity: 1,
  unitPrice: 800_000,
  lineTotal: 800_000,
  currencyCode: "IDR",
  available: true,
  image: null,
  cakeWording: "Happy Birthday",
  greetingCard: null,
}

describe("CartLineEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("prefills the line and updates the live price with the quantity", async () => {
    const user = userEvent.setup()
    const { container } = render(<CartLineEditor line={line} onDone={vi.fn()} />)

    expect(screen.getByRole("textbox", { name: /add cake wording/i })).toHaveValue("Happy Birthday")
    expect(screen.getByRole("checkbox", { name: /add greeting card/i })).not.toBeChecked()
    expect(screen.getByText("800")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Increase quantity" }))

    expect(screen.getByText("1.600")).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it("submits the new quantity and clears unticked messages", async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    updateCartLineAction.mockResolvedValue({ ok: true, data: {} })
    render(<CartLineEditor line={line} onDone={onDone} />)

    await user.click(screen.getByRole("button", { name: "Increase quantity" }))
    await user.click(screen.getByRole("checkbox", { name: /add cake wording/i }))
    await user.click(screen.getByRole("button", { name: "Update" }))

    expect(updateCartLineAction).toHaveBeenCalledWith({
      lineId: "line-1",
      quantity: 2,
      cakeWording: undefined,
      greetingCard: undefined,
    })
    expect(toast.success).toHaveBeenCalledWith("Cart updated.")
    expect(onDone).toHaveBeenCalled()
  })

  it("stays open and reports the error when the update fails", async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    updateCartLineAction.mockResolvedValue({ ok: false, error: "Please wait a moment." })
    render(<CartLineEditor line={line} onDone={onDone} />)

    await user.click(screen.getByRole("button", { name: "Update" }))

    expect(toast.error).toHaveBeenCalledWith("Please wait a moment.")
    expect(onDone).not.toHaveBeenCalled()
    expect(await screen.findByRole("button", { name: "Update" })).toBeEnabled()
  })
})
