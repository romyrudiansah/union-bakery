import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import type { CartLineView } from "@/lib/cart"

import { CartLineItem } from "./cart-line-item"

const removeCartLineAction = vi.hoisted(() => vi.fn())
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock("@/actions/cart", () => ({ removeCartLineAction }))
vi.mock("sonner", () => ({ toast }))

const line: CartLineView = {
  id: "line-1",
  variantId: "v20",
  productTitle: "Red Velvet Cake",
  sizeLabel: "20 cm",
  quantity: 2,
  unitPrice: 800_000,
  lineTotal: 1_600_000,
  currencyCode: "IDR",
  available: false,
  image: null,
  cakeWording: null,
  greetingCard: "Love you",
}

function renderLine(onEdit = vi.fn()) {
  return render(
    <ul>
      <CartLineItem line={line} onEdit={onEdit} />
    </ul>,
  )
}

describe("CartLineItem", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("shows the summary, quantity and availability", async () => {
    const { container } = renderLine()

    expect(screen.getByText("20 cm with greeting card")).toBeInTheDocument()
    expect(screen.getByText("No longer available")).toBeInTheDocument()
    expect(screen.getByText("1.600")).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it("asks the drawer to edit this line", async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    renderLine(onEdit)

    await user.click(screen.getByRole("button", { name: "Edit Red Velvet Cake" }))

    expect(onEdit).toHaveBeenCalledWith("line-1")
  })

  it("removes the line and confirms it", async () => {
    const user = userEvent.setup()
    removeCartLineAction.mockResolvedValue({ ok: true, data: {} })
    renderLine()

    await user.click(screen.getByRole("button", { name: "Remove Red Velvet Cake" }))

    expect(removeCartLineAction).toHaveBeenCalledWith({ lineId: "line-1" })
    expect(toast.success).toHaveBeenCalledWith("Red Velvet Cake removed from your cart.")
  })

  it("shows the action error when removing fails", async () => {
    const user = userEvent.setup()
    removeCartLineAction.mockResolvedValue({ ok: false, error: "Please wait a moment." })
    renderLine()

    await user.click(screen.getByRole("button", { name: "Remove Red Velvet Cake" }))

    expect(toast.error).toHaveBeenCalledWith("Please wait a moment.")
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Remove Red Velvet Cake" })).toBeEnabled(),
    )
  })
})
