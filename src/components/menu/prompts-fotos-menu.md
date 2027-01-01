# Menús de comida — prompts de las portadas genéricas (restaurante boutique de cortes selectos)

Son 12 imágenes WebP de 1920 px en `public/images/heros/menus/`: 8 portadas por giro (`portada-<giro>.webp`: cortes, tacos, pizza, hamburguesas, sushi, alitas, cafe, postres) y 4 de ambiente (`ambiente-<tipo>.webp`: general, barra, cocina, terraza). El giro se deduce solo del texto del negocio (`src/lib/herosMenu.ts`).

- `portada.webp` — fondo de la portada de todos los demos de menú sin foto propia.
- `ambiente.webp` — franja de ambiente arriba de "Visítanos", al final de la carta.

Mientras no existan los archivos, el demo se ve con portada solo tipográfica (no se rompe nada). Siempre se muestran con la etiqueta "Foto de muestra". Los prompts van en inglés porque Nano Banana responde mejor así.

## 1. Bloque de estilo (pégalo al inicio de cada prompt)

```
Editorial photography for a boutique fine-dining steakhouse and butcher, shot on a full-frame camera with a 50mm lens at f/2.8, single warm directional light source with deep soft shadows, low-key chiaroscuro, true-to-life color. Palette: charcoal, espresso, walnut, aged brass, ember orange used sparingly, bone-white linen. Real materials: oiled walnut, dark slate, patinated brass, raw linen, cast iron, dry-aged beef with natural marbling. Quiet, restrained, confident mood; generous negative space in the upper half and center of the frame so a title can sit over it. Natural imperfections, subtle film grain, no staging clichés. 16:9 horizontal.
```

## 2. Bloque negativo (pégalo al final de cada prompt)

```
Avoid: people's faces, text, logos, signage, menus with legible words, glossy CGI look, plastic sheen, over-saturated colors, neon or teal-orange grading, lens flares, smoke machines, flames filling the frame, cartoonish proportions, melted or duplicated cutlery, warped glasses, extra legs on tables or chairs, fisheye distortion, busy tablescapes, flowers, fake garnish piles, stock-photo smiles, watermarks.
```

## 3. Prompts

### portada — fondo de la portada (la composición se queda oscura al centro, para que el nombre del negocio se lea)
`[ESTILO] A dry-aged bone-in ribeye resting on an oiled walnut butcher block in the lower third of the frame, a heavy knife and a small dish of flaky salt beside it, blurred dark dining room with warm pendant lights far in the background, the upper two thirds of the frame calm, dark and uncluttered. [NEGATIVO]`

### ambiente — franja de ambiente del pie (el local, sin gente)
`[ESTILO] Interior of an empty boutique steakhouse just before service: a long dark walnut table set with linen napkins, brass candle holders with lit candles, leather banquettes and a glass-fronted dry-aging cabinet glowing softly in the background, wide composition, warm low light, very quiet atmosphere, no people. [NEGATIVO]`

## 4. Reglas para evitar el look de IA

- **Sin personas** en estas dos: las caras y las manos son lo que la IA más deforma.
- **Revisa siempre** los cubiertos, las copas y las patas de mesas y sillas.
- **Luz de una sola fuente.** Si sale pareja y sin sombras, descártala.
- **El centro y la mitad de arriba deben quedar oscuros y limpios**: ahí va el nombre del negocio.
- Tras generarlas, comprímelas a WebP (~1920 px) y guárdalas con esos nombres.

## 5. Giros nuevos (pendientes de generar)

Mientras no existan sus archivos, el demo usa el interior general como portada (no se rompe nada). Formato y nombres: `public/images/heros/menus/portada-<giro>.webp`, 16:9, 1920 px, WebP.
Tras generarlas, agrega el giro a `GIROS_CON_FOTO` en `src/lib/herosMenu.ts`.

Pega el bloque de estilo (sección 1) al inicio de cada prompt y el negativo (sección 2) al final.

### portada-mariscos
`[ESTILO] A whole grilled red snapper and a few large shrimp on a dark slate board in the lower third of the frame, a halved lime, flaky salt and a small bowl of dark salsa beside it, a dim coastal dining room with warm lamps softly blurred in the far background, the upper two thirds calm, dark and uncluttered. [NEGATIVO]`

### portada-ramen
`[ESTILO] A deep black ceramic bowl of tonkotsu ramen with a soft egg, thin slices of pork and scallions, steam rising gently, on a dark walnut counter in the lower third of the frame, wooden chopsticks resting on a stone rest, a quiet dark ramen bar with a single paper lantern blurred far behind, the upper two thirds calm, dark and uncluttered. [NEGATIVO]`

### portada-pollo
`[ESTILO] A whole golden spit-roasted chicken resting on an oiled walnut board in the lower third of the frame, charred lemon halves, sprigs of thyme and a small dish of salsa beside it, a dark rustic rotisserie kitchen with warm embers glowing softly out of focus far behind, the upper two thirds calm, dark and uncluttered. [NEGATIVO]`

### portada-desayunos
`[ESTILO] A ceramic plate of chilaquiles rojos with a fried egg, crumbled cheese and a little crema, next to a dark clay mug of coffee, on a worn dark wood table in the lower third of the frame, soft low morning window light from the left, a quiet café interior blurred far behind, the upper two thirds calm, dark and uncluttered. [NEGATIVO]`

### portada-cantina
`[ESTILO] Two cold dark beers in chilled glasses with a little condensation and a small dish of salted peanuts and lime on a dark walnut bar top in the lower third of the frame, brass taps and rows of bottles glowing faintly out of focus far behind, the upper two thirds calm, dark and uncluttered. [NEGATIVO]`

### portada-helados
`[ESTILO] Three scoops of artisanal gelato (pistachio, dark chocolate, vanilla) in a small ceramic cup with a brass spoon, resting on a dark stone counter in the lower third of the frame, a little melting on the rim, a dim elegant gelateria with warm pendant lights blurred far behind, the upper two thirds calm, dark and uncluttered. [NEGATIVO]`
