import { Navigate, useLocation } from 'react-router'
import { AppForm } from '@/components/common/AppForm'
import { FormField } from '@/components/common/FormField'
import { useAuth } from '@/hooks/useAuth'
import { loginSchema } from '@/validation/userSchemas'

export default function LoginPage() {
  const { user, signIn } = useAuth()
  const location = useLocation()
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <img src="/favicon.svg" alt="" className="size-14 rounded-xl ring-1 ring-sidebar-border" />
        <div>
          <p className="text-5xl leading-tight font-semibold tracking-tight">Jinadasa Hotel</p>
          <p className="mt-4 max-w-sm text-lg opacity-80">Orders, bills and stock for the counter.</p>
        </div>
        <p className="text-sm opacity-70">Point of sale</p>
      </section>
      <section className="grid place-items-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1 mb-6 text-muted-foreground">Use the account the owner gave you.</p>
          <AppForm
            initialValues={{ username: '', password: '' }}
            schema={loginSchema}
            onSubmit={signIn}
            submitLabel="Sign in"
            wideSubmit
          >
            <FormField name="username" label="Username" autoComplete="username" autoFocus />
            <FormField name="password" label="Password" type="password" autoComplete="current-password" />
          </AppForm>
        </div>
      </section>
    </main>
  )
}
