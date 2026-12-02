"use client"

import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useState, type ComponentProps } from "react"

import { FormField } from "@/components/auth/form-field"

type PasswordFieldProps = Omit<ComponentProps<typeof FormField>, "type" | "endAdornment">

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOffIcon : EyeIcon

  return (
    <FormField
      {...props}
      type={visible ? "text" : "password"}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label="Show password"
          aria-pressed={visible}
          aria-controls={props.id}
          className="inline-flex size-10 items-center justify-center text-raisin/80 transition-colors hover:text-army focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-army"
        >
          <Icon className="size-4" aria-hidden="true" />
        </button>
      }
    />
  )
}
