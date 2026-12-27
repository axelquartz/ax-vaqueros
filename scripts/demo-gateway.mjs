// Puerta de entrada local del demo: imita el sitio de demos publicado.
//   /g/brasa|grano|dulce/...  →  la compilación de ese giro (puertos 3111-3113)
//   todo lo demás             →  el demo de alitas (puerto 3110)
// Uso: node scripts/demo-gateway.mjs [puerto]   (por defecto 3100)
import http from 'node:http'

const GIROS = { brasa: 3111, grano: 3112, dulce: 3113, jukino: 3114, petacon: 3115, monchoso: 3116, base: 3117 }
const RAIZ = 3110
const port = Number(process.argv[2] ?? 3100)

http.createServer((req, res) => {
  const giro = /^\/g\/(brasa|grano|dulce|jukino|petacon|monchoso|base)(?=\/|\?|$)/.exec(req.url ?? '')?.[1]
  const proxy = http.request(
    { host: '127.0.0.1', port: giro ? GIROS[giro] : RAIZ, path: req.url, method: req.method, headers: req.headers },
    r => { res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res) },
  )
  proxy.on('error', () => { res.writeHead(502); res.end('El demo de este giro no está corriendo') })
  req.pipe(proxy)
}).listen(port, () => console.log(`Demo en http://localhost:${port}`))
