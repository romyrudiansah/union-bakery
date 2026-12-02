"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTransition } from "react"
import { useForm } from "react-hook-form"

import { registerAction } from "@/actions/auth"
import { authSubmitClassName } from "@/components/auth/auth-card"
import { FormField } from "@/components/auth/form-field"
import { PasswordField } from "@/components/auth/password-field"
import { useAuthOutcome } from "@/components/auth/use-auth-outcome"
import { Button } from "@/components/ui/button"
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  registerSchema,
  type RegisterFormValues,
} from "@/lib/validation"

const API_FIELD_TO_FORM: Record<string, keyof RegisterFormValues> = {
  email: "email",
  password: "password",
  first_name: "firstName",
  last_name: "lastName",
  firstName: "firstName",
  lastName: "lastName",
}

export function RegisterForm() {
  const [isPending, startTransition] = useTransition()
  const handleOutcome = useAuthOutcome()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  })

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await registerAction(values)
      if (!result.ok) {
        for (const [apiField, message] of Object.entries(result.fieldErrors ?? {})) {
          const field = API_FIELD_TO_FORM[apiField]
          if (field) setError(field, { message })
        }
        setError("root", { message: result.error })
        return
      }
      handleOutcome(result.data, "Your account has been created.")
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {errors.root?.message ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {errors.root.message}
        </p>
      ) : null}
      <FormField
        id="register-email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="Enter email"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordField
        id="register-password"
        label="Create password"
        autoComplete="new-password"
        placeholder="Enter password"
        hint={`Password must contain ${PASSWORD_MIN}–${PASSWORD_MAX} characters.`}
        error={errors.password?.message}
        {...register("password")}
      />
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
        <FormField
          id="register-first-name"
          label="First name"
          autoComplete="given-name"
          placeholder="Enter first name"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <FormField
          id="register-last-name"
          label="Last name"
          autoComplete="family-name"
          placeholder="Enter last name"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
      </div>
      <Button type="submit" disabled={isPending} className={authSubmitClassName}>
        {isPending ? "Creating account…" : "Register"}
      </Button>
    </form>
  )
}
