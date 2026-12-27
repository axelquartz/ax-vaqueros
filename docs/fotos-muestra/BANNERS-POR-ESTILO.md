# Banners y portadas que faltan, por estilo

Hoy ningún banner está generado (los 10 de `catalogo.json` siguen pendientes) y el motor aún no los usa: la portada del demo toma la **primera foto propia del negocio** y, si no hay, queda solo con su color. Con estos banners de muestra (siempre con la etiqueta "Foto de muestra") la portada tendría foto aun sin fotos propias.

Formato: **16:9**, comida en los dos tercios de la derecha y el tercio izquierdo calmado (ahí va el texto). Los prompts de B1 a B10 ya están en `PROMPTS.md` (sección de banners, desde la línea ~2057); aquí abajo van solo los **2 nuevos**.

| Estilo | Para qué giros | Banners (orden de generación) | Ya existe el prompt |
|---|---|---|---|
| **Cremoso pastel** | heladerías, postres, pastelerías | B7 `banner-postres-helados` | sí (PROMPTS.md) |
| **Café tostado** | cafeterías, panaderías, desayunos | B6 `banner-cafe-panaderia`, B10 `banner-desayunos` | sí |
| **Mesa cálida** | restaurantes, fondas, taquerías, mariscos, sushi, india | B1 `banner-taqueria`, B4 `banner-mariscos`, B5 `banner-sushi-asiatica`, B8 `banner-india`, **B11 `banner-restaurante-fonda`** (nuevo, el neutro por defecto) | B1, B4, B5, B8 sí; B11 abajo |
| **Oscuro** (por construir) | alitas, hamburguesas, pizza, hot dogs, bar | B2 `banner-pizza`, B3 `banner-hamburguesas-alitas`, B9 `banner-bar-bebidas`, **B12 `banner-hot-dogs-antojitos`** (nuevo) | B2, B3, B9 sí; B12 abajo |

Total: **12 banners** (10 con prompt existente + 2 nuevos). Orden sugerido: B11, B7, B6, B1, B3, B2, B4, B5, B10, B8, B9, B12 (primero los de más prospectos).

Nota para los banners del estilo oscuro: pide la misma mesa de madera clara de los demás, pero puedes repetir el prompt con "dark slate table, moody warm side lighting" si prefieres una versión nocturna para cuando exista el estilo oscuro. Conviene generar las dos versiones de B2, B3, B9 y B12.

## B11 · `banner-restaurante-fonda` (16:9)

```
Photorealistic professional food photography banner, wide 16:9 landscape format. Shot on a long light blond oak wooden table with soft natural daylight from the upper left, camera at about 30 degrees above the table, shallow depth of field with a warm, softly blurred neutral background. True-to-life, appetizing colors. Composition: the food is arranged in the right two thirds of the frame; keep the left third calm and mostly empty (soft out-of-focus wood and light) because text will be overlaid there. Subject: A relaxed home-style restaurant spread: a bowl of soup, a plate of grilled chicken with rice and vegetables, a fresh salad, a basket of warm bread and a glass of iced water with lemon, on a long light wood table. No text, no letters, no numbers, no logos, no brand names, no watermark, no menu cards, no hands, no people, no packaging.
```

## B12 · `banner-hot-dogs-antojitos` (16:9)

```
Photorealistic professional food photography banner, wide 16:9 landscape format. Shot on a long light blond oak wooden table with soft natural daylight from the upper left, camera at about 30 degrees above the table, shallow depth of field with a warm, softly blurred neutral background. True-to-life, appetizing colors. Composition: the food is arranged in the right two thirds of the frame; keep the left third calm and mostly empty (soft out-of-focus wood and light) because text will be overlaid there. Subject: Street-food style hot dogs wrapped in bacon with grilled onions, tomato and jalapeño, a loaded burrito cut in half, a paper boat of french fries and a cold soda, served in checkered paper baskets. No text, no letters, no numbers, no logos, no brand names, no watermark, no menu cards, no hands, no people, no packaging.
```
