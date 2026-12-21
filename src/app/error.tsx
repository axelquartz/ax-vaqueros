'use client'

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="text-center space-y-4 max-w-sm">
        <h1 className="font-display text-[1.625rem] font-bold leading-none text-foreground">Algo salió mal</h1>
        <p className="text-muted text-sm">No pudimos cargar esta página. Intenta de nuevo; si sigue fallando, llámanos.</p>
        <button onClick={reset} className="inline-flex items-center justify-center min-h-12 px-6 rounded-xl bg-brand text-background font-semibold text-sm">
          Reintentar
        </button>
      </div>
    </main>
  )
}
