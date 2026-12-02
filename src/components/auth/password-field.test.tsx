import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { axe } from "vitest-axe"

import { PasswordField } from "./password-field"

describe("PasswordField", () => {
  it("toggles the password visibility", async () => {
    const user = userEvent.setup()
    render(<PasswordField id="password" label="Password" />)

    const input = screen.getByLabelText("Password")
    const toggle = screen.getByRole("button", { name: "Show password" })
    expect(input).toHaveAttribute("type", "password")
    expect(toggle).toHaveAttribute("aria-pressed", "false")

    await user.click(toggle)

    expect(input).toHaveAttribute("type", "text")
    expect(toggle).toHaveAttribute("aria-pressed", "true")
  })

  it("links the hint and error to the input", () => {
    render(
      <PasswordField id="password" label="Password" hint="5–40 characters" error="Too short" />,
    )

    const input = screen.getByLabelText("Password")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription("Too short 5–40 characters")
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <PasswordField id="password" label="Password" hint="5–40 characters" />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
