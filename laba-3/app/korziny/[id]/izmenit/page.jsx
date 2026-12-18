import Link from 'next/link'
import { notFound } from 'next/navigation'
import FormaKorziny from '@/components/FormaKorziny'
import { trebuetsyaPolzovatel } from '@/lib/dostup'
import {
  poluchitKorzinu,
  poluchitPolzovatelej,
  poluchitProdukty,
} from '@/lib/korziny'

export default async function StranicaIzmeneniya({ params }) {
  const { id } = await params

  if (!/^\d+$/.test(id)) {
    notFound()
  }

  await trebuetsyaPolzovatel(`/korziny/${id}/izmenit`)

  const [korzina, polzovateli, produkty] = await Promise.all([
    poluchitKorzinu(id),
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
          <li className="breadcrumb-item">
            <Link href={`/korziny/${id}`}>Корзина #{id}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Изменить
          </li>
        </ol>
      </nav>

      <FormaKorziny
        rezhim="izmenit"
        id={id}
        korzina={korzina}
        polzovateli={polzovateli}
        produkty={produkty}
      />
    </div>
  )
}
