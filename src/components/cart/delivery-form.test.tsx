import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import { DeliveryForm } from "./delivery-form"

const checkoutAction = vi.hoisted(() => vi.fn())

vi.mock("@/actions/checkout", () => ({ checkoutAction }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock("sonner", () => ({ toast: { info: vi.fn(), error: vi.fn(), success: vi.fn() } }))

describe("DeliveryForm", () => {
  it("shows linked errors and skips checkout when the details are missing", async () => {
    const user = userEvent.setup()
    render(<DeliveryForm onRequiresAuth={vi.fn()} onSuccess={vi.fn()} />)

    await user.click(screen.getByRole("button", { name: "Proceed to checkout" }))

    expect(screen.getByRole("button", { name: /delivery date/i })).toHaveAccessibleDescription(
      "Please choose a delivery date",
    )
    expect(screen.getByRole("combobox", { name: /delivery time/i })).toHaveAccessibleDescription(
      "Please choose a delivery time",
    )
    expect(screen.getByLabelText(/phone number/i)).toHaveAttribute("aria-invalid", "true")
    expect(checkoutAction).not.toHaveBeenCalled()
  })

  it("has no axe violations", async () => {
    const { container } = render(<DeliveryForm onRequiresAuth={vi.fn()} onSuccess={vi.fn()} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
