'use client'

import { useEffect, useRef, useState } from 'react'
import { temaServicios } from './tema'
import type { DatosServicios } from './tipos'

/** «Áreas de <em>práctica</em>»: la última palabra del título va en cursiva suave. */
function Titulo({ t }: { t: string }) {
  const w = t.split(' ')
  return <>{w.length > 1 ? `${w.slice(0, -1).join(' ')} ` : ''}<em>{w[w.length - 1]}</em></>
}
const Dos = ({ t }: { t: [string, string] }) => <>{t[0]} <em>{t[1]}</em></>

/** Foto con la etiqueta «Foto de muestra». Sin foto real, un recuadro de la marca que dice dónde irá. */
function Ph({ src, alt, extra, ini, clase = '', estilo, mudo }: { src: string | null; alt: string; extra?: string; ini?: string; clase?: string; estilo?: React.CSSProperties; mudo?: boolean }) {
  return (
    <figure className={`ph ${clase}`} style={estilo}>
      {src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt={`${alt} (foto de muestra)`} loading="lazy" decoding="async" />
        : <div className="slot" role="img" aria-label="Aquí irá una foto real de tu negocio">{!mudo && <>{ini ? <b>{ini}</b> : <span className="cap">Tu foto aquí</span>}<i>{extra ?? 'Aquí irá una foto real de tu negocio'}</i></>}</div>}
      <span className="tag">Foto de muestra</span>
    </figure>
  )
}

const WA = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
const ROMANO = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const d = (s: number) => ({ ['--d' as string]: `${s}s` }) as React.CSSProperties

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

export function PaginaServicios({ x }: { x: DatosServicios }) {
  const raiz = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [dialogo, setDialogo] = useState<{ t: string; p: string } | null>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  const [area, setArea] = useState('')

  useEffect(() => {
    const r = raiz.current
    if (!r) return
    r.classList.add('js')
    const els = r.querySelectorAll('.rv')
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll()
    let io: IntersectionObserver | undefined
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io?.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
      els.forEach(el => io!.observe(el))
    } else els.forEach(el => el.classList.add('in'))
    const t = window.setTimeout(() => els.forEach(el => { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in') }), 60)
    return () => { window.removeEventListener('scroll', onScroll); io?.disconnect(); window.clearTimeout(t) }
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
    <div ref={raiz} className={`sv${x.fotos.portada ? '' : ' marca'}`} style={temaServicios(x) as React.CSSProperties}>
      <div className="demo">{x.aviso.arriba}<span className="mid"> · {x.aviso.medio}</span> · <a href="https://axrobles.com/paginas">Quiero una página así</a></div>

      <header id="hdr" className={scrolled ? 'sc' : ''}>
        <div className="top">
          <nav aria-label="Secciones"><a className="cap" href="#areas">{x.areas.titulo.split(' ')[0] === 'Áreas' ? 'Áreas' : 'Servicios'}</a><a className="cap" href="#despacho">{x.despacho.etiqueta}</a><a className="cap" href="#equipo">Equipo</a></nav>
          <a className="mark" href="#inicio" aria-label={`${x.nombre}, inicio`}><Marca x={x} /></a>
          <div className="r"><a className="cap" href="#preguntas">Preguntas</a><a className="btn" href="#contacto">Agendar<span className="lg">&nbsp;{x.consultaNombre.split(' ').slice(1).join(' ') || 'cita'}</span></a></div>
        </div>
      </header>

      <main id="inicio">
        <section className="hero">
          <Ph src={x.fotos.portada} alt={x.fotoAlt.portada} mudo />
          <div className="hgrid">
            <div>
              <p className="eyebrow cap rv">{x.hero.etiqueta}</p>
              <h1 className="rv" style={d(0.12)}>{x.hero.titulo[0]} <em>{x.hero.titulo[1]}</em></h1>
              <p className="lead rv" style={d(0.24)}>{x.hero.texto}</p>
              <div className="cta rv" style={d(0.36)}>
                <a className="btn solid" href="#contacto">Agendar {x.consultaNombre}</a>
                <button className="link" type="button" onClick={wa}><span>Escribir por WhatsApp</span><b>→</b></button>
              </div>
            </div>
            {x.hero.tarjeta && <div className="hcard rv" style={d(0.5)}><p className="cap">{x.hero.tarjeta.k}</p><b>{x.hero.tarjeta.v}</b><span>{x.hero.tarjeta.s}</span></div>}
          </div>
        </section>

        <div className="ribbon" aria-label="Lo que ofrece el negocio"><div className="track"><ul>{cinta}</ul><ul aria-hidden="true">{cinta}</ul></div></div>

        <section className="band" id="areas">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow cap rv">{x.areas.encabezado}</p><h2 className="rv" style={d(0.1)}><Titulo t={x.areas.titulo} /></h2></div>
              <p className="rv" style={d(0.2)}>{x.areas.texto}</p>
            </div>
            <div className="areas">
              {x.areas.areas.map((a, i) => (
                <article key={a.nombre} className="area rv"><span className="n">{ROMANO[i]}.</span><h3>{a.nombre}</h3><p>{a.texto}{a.tags && <span className="tags cap">{a.tags}</span>}</p><span className="ar" aria-hidden="true">→</span></article>
              ))}
            </div>
          </div>
        </section>

        <section className="band" id="despacho" style={{ paddingTop: 0 }}>
          <div className="wrap split">
            <Ph src={x.fotos.biblioteca} alt={x.fotoAlt.biblioteca} clase="rv" extra="Aquí irá una foto de tu espacio de trabajo" />
            <div className="body">
              <p className="eyebrow cap rv">{x.despacho.etiqueta}</p>
              <h2 className="rv" style={d(0.1)}>{x.despacho.titulo[0]}<br /><em>{x.despacho.titulo[1]}</em></h2>
              {x.despacho.parrafos.map((p, i) => <p key={i} className="rv" style={d(0.2 + i * 0.08)}>{p}</p>)}
              {x.despacho.datos && <div className="stats rv" style={d(0.36)}>{x.despacho.datos.map(s => <div key={s.t}><b>{s.v}</b><span>{s.t}</span></div>)}</div>}
              {x.despacho.firma && <div className="sign rv" style={d(0.44)}><b>{x.despacho.firma.nombre}</b><span className="cap">{x.despacho.firma.cargo}</span></div>}
            </div>
          </div>
        </section>

        <section className="band alt dark" id="consulta">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow cap rv">{x.consulta.etiqueta}</p><h2 className="rv" style={d(0.1)}><Dos t={x.consulta.titulo} /></h2></div>
              <p className="rv" style={d(0.2)}>{x.consulta.texto}</p>
            </div>
            <div className="steps">{x.consulta.pasos.map((p, i) => <div key={p.titulo} className="step rv" style={d(i * 0.12)}><div className="n">{ROMANO[i]}</div><h3>{p.titulo}</h3><p>{p.texto}</p></div>)}</div>
            {x.consulta.costos && <div className="fees rv">{x.consulta.costos.map(c => <div key={c.k} className={`fee${c.hl ? ' hl' : ''}`}><p className="cap">{c.k}</p><div className="v">{c.v}{c.s && <small>{c.s}</small>}</div><p>{c.d}</p></div>)}</div>}
            {x.consulta.nota && <p className="note">{x.consulta.nota}</p>}
          </div>
        </section>

        <section className="band" id="equipo">
          <div className="wrap">
            <div className="shead">
              <div><p className="eyebrow cap rv">{x.equipo.etiqueta}</p><h2 className="rv" style={d(0.1)}><Titulo t={x.equipo.titulo} /></h2></div>
              <p className="rv" style={d(0.2)}>{x.equipo.texto}</p>
            </div>
            <div className="team">
              {x.equipo.personas.map((p, i) => (
                <article key={i} className="person rv" style={d(i * 0.12)}>
                  <Ph src={x.fotos.retratos[i] ?? null} alt={x.fotoAlt.retratos[i] ?? p.nombre} ini={p.ini} extra="Aquí irá su foto" />
                  <div><h3>{p.nombre}</h3><p className="role cap">{p.cargo}</p><p>{p.texto}</p>{p.tags && <p className="tags cap">{p.tags}</p>}</div>
                </article>
              ))}
            </div>
            <p className="team-note">{x.equipo.nota}</p>
          </div>
        </section>

        {x.principios && (
          <section className="band"><div className="wrap pgrid">{x.principios.map((p, i) => <div key={i} className="rv" style={d(i * 0.12)}><h3>{p.titulo[0]} <em>{p.titulo[1]}</em></h3><p>{p.texto}</p></div>)}</div></section>
        )}

        <section className="band" id="preguntas">
          <div className="wrap faqg">
            <aside>
              <p className="eyebrow cap rv">Antes de agendar</p>
              <h2 className="rv" style={d(0.1)}>Preguntas <em>frecuentes</em></h2>
              <p className="rv" style={d(0.2)}>Si tu duda no está aquí, escríbenos y te respondemos.</p>
              <button className="link rv" type="button" onClick={wa} style={d(0.28)}><span>Preguntar por WhatsApp</span><b>→</b></button>
            </aside>
            <div>{x.preguntas.map((q, i) => <details key={q.p} className="rv" open={i === 0 ? true : undefined}><summary>{q.p}<i aria-hidden="true" /></summary><div className="ans"><p>{q.r}</p></div></details>)}</div>
          </div>
        </section>

        <section className="band alt" id="contacto">
          <div className="wrap cgrid">
            <div>
              <p className="eyebrow cap rv">Contacto</p>
              <h2 className="rv" style={d(0.1)}><Dos t={x.contacto.titulo} /></h2>
              <p className="lead rv" style={d(0.2)}>{x.contacto.texto}</p>
              <div className="info rv" style={d(0.28)}>{x.contacto.datos.map(c => <div key={c.k}><p className="cap">{c.k}</p><p>{c.v}<small>{c.nota}</small></p></div>)}</div>
              <Ph src={x.fotos.fachada} alt={x.fotoAlt.fachada} clase="rv" extra="Aquí irá una foto de tu local" />
            </div>
            <form id="cita" noValidate className="rv" style={d(0.15)} onSubmit={e => {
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
