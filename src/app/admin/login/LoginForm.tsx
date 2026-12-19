'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { getBrowserSupabase } from '@/lib/supabase/browser'
import { DEMO_ACCOUNTS, IS_DEMO } from '@/lib/demo'

const MESSAGES: Record<string, string> = {
  'sin-acceso': 'Tu usuario no tiene acceso al panel. Pide al administrador que te agregue al equipo.',
}

const noopSubscribe = () => () => {}

export function LoginForm() {
  const configured = isSupabaseConfigured()
  const [submitError, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  // ?error=sin-acceso: entró con una cuenta que no es del equipo; se cierra esa sesión
  const code = useSyncExternalStore(noopSubscribe, () => new URLSearchParams(window.location.search).get('error'), () => null)
  useEffect(() => {
    if (code && configured) void getBrowserSupabase().auth.signOut()
  }, [code, configured])
  const error = submitError ?? (code ? MESSAGES[code] ?? null : null)

  if (!configured) {
    return (
      <p role="alert" className="text-error text-sm">
        El panel no está configurado (faltan las variables de Supabase).
      </p>
    )
  }

  async function signIn(email: string, password: string, destination = '/admin') {
    setPending(true)
    setError(null)
    const { error } = await getBrowserSupabase().auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.status === 400 ? 'Correo o contraseña incorrectos.' : 'No se pudo entrar. Revisa tu conexión e intenta de nuevo.')
      setPending(false)
      return
    }
    // Navegación completa (no del router) para que el proxy lea la sesión nueva
    window.location.assign(destination)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    void signIn(String(form.get('email') ?? '').trim(), String(form.get('password') ?? ''))
  }

  // Demo: un clic entra sin escribir credenciales
  const demoButtons = IS_DEMO && (
    <div className="space-y-2 mb-5">
      {([['admin', 'Entrar como administrador', '/admin'], ['rider', 'Entrar como repartidor', '/repartidor']] as const).map(([role, label, to]) => (
        <Button key={role} type="button" fullWidth disabled={pending || !DEMO_ACCOUNTS[role].email}
          onClick={() => void signIn(DEMO_ACCOUNTS[role].email, DEMO_ACCOUNTS[role].password, to)}>
          {label}
        </Button>
      ))}
    </div>
  )

  return (
    <>
    {demoButtons}
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Correo" name="email" type="email" autoComplete="username" required autoFocus />
      <Input
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={!!error}
        aria-describedby={error ? 'login-error' : undefined}
      />
      {error && (
        <p id="login-error" role="alert" className="text-error text-sm">{error}</p>
      )}
      <Button type="submit" fullWidth disabled={pending}>
        {pending ? 'Entrando…' : 'Entrar'}
      </Button>
    </form>
    </>
  )
}
