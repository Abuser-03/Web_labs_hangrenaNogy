import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './globals.css'

import VerhnyayaPanel from '@/components/VerhnyayaPanel'
import Uvedomlenie from '@/components/Uvedomlenie'

export const metadata = {
  title: 'Корзины — DummyJSON',
  description:
    'Лаба 3: Next.js App Router, Zod, Auth.js, роли, Zustand и Bootstrap',
}

export default function KorenLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <VerhnyayaPanel />
        <main>{children}</main>
        <Uvedomlenie />
      </body>
    </html>
  )
}
