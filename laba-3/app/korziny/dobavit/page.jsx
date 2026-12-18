import Link from 'next/link'
import FormaKorziny from '@/components/FormaKorziny'
import { trebuetsyaPolzovatel } from '@/lib/dostup'
import { poluchitPolzovatelej, poluchitProdukty } from '@/lib/korziny'

export const metadata = {
  title: 'Добавить корзину',
}

export default async function StranicaDobavleniya() {
  await trebuetsyaPolzovatel('/korziny/dobavit')

  const [polzovateli, produkty] = await Promise.all([
    poluchitPolzovatelej(),
    poluchitProdukty(),
  ])

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/korziny">Корзины</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Добавить
          </li>
        </ol>
      </nav>

      <FormaKorziny
        rezhim="dobavit"
        polzovateli={polzovateli}
        produkty={produkty}
      />
    </div>
  )
}
