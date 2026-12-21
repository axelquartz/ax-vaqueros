import { NextRequest } from 'next/server'
import { describe, expect, it, vi, afterEach } from 'vitest'
import { rateLimit } from '@/lib/rateLimit'
import { isPushServiceUrl } from '@/lib/push'
import { allowsUnpaidMode } from '@/lib/demo'

const req = (ip: string) => new NextRequest('http://localhost/x', { headers: { 'x-forwarded-for': ip } })

describe('endurecimiento', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('rateLimit bloquea al pasar el máximo y libera al terminar la ventana', () => {
    vi.stubEnv('RATE_LIMIT_TEST', '1')
    const t = 1_000_000
    for (let i = 0; i < 3; i++) expect(rateLimit(req('1.1.1.1'), 'a', 3, 1000, t + i)).toBe(true)
    expect(rateLimit(req('1.1.1.1'), 'a', 3, 1000, t + 10)).toBe(false)
    expect(rateLimit(req('2.2.2.2'), 'a', 3, 1000, t + 10)).toBe(true)
    expect(rateLimit(req('1.1.1.1'), 'a', 3, 1000, t + 5000)).toBe(true)
  })

  it('solo acepta endpoints de servicios push conocidos', () => {
    expect(isPushServiceUrl('https://fcm.googleapis.com/fcm/send/abc')).toBe(true)
    expect(isPushServiceUrl('https://updates.push.services.mozilla.com/wpush/v2/x')).toBe(true)
    expect(isPushServiceUrl('https://web.push.apple.com/x')).toBe(true)
    expect(isPushServiceUrl('https://169.254.169.254/latest')).toBe(false)
    expect(isPushServiceUrl('https://evil.example.com/fcm.googleapis.com')).toBe(false)
    expect(isPushServiceUrl('http://fcm.googleapis.com/x')).toBe(false)
  })

  it('en producción (no demo) no se permite operar sin cobro', () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(allowsUnpaidMode()).toBe(false)
    vi.stubEnv('NODE_ENV', 'development')
    expect(allowsUnpaidMode()).toBe(true)
  })
})
