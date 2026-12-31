'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { temaServicios } from './tema'
import type { DatosServicios } from './tipos'

/* ---------- Movimiento (portado de motion.js de Gravitas): sin librerías, solo transform, opacity y clip-path; se apaga con «reducir movimiento» ---------- */
const d = (s: number) => ({ ['--gm-d' as string]: `${s}s` }) as React.CSSProperties

/** Un título palabra por palabra: cada palabra sube detrás de una máscara. Respeta <em> y los saltos de línea. */
function Palabras({ t }: { t: React.ReactNode[] }) {
  const c = { i: 0 }
  const hacer = (nodos: React.ReactNode[], k0: string): React.ReactNode[] => nodos.map((n, k) => {
    const key = `${k0}${k}`
    if (typeof n === 'string') return <Fragment key={key}>{n.split(/(\s+)/).map((p, j) => (!p ? null : /^\s+$/.test(p) ? p : <span key={j} className="gm-w"><span style={{ ['--gm-i' as string]: c.i++ } as React.CSSProperties}>{p}</span></span>))}</Fragment>
    if (n && typeof n === 'object' && 'type' in n && n.type === 'em') return <em key={key}>{hacer([(n.props as { children: string }).children], `${key}-`)}</em>
    return <Fragment key={key}>{n}</Fragment>
  })
  return <>{hacer(t, 'p')}</>
}
const Titulo = ({ clase, estilo, hijos, tag: Tag = 'h2' }: { clase?: string; estilo?: number; hijos: React.ReactNode[]; tag?: 'h1' | 'h2' }) => {
  const texto = hijos.map(h => (typeof h === 'string' ? h : h && typeof h === 'object' && 'props' in h ? String((h.props as { children?: unknown }).children ?? '') : '')).join('').replace(/\s+/g, ' ').trim()
  return <Tag className={clase} data-gm="words" aria-label={texto} style={estilo !== undefined ? d(estilo) : undefined}><span aria-hidden="true"><Palabras t={hijos} /></span></Tag>
}

/** Cuenta el número del texto al entrar en pantalla («45 min» → 0 … 45). */
function Cuenta({ texto, reducido }: { texto: string; reducido: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const [v, setV] = useState(texto)
  useEffect(() => {
    const m = texto.match(/^(\D*)(\d+)(.*)$/), el = ref.current
    if (!m || !el || reducido || typeof IntersectionObserver === 'undefined') return
    const [, pre, num, post] = m, fin = +num
    setV(`${pre}0${post}`)
    let raf = 0
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return
      io.disconnect(); const t0 = performance.now()
      const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 4); setV(`${pre}${Math.round(fin * e)}${post}`); if (p < 1) raf = requestAnimationFrame(tick) }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.3 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [texto, reducido])
  return <b ref={ref}>{v}</b>
}

/** Foto con la etiqueta «Foto de muestra». Sin foto real, un recuadro de la marca que dice dónde irá. `cortina`: se abre de abajo hacia arriba al entrar. */
/** Una foto guardada en el bucket de AxOps es del propio negocio: no lleva la etiqueta de muestra. */
const esReal = (src: string | null) => !!src && /\.supabase\.co\/storage\/v1\/object\/public\/demo-fotos\//.test(src)
function Ph({ src, alt, extra, ini, cortina, retraso = 0, paralaje }: { src: string | null; alt: string; extra?: string; ini?: string; cortina?: boolean; retraso?: number; paralaje?: boolean }) {
  return (
    <figure className="ph" {...(cortina ? { 'data-gm': 'curtain', style: d(retraso) } : {})} {...(paralaje ? { 'data-gm-parallax': '' } : {})}>
      {src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt={esReal(src) ? alt : `${alt} (foto de muestra)`} loading="lazy" decoding="async" />
        : <div className="slot" role="img" aria-label="Aquí irá una foto real de tu negocio">{ini ? <b>{ini}</b> : <span className="cap">Tu foto aquí</span>}<i>{extra ?? 'Aquí irá una foto real de tu negocio'}</i></div>}
      {!esReal(src) && <span className="tag">Foto de muestra</span>}
    </figure>
  )
}

const WA = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
const ROMANO = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const pad = (n: number) => String(n).padStart(2, '0')
const FONDOS_SLIDE: React.CSSProperties[] = [{}, { ['--a' as string]: '#24272b', ['--b' as string]: '#0b0c0d', ['--lx' as string]: '78%', ['--ly' as string]: '30%', ['--li' as string]: '.14' } as React.CSSProperties, { ['--a' as string]: '#1d2230', ['--b' as string]: '#090a0c', ['--lx' as string]: '70%', ['--ly' as string]: '12%', ['--li' as string]: '.12' } as React.CSSProperties]

function Marca({ x }: { x: DatosServicios }) {
  if (x.logo) {
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={x.logo} alt={x.logoTexto ? x.nombre : ''} style={{ height: 38, width: 'auto', maxWidth: 150, objectFit: 'contain' }} />
        {!x.logoTexto && <><i aria-hidden="true" /><small>{x.marca.sub}</small></>}
      </>
    )
  }
  const largo = x.marca.principal.length > 12
  return <><b style={largo ? { fontSize: 'clamp(14px,1.5vw,19px)', letterSpacing: '.12em' } : undefined}>{x.marca.principal}</b><i aria-hidden="true" /><small>{x.marca.sub}</small></>
}

/** Portada: una foto, o un carrusel (fundido largo con zoom lento, barras de progreso, flechas, contador, teclado y deslizar con el dedo). Se pausa con el cursor o el foco; con «reducir movimiento» no avanza solo. */
function Portada({ x, reducido, wa }: { x: DatosServicios; reducido: boolean; wa: () => void }) {
  const slides = [{ src: x.fotos.portada, alt: x.fotoAlt.portada }, ...(x.fotos.carrusel ?? [])]
  const n = x.fotos.portada ? slides.length : 1
  const [cur, setCur] = useState(0)
  const [pausa, setPausa] = useState(false)
  const x0 = useRef<number | null>(null)
  const ir = (k: number) => setCur((k + n) % n)
  useEffect(() => { const f = () => setPausa(document.hidden); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f) }, [])
  const carrusel = n > 1
  return (
    <section className={`hero${pausa ? ' gm-paused' : ''}`} style={{ ['--gm-interval' as string]: '7s' } as React.CSSProperties} {...(carrusel ? { 'aria-roledescription': 'carrusel', 'aria-label': 'Fotos del despacho' } : {})}
      onKeyDown={carrusel ? e => { if (e.key === 'ArrowLeft') ir(cur - 1); if (e.key === 'ArrowRight') ir(cur + 1) } : undefined}
      onTouchStart={carrusel ? e => { x0.current = e.touches[0].clientX } : undefined}
      onTouchEnd={carrusel ? e => { if (x0.current === null) return; const dx = e.changedTouches[0].clientX - x0.current; x0.current = null; if (Math.abs(dx) > 45) ir(cur + (dx < 0 ? 1 : -1)) } : undefined}
      onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)} onFocus={() => setPausa(true)} onBlur={() => setPausa(false)}>
      <>
        {carrusel
          ? slides.map((s, k) => (
              <figure key={s.src} className={`ph gm-slide${k === cur ? ' is-on' : ''}`} aria-roledescription="diapositiva" aria-label={`Foto ${k + 1} de ${n}`} aria-hidden={k !== cur} style={FONDOS_SLIDE[k] ?? undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src!} alt={`${s.alt} (foto de muestra)`} loading={k === 0 ? 'eager' : 'lazy'} decoding="async" {...(k === 0 ? { fetchPriority: 'high' as const } : {})} />
                <span className="tag">Foto de muestra</span>
              </figure>
            ))
          : <Ph src={x.fotos.portada} alt={x.fotoAlt.portada} extra="Aquí irá la foto principal de tu negocio" />}
      </>
      <div className="hgrid">
        <div>
          <p className="eyebrow cap" data-gm="up" style={d(0.1)}>{x.hero.etiqueta}</p>
          <Titulo tag="h1" estilo={0.25} hijos={[`${x.hero.titulo[0]} `, <em key="e">{x.hero.titulo[1]}</em>]} />
          <p className="lead" data-gm="up" style={d(0.7)}>{x.hero.texto}</p>
          <div className="cta" data-gm="up" style={d(0.85)}>
            <a className="btn solid" href="#contacto">Agendar {x.consultaNombre}</a>
            <button className="link" type="button" onClick={wa}><span>Escribir por WhatsApp</span><b>→</b></button>
          </div>
        </div>
        {(carrusel || x.hero.tarjeta) && (
          <div className="hside" data-gm="up" style={d(1)}>
            {carrusel && (
              <div className="hnav">
                <span className="cap">{pad(cur + 1)} / {pad(n)}</span>
                <div className="gm-dots">
                  {slides.map((s, k) => (
                    <button key={s.src} type="button" className={`gm-dot${k === cur ? ' is-on' : k < cur ? ' was' : ''}`} aria-label={`Ver foto ${k + 1} de ${n}`} aria-current={k === cur} onClick={() => ir(k)}>
                      <i onAnimationEnd={() => { if (k === cur) ir(cur + 1) }} />
                    </button>
                  ))}
                </div>
                <div className="arrows">
                  <button type="button" aria-label="Foto anterior" onClick={() => ir(cur - 1)}>←</button>
                  <button type="button" aria-label="Foto siguiente" onClick={() => ir(cur + 1)}>→</button>
                </div>
              </div>
            )}
            {x.hero.tarjeta && <div className="hcard"><p className="cap">{x.hero.tarjeta.k}</p><b>{x.hero.tarjeta.v}</b><span>{x.hero.tarjeta.s}</span></div>}
          </div>
        )}
      </div>
    </section>
  )
}

export function PaginaServicios({ x }: { x: DatosServicios }) {
  const raiz = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [dialogo, setDialogo] = useState<{ t: string; p: string } | null>(null)
  const [reducido, setReducido] = useState(false)
  const dlg = useRef<HTMLDialogElement>(null)
  const [area, setArea] = useState('')

  useEffect(() => {
    const r = raiz.current
    if (!r) return
    ;(window as unknown as { GravitasMotion?: unknown }).GravitasMotion = { version: 1 }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReducido(reduce)
    const els = r.querySelectorAll('[data-gm]')
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll()
    let io: IntersectionObserver | undefined
    if ('IntersectionObserver' in window && !reduce) {
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gm-in'); io?.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 })
      els.forEach(el => io!.observe(el))
    } else els.forEach(el => el.classList.add('gm-in'))
    // Paralaje suave en las fotos marcadas (solo pantallas grandes y sin movimiento reducido).
    const pars = [...r.querySelectorAll<HTMLElement>('[data-gm-parallax]')]
    let ticking = false
    const pintar = () => {
      const vh = window.innerHeight
      pars.forEach(el => { const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) return; const img = el.querySelector('img'); if (img) img.style.transform = `translate3d(0, ${((((b.top + b.height / 2) - vh / 2) / vh) * -6).toFixed(2)}%, 0) scale(1.12)` })
      ticking = false
    }
    const onPar = () => { if (!ticking) { ticking = true; requestAnimationFrame(pintar) } }
    const usaPar = pars.length > 0 && !reduce && window.matchMedia('(min-width: 900px)').matches
    if (usaPar) { window.addEventListener('scroll', onPar, { passive: true }); pintar() }
    return () => { window.removeEventListener('scroll', onScroll); if (usaPar) window.removeEventListener('scroll', onPar); io?.disconnect() }
  }, [])
  useEffect(() => {
    const el = dlg.current
    if (!el) return
    if (dialogo && !el.open) { try { el.showModal() } catch { el.setAttribute('open', '') } }
    if (!dialogo && el.open) { try { el.close() } catch { el.removeAttribute('open') } }
  }, [dialogo])
  const cerrar = () => setDialogo(null)
  const wa = () => setDialogo({ t: 'WhatsApp de tu negocio', p: x.dialogos.whatsapp })
  const cinta = x.cinta.map(t => <li key={t}>{t}</li>)

  return (
    <div ref={raiz} data-tema={x.tema ?? 'carbon'} className={`sv gm${x.fotos.retratos.length ? '' : ' marca'}`} style={temaServicios(x) as React.CSSProperties}>
      {/* Si el movimiento no arranca (sin JavaScript o falla), a los 2.5 s se quita para que nada quede oculto. */}
      <script dangerouslySetInnerHTML={{ __html: "setTimeout(function(){if(!window.GravitasMotion)document.querySelectorAll('.sv.gm').forEach(function(e){e.classList.remove('gm')})},2500)" }} />
      <div className="demo">{x.aviso.arriba}<span className="mid"> · {x.aviso.medio}</span> · <a href="https://axrobles.com/paginas">Quiero una página así</a></div>

      <header id="hdr" className={scrolled ? 'sc' : ''}>
        <div className="top">
          <nav aria-label="Secciones"><a className="cap" href="#areas">{x.areas.titulo.split(' ')[0] === 'Áreas' ? 'Áreas' : 'Servicios'}</a><a className="cap" href="#despacho">{x.despacho.etiqueta}</a><a className="cap" href="#equipo">Equipo</a></nav>
          <a className="mark" href="#inicio" aria-label={`${x.nombre}, inicio`}><Marca x={x} /></a>
          <div className="r"><a className="cap" href="#preguntas">Preguntas</a><a className="btn" href="#contacto">Agendar<span className="lg">&nbsp;{x.consultaNombre.split(' ').slice(1).join(' ') || 'cita'}</span></a></div>
        </div>
      </header>

      <main id="inicio">
        <Portada x={x} reducido={reducido} wa={wa} />

        <div className="ribbon" aria-label="Lo que ofrece el negocio"><div className="track"><ul>{cinta}</ul><ul aria-hidden="true">{cinta}</ul></div></div>

        <section className="band" id="areas">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow cap" data-gm="up">{x.areas.encabezado}</p><Titulo estilo={0.1} hijos={x.areas.titulo.includes(' ') ? [`${x.areas.titulo.split(' ').slice(0, -1).join(' ')} `, <em key="e">{x.areas.titulo.split(' ').slice(-1)[0]}</em>] : [<em key="e">{x.areas.titulo}</em>]} /></div>
              <p data-gm="up" style={d(0.2)}>{x.areas.texto}</p>
            </div>
            <div className="areas" data-gm="draw">
              {x.areas.areas.map((a, i) => (
                <article key={a.nombre} className="area" data-gm="up"><span className="n">{ROMANO[i]}.</span><h3>{a.nombre}</h3><p>{a.texto}{a.tags && <span className="tags cap">{a.tags}</span>}</p><span className="ar" aria-hidden="true">→</span></article>
              ))}
            </div>
          </div>
        </section>

        <section className="band" id="despacho" style={{ paddingTop: 0 }}>
          <div className="wrap split">
            <Ph src={x.fotos.biblioteca} alt={x.fotoAlt.biblioteca} cortina paralaje extra="Aquí irá una foto de tu espacio de trabajo" />
            <div className="body">
              <p className="eyebrow cap" data-gm="up">{x.despacho.etiqueta}</p>
              <h2 data-gm="words" aria-label={`${x.despacho.titulo[0]} ${x.despacho.titulo[1]}`} style={d(0.1)}><span aria-hidden="true"><Palabras t={[x.despacho.titulo[0], <br key="b" />, <em key="e">{x.despacho.titulo[1]}</em>]} /></span></h2>
              {x.despacho.parrafos.map((p, i) => <p key={i} data-gm="up" style={d(0.2 + i * 0.08)}>{p}</p>)}
              {x.despacho.datos && <div className="stats" data-gm="up" style={d(0.36)}>{x.despacho.datos.map(s => <div key={s.t}><Cuenta texto={s.v} reducido={reducido} /><span>{s.t}</span></div>)}</div>}
              {x.despacho.firma && <div className="sign" data-gm="up" style={d(0.44)}><b>{x.despacho.firma.nombre}</b><span className="cap">{x.despacho.firma.cargo}</span></div>}
            </div>
          </div>
        </section>

        <section className="band alt dark" id="consulta">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow cap" data-gm="up">{x.consulta.etiqueta}</p><Titulo estilo={0.1} hijos={[`${x.consulta.titulo[0]} `, <em key="e">{x.consulta.titulo[1]}</em>]} /></div>
              <p data-gm="up" style={d(0.2)}>{x.consulta.texto}</p>
            </div>
            <div className="steps" data-gm="draw">{x.consulta.pasos.map((p, i) => <div key={p.titulo} className="step" data-gm="up" style={d(i * 0.12)}><div className="n">{ROMANO[i]}</div><h3>{p.titulo}</h3><p>{p.texto}</p></div>)}</div>
            {x.consulta.costos && <div className="fees" data-gm="up">{x.consulta.costos.map(c => <div key={c.k} className={`fee${c.hl ? ' hl' : ''}`}><p className="cap">{c.k}</p><div className="v">{c.v}{c.s && <small>{c.s}</small>}</div><p>{c.d}</p></div>)}</div>}
            {x.consulta.nota && <p className="note">{x.consulta.nota}</p>}
          </div>
        </section>

        <section className="band" id="equipo">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow cap" data-gm="up">{x.equipo.etiqueta}</p><Titulo estilo={0.1} hijos={x.equipo.titulo.includes(' ') ? [`${x.equipo.titulo.split(' ').slice(0, -1).join(' ')} `, <em key="e">{x.equipo.titulo.split(' ').slice(-1)[0]}</em>] : [<em key="e">{x.equipo.titulo}</em>]} /></div>
              <p data-gm="up" style={d(0.2)}>{x.equipo.texto}</p>
            </div>
            <div className="team">
              {x.equipo.personas.map((p, i) => (
                <article key={i} className="person" data-gm="up" style={d(i * 0.12)}>
                  <Ph src={x.fotos.retratos[i] ?? null} alt={x.fotoAlt.retratos[i] ?? p.nombre} ini={p.ini} extra="Aquí irá su foto" cortina retraso={0.15 + i * 0.12} />
                  <div><h3>{p.nombre}</h3><p className="role cap">{p.cargo}</p><p>{p.texto}</p>{p.tags && <p className="tags cap">{p.tags}</p>}</div>
                </article>
              ))}
            </div>
            <p className="team-note">{x.equipo.nota}</p>
          </div>
        </section>

        {x.principios && (
          <section className="band"><div className="wrap pgrid">{x.principios.map((p, i) => <div key={i} data-gm="up" style={d(i * 0.12)}><h3>{p.titulo[0]} <em>{p.titulo[1]}</em></h3><p>{p.texto}</p></div>)}</div></section>
        )}

        <section className="band" id="preguntas">
          <div className="wrap faqg">
            <aside>
              <p className="eyebrow cap" data-gm="up">Antes de agendar</p>
              <Titulo estilo={0.1} hijos={['Preguntas ', <em key="e">frecuentes</em>]} />
              <p data-gm="up" style={d(0.2)}>Si tu duda no está aquí, escríbenos y te respondemos.</p>
              <button className="link" data-gm="up" type="button" onClick={wa} style={d(0.28)}><span>Preguntar por WhatsApp</span><b>→</b></button>
            </aside>
            <div>{x.preguntas.map((q, i) => <details key={q.p} data-gm="up" open={i === 0 ? true : undefined}><summary>{q.p}<i aria-hidden="true" /></summary><div className="ans"><p>{q.r}</p></div></details>)}</div>
          </div>
        </section>

        <section className="band alt" id="contacto">
          <div className="wrap cgrid">
            <div>
              <p className="eyebrow cap" data-gm="up">Contacto</p>
              <Titulo estilo={0.1} hijos={[`${x.contacto.titulo[0]} `, <em key="e">{x.contacto.titulo[1]}</em>]} />
              <p className="lead" data-gm="up" style={d(0.2)}>{x.contacto.texto}</p>
              <div className="info" data-gm="up" style={d(0.28)}>{x.contacto.datos.map(c => <div key={c.k}><p className="cap">{c.k}</p><p>{c.v}<small>{c.nota}</small></p></div>)}</div>
              <Ph src={x.fotos.fachada} alt={x.fotoAlt.fachada} cortina paralaje extra="Aquí irá una foto de tu local" />
            </div>
            <form id="cita" noValidate data-gm="up" style={d(0.15)} onSubmit={e => {
              e.preventDefault()
              const f = e.currentTarget, n = (f.elements.namedItem('nombre') as HTMLInputElement).value.trim(), t = (f.elements.namedItem('telefono') as HTMLInputElement).value.trim()
              if (!n || !t) { setDialogo({ t: 'Faltan datos', p: 'Escribe tu nombre y un teléfono para poder confirmarte la cita.' }); return }
              setDialogo({ t: `Gracias, ${n.split(' ')[0]}`, p: x.dialogos.cita }); f.reset(); setArea('')
            }}>
              <h3>Solicitar cita</h3>
              <p className="fs">{x.contacto.sub}</p>
              <div className="fgrid">
                <label><span className="cap">Nombre</span><input name="nombre" autoComplete="name" /></label>
                <label><span className="cap">Teléfono o WhatsApp</span><input name="telefono" type="tel" inputMode="tel" autoComplete="tel" /></label>
                <label><span className="cap">{x.areas.titulo.startsWith('Áreas') ? 'Área' : 'Servicio'}</span><select name="area" value={area} onChange={e => setArea(e.target.value)}>{x.areas.areas.map(a => <option key={a.nombre}>{a.nombre}</option>)}<option>No estoy seguro</option></select></label>
                <label><span className="cap">Modalidad</span><select name="modalidad"><option>En persona</option><option>Videollamada</option></select></label>
                <label className="full"><span className="cap">Día que prefieres</span><input name="fecha" type="date" /></label>
                <label className="full"><span className="cap">Cuéntanos brevemente tu asunto</span><textarea name="mensaje" placeholder="Opcional. No incluyas datos delicados aquí." /></label>
              </div>
              <button className="btn dark" type="submit">Solicitar cita</button>
              <p className="small">{x.contacto.privacidad}</p>
            </form>
          </div>
        </section>
      </main>

      <footer className="band" style={{ paddingBlock: '80px 100px' }}>
        <div className="wrap">
          <div className="fcols">
            <div><a className="mark" href="#inicio" aria-label={`${x.nombre}, inicio`}><Marca x={x} /></a><p className="about">{x.pie.acerca}</p></div>
            <div><h4>Nosotros</h4><ul><li><a href="#areas">{x.areas.titulo}</a></li><li><a href="#despacho">Quiénes somos</a></li><li><a href="#equipo">Equipo</a></li></ul></div>
            <div><h4>Cita</h4><ul><li><a href="#consulta">Cómo trabajamos</a></li><li><a href="#preguntas">Preguntas</a></li><li><a href="#contacto">Agendar cita</a></li></ul></div>
            <div><h4>Contacto</h4><ul>{x.contacto.datos.slice(0, 3).map(c => <li key={c.k}>{c.v}</li>)}</ul></div>
          </div>
          <div className="legal"><span>{x.pie.legal}</span><span>Página de muestra hecha por Ax Robles · <a href="https://axrobles.com/paginas">Quiero una página así</a></span></div>
        </div>
      </footer>

      <button className="float" type="button" onClick={wa} aria-label="Escribir por WhatsApp">{WA}<span>WhatsApp</span></button>

      <dialog ref={dlg} onClose={cerrar} onClick={e => { if (e.target === dlg.current) cerrar() }}>
        <div className="dlg"><p className="eyebrow cap">Página de muestra</p><h3>{dialogo?.t}</h3><p>{dialogo?.p}</p><button className="btn dark" type="button" onClick={cerrar}>Entendido</button></div>
      </dialog>
    </div>
  )
}
