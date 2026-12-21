import { KitLanzamiento } from '@/components/merchant/KitLanzamiento'
import { AdminHeader } from '../AdminHeader'
import business from '@/data/business.json'

export const metadata = { title: `Kit de lanzamiento — ${business.name}`, robots: { index: false } }

export default function AdminKitPage() {
  return (
    <div className="min-h-screen">
      <AdminHeader />
      <KitLanzamiento />
    </div>
  )
}
