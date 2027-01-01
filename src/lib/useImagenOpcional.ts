import { useEffect, useState } from 'react'

/** Una imagen que quizá todavía no existe (portadas genéricas por generar): prueba las direcciones en orden y devuelve la primera que cargó de verdad; si ninguna, undefined y nada se rompe. */
export function useImagenOpcional(url: string | string[] | undefined): string | undefined {
  const [ok, setOk] = useState<string | undefined>()
  const clave = Array.isArray(url) ? url.join('|') : url
  useEffect(() => {
    setOk(undefined)
    const candidatas = (clave ?? '').split('|').filter(Boolean)
    if (!candidatas.length || typeof Image === 'undefined') return
    let vivo = true
    const probar = (i: number) => {
      if (!vivo || i >= candidatas.length) return
      const img = new Image()
      img.onload = () => { if (!vivo) return; if (img.naturalWidth > 200) setOk(candidatas[i]); else probar(i + 1) }
      img.onerror = () => probar(i + 1)
      img.src = candidatas[i]
    }
    probar(0)
    return () => { vivo = false }
  }, [clave])
  return ok
}
