# Fotos de muestra genéricas por giro

Para las tiendas de demo de prospectos **sin foto real** de sus productos. Se generan aparte (Nano Banana) con los prompts de `prompts-placeholder-por-giro.md` y se guardan aquí.

- Nombre: `<giro>-<n>.webp`, con `n` desde 1 (por ejemplo `joyeria-1.webp`, `joyeria-2.webp`). Se guardan en 4:5 (900×1125 px, WebP, menos de 150 KB); la tienda las recorta a 3:4 al mostrarlas.
- Giros que lo admiten: `joyeria`, `ropa` (lisa), `calzado` (básico), `cosmetica` (sin etiqueta), `velas`, `hogar`, `mascotas` (accesorios), `regalos`, `bolsas`. Y solo si el demo no tiene NINGUNA foto real: `artesanias`, `vidrio`.
- **No** se usan para: fabricantes con modelos propios (maquilas, uniformes), productos de marca de terceros ni alimentos empacados (AxOps ya no marca esos giros).
- Sin texto, sin marcas, sin logotipos y sin personas reconocibles dentro de la imagen.
- Al agregar archivos, sube el conteo del giro en `src/lib/placeholders.ts` (`VARIANTES_PLACEHOLDER`). Mientras no haya archivos, la tienda muestra el recuadro "Aquí va la foto real de tu producto".
- Cada foto de muestra se ve siempre con la etiqueta "Foto de muestra".

## Estado (2026-12-30)

33 fotos: joyería 4, ropa 7, calzado 3, cosmética 3, velas 3, hogar 4, mascotas 3, regalos 2, bolsas 2, artesanías 1 y vidrio 1. Revisadas una por una: sin texto, sin logotipos y sin personas.
Quedaron fuera una foto de pantalón doblado (deformado), una repetida de botines y un sombrero de paja que no corresponde a ningún giro de la lista.
