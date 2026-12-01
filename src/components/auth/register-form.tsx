"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTransition } from "react"
import { useForm } from "react-hook-form"

import { registerAction } from "@/actions/auth"
import { FormField } from "@/components/auth/form-field"
import { useAuthOutcome } from "@/components/auth/use-auth-outcome"
import { Button } from "@/components/ui/button"
import { registerSchema, type RegisterFormValues } from "@/lib/validation"

const API_FIELD_TO_FORM: Record<string, keyof RegisterFormValues> = {
  email: "email",
  password: "password",
  first_name: "firstName",
  last_name: "lastName",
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
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {errors.root?.message ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {errors.root.message}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="register-first-name"
          label="First name"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <FormField
          id="register-last-name"
          label="Last name"
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
      </div>
      <FormField
        id="register-email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <FormField
        id="register-password"
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button
        type="submit"
        disabled={isPending}
        className="mt-2 h-11 w-full text-xs font-bold tracking-wide uppercase"
      >
        {isPending ? "Creating account…" : "Register"}
      </Button>
    </form>
  )
}
