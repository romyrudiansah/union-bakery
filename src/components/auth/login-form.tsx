"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTransition } from "react"
import { useForm } from "react-hook-form"

import { loginAction } from "@/actions/auth"
import { FormField } from "@/components/auth/form-field"
import { useAuthOutcome } from "@/components/auth/use-auth-outcome"
import { Button } from "@/components/ui/button"
import { loginSchema, type LoginFormValues } from "@/lib/validation"

export function LoginForm() {
  const [isPending, startTransition] = useTransition()
  const handleOutcome = useAuthOutcome()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await loginAction(values)
      if (!result.ok) {
        setError("root", { message: result.error })
        return
      }
      handleOutcome(result.data, "Welcome back!")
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
      <FormField
        id="login-email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <FormField
        id="login-password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button
        type="submit"
        disabled={isPending}
        className="mt-2 h-11 w-full text-xs font-bold tracking-wide uppercase"
      >
        {isPending ? "Logging in…" : "Login"}
      </Button>
    </form>
  )
}
