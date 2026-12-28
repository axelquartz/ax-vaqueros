import { NOMBRE } from '@/lib/negocio'
import { MerchantPanel } from '@/components/merchant/MerchantPanel'
import { PerformanceDashboard } from '@/components/merchant/PerformanceDashboard'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { StorePauseToggle } from '@/components/merchant/StorePauseToggle'
import { ReviewsPanel } from '@/components/merchant/ReviewsPanel'
import { RefundsPanel } from '@/components/merchant/RefundsPanel'
import { PushToggle } from '@/components/PushToggle'
import { AdminHeader } from './AdminHeader'
import { IS_DEMO } from '@/lib/demo'
import { FUNCIONES_NUEVAS } from '@/lib/funciones'
import { ResumenSemanal } from '@/components/merchant/ResumenSemanal'

export const metadata = { title: `Admin — ${NOMBRE}`, robots: { index: false } }

export default function AdminPage() {
  // El acceso se valida en src/proxy.ts antes de llegar aquí
  const online = isSupabaseConfigured()

  return (
    <div className="min-h-screen">
      <AdminHeader online={online} />
      {!online && (
        <p className="max-w-6xl mx-auto px-4 mt-4 text-warning text-xs">
          {IS_DEMO
            ? 'Demo: pedidos de ejemplo guardados solo en este navegador. Haz un pedido como cliente y aparece aquí.'
            : 'Modo demo: sin Supabase, el panel no pide acceso y usa pedidos de ejemplo guardados en este navegador.'}
        </p>
      )}
      {online && <RefundsPanel />}
      <MerchantPanel toolbar={online ? <><StorePauseToggle /><PushToggle mode="staff" /></> : undefined} />
      {FUNCIONES_NUEVAS && <ResumenSemanal />}
      <PerformanceDashboard />
      {online && <ReviewsPanel />}
    </div>
  )
}
