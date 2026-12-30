/** Animaciones y utilidades propias de la tienda (la de muestra y las de los prospectos). Entrada suave y nada de movimiento si la persona pidió reducirlo. */
const BASE = '@keyframes axj-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.axj-rise{animation:axj-rise .9s cubic-bezier(.2,.7,.2,1) both}@keyframes axj-fade{from{opacity:0}to{opacity:1}}.axj-fade{animation:axj-fade .8s ease both}@keyframes axj-kb{from{transform:scale(1)}to{transform:scale(1.07)}}.axj-kb img{animation:axj-kb 26s ease-in-out infinite alternate}@keyframes axj-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}.axj-marquee{animation:axj-marquee 42s linear infinite}.axj-marquee:hover{animation-play-state:paused}.axj-reveal{transition:opacity 1s cubic-bezier(.2,.7,.2,1),transform 1s cubic-bezier(.2,.7,.2,1)}.axj-reveal[data-oculto=true]{opacity:0;transform:translateY(28px)}@keyframes axj-pop{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}.axj-pop{animation:axj-pop .7s cubic-bezier(.2,.7,.2,1) both}@keyframes axj-bump{0%{transform:scale(1)}40%{transform:scale(1.4)}100%{transform:scale(1)}}.axj-bump{animation:axj-bump .5s ease-out}.axj-root :focus-visible{outline:2px solid var(--text);outline-offset:3px}.axj-root .axj-oscuro :focus-visible,.axj-root .axj-oscuro:focus-visible{outline-color:var(--bg-base)}.axj-root .axj-sin-aro:focus-visible{outline:none}.axj-serif .font-display{font-family:var(--font-cormorant),Georgia,serif;font-weight:500;text-transform:none;letter-spacing:-.012em}.axj-serif .axj-caps{text-transform:uppercase;letter-spacing:.34em;font-weight:500}.axj-serif em{font-style:italic;font-weight:400}@keyframes axj-latido{0%{transform:scale(1)}35%{transform:scale(1.28)}100%{transform:scale(1)}}.axj-latido{animation:axj-latido .45s ease-out}@keyframes axj-sube-lento{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}.axj-hero-1{animation:axj-sube-lento 1.1s cubic-bezier(.2,.7,.2,1) .05s both}.axj-hero-2{animation:axj-sube-lento 1.1s cubic-bezier(.2,.7,.2,1) .2s both}.axj-hero-3{animation:axj-sube-lento 1.1s cubic-bezier(.2,.7,.2,1) .35s both}.axj-hero-4{animation:axj-sube-lento 1.1s cubic-bezier(.2,.7,.2,1) .5s both}@media (prefers-reduced-motion:reduce){.axj-latido,.axj-hero-1,.axj-hero-2,.axj-hero-3,.axj-hero-4{animation:none}.axj-rise,.axj-fade,.axj-pop,.axj-bump,.axj-marquee,.axj-kb img{animation:none}.axj-reveal{transition:none}.axj-reveal[data-oculto=true]{opacity:1;transform:none}}'

/** Portada de Ax Joyas: revelado del titular línea por línea, zoom lento de la foto activa, grano de película y barra de progreso de la campaña. */
const PORTADA = `
.axj-linea{display:block;overflow:hidden;padding-bottom:.16em;margin-bottom:-.16em}
.axj-linea>span{display:block;transform:translateY(112%);animation:axj-linea 1.35s cubic-bezier(.16,.84,.24,1) forwards}
@keyframes axj-linea{to{transform:none}}
.axj-kb2 img{animation:axj-kb2 16s ease-out both}
@keyframes axj-kb2{from{transform:scale(1.02)}to{transform:scale(1.11)}}
.axj-grano::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:2;opacity:.09;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27220%27 height=%27220%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.85%27 numOctaves=%272%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")}
@keyframes axj-progreso{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.axj-progreso{transform-origin:left;animation:axj-progreso var(--dur,4500ms) linear forwards}
.axj-pausado .axj-progreso{animation-play-state:paused}
@keyframes axj-guia{0%{transform:scaleY(0);transform-origin:top}45%{transform:scaleY(1);transform-origin:top}55%{transform:scaleY(1);transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}
.axj-guia{animation:axj-guia 2.6s cubic-bezier(.6,0,.2,1) infinite}
@media (prefers-reduced-motion:reduce){.axj-linea>span{animation:none;transform:none}.axj-kb2 img{animation:none}.axj-progreso{animation:none;transform:none}.axj-guia{animation:none;transform:none}}
`
/** Tiendas de prospectos: la letra de los títulos sigue el carácter de su marca. */
const TIPOGRAFIAS = `
.axj-tipo-formal .font-display{font-family:var(--font-cormorant),Georgia,serif;font-weight:500;text-transform:none;letter-spacing:-.01em}
.axj-tipo-rustica .font-display{font-family:var(--font-roboto-slab-t),Georgia,serif;font-weight:600;text-transform:none;letter-spacing:0}
.axj-tipo-condensada .font-display{font-family:var(--font-oswald),'Arial Narrow',sans-serif;font-weight:500;text-transform:uppercase;letter-spacing:.02em}
`
/** Tiendas de prospectos con fondo negro: las bandas oscuras (aviso, pie, barra del carrito) siguen oscuras y un tono más arriba que la página. */
const FONDO_NEGRO = `
.axj-fondo-negro .axj-oscuro{--text-inverse:var(--claro);--text:var(--oscuro);background:var(--bg-elevated)!important;border-color:var(--border)}
.axj-fondo-negro footer.axj-oscuro{border-top:1px solid var(--border)}
`
export const CSS = BASE + PORTADA + TIPOGRAFIAS + FONDO_NEGRO
