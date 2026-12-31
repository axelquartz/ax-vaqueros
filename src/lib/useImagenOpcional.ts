import { useEffect, useState } from 'react'

/** Una imagen que quizá todavía no existe (portadas genéricas por generar): devuelve la dirección solo cuando cargó de verdad; si falta, undefined y nada se rompe. */
export function useImagenOpcional(url: string | undefined): string | undefined {
  const [ok, setOk] = useState<string | undefined>()
  useEffect(() => {
    setOk(undefined)
    if (!url || typeof Image === 'undefined') return
    let vivo = true
    const img = new Image()
    img.onload = () => { if (vivo && img.naturalWidth > 200) setOk(url) }
    img.src = url
    return () => { vivo = false }
  }, [url])
  return ok
}
