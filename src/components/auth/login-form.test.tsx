import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import { CartDrawerProvider, useCartDrawer } from "@/components/cart/cart-drawer-provider"

import { LoginForm } from "./login-form"

const loginAction = vi.hoisted(() => vi.fn())
const router = vi.hoisted(() => ({ replace: vi.fn() }))
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock("@/actions/auth", () => ({ loginAction }))
vi.mock("next/navigation", () => ({ useRouter: () => router }))
vi.mock("sonner", () => ({ toast }))

function DrawerState() {
  const { isOpen, view } = useCartDrawer()
  return <p>{isOpen ? `drawer: ${view.name}` : "drawer closed"}</p>
}

function renderForm() {
  return render(
    <CartDrawerProvider>
      <LoginForm />
      <DrawerState />
    </CartDrawerProvider>,
  )
}

async function submitCredentials() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText("Email"), "jane@example.com")
  await user.type(screen.getByLabelText("Password"), "secret")
  await user.click(screen.getByRole("button", { name: "Login" }))
}

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("validates the fields before calling the action", async () => {
    const user = userEvent.setup()
    const { container } = renderForm()

    await user.click(screen.getByRole("button", { name: "Login" }))

    expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument()
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true")
    expect(loginAction).not.toHaveBeenCalled()
    expect(await axe(container)).toHaveNoViolations()
  })

  it("shows the action error as an alert", async () => {
    loginAction.mockResolvedValue({ ok: false, error: "Incorrect email or password." })
    renderForm()

    await submitCredentials()

    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password.")
    expect(router.replace).not.toHaveBeenCalled()
  })

  it("goes to the account page after a plain login", async () => {
    loginAction.mockResolvedValue({ ok: true, data: { checkout: { status: "none" } } })
    renderForm()

    await submitCredentials()

    expect(loginAction).toHaveBeenCalledWith({ email: "jane@example.com", password: "secret" })
    expect(toast.success).toHaveBeenCalledWith("Welcome back!")
    expect(router.replace).toHaveBeenCalledWith("/account")
  })

  it("confirms the order when the pending checkout completed", async () => {
    loginAction.mockResolvedValue({
      ok: true,
      data: { checkout: { status: "completed", message: "Checkout has successfully!" } },
    })
    renderForm()

    await submitCredentials()

    expect(toast.success).toHaveBeenCalledWith("Thank you! Your order has been placed.", {
      description: "Checkout has successfully!",
    })
    expect(router.replace).toHaveBeenCalledWith("/")
  })

  it("reopens the delivery step when the resumed checkout failed", async () => {
    loginAction.mockResolvedValue({
      ok: true,
      data: { checkout: { status: "failed", error: "Out of stock" } },
    })
    renderForm()

    await submitCredentials()

    expect(toast.error).toHaveBeenCalledWith("Out of stock")
    expect(router.replace).toHaveBeenCalledWith("/")
    expect(screen.getByText("drawer: delivery")).toBeInTheDocument()
  })
})
