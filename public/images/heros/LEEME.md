# Portadas genéricas por giro (de muestra)

Imágenes generadas (Gemini) con los prompts de `prompts-fotos.md`; 1920 px de ancho, WebP. Siempre se muestran con la etiqueta «Foto de muestra». Se asignaron por ORDEN DE GENERACIÓN (nombre de archivo de Descargas del 2026-12-30, 15:55 a 16:18) y se revisaron a ojo.

## Servicios (`servicios/<giro>-<n>.webp`, 3 por giro: 1 = portada, 2 = el despacho, 3 = el local)
contadores, medicos (consultorios médicos), dentales, psicologos, arquitectos, notarias, consultoria.
Los abogados usan «notarias» (no hay giro propio de abogados; Gravitas tiene sus propias fotos).

## Tiendas (`tiendas/<giro>-<fondo>.webp`, una por fondo: beige, blanco y negro)
joyeria, ropa, calzado, cosmetica, velas, hogar, mascotas, regalos (regalos y bolsas).
**Falta `ropa-beige`** (no llegó en la tanda de Descargas): `heroDeTienda` usa `ropa-blanco` mientras tanto. Al agregarla, quítala de `FALTAN` en `src/lib/heros.ts`.
La foto de muestra «bolsas» usa la portada de «regalos»; artesanías y vidrio no tienen portada genérica.

## Gravitas
`../servicios-muestra/carrusel-sala.webp` (sala de juntas al atardecer) y `carrusel-portales.webp` (portales de noche): se turnan con la portada.

## Menús de comida (`menus/portada.webp`, `menus/ambiente.webp`)
Portada genérica de los demos de menú sin foto propia y franja de ambiente del pie. Opcionales: sin el archivo, el demo se ve con portada solo tipográfica. Prompts en `src/components/menu/prompts-fotos-menu.md`.
