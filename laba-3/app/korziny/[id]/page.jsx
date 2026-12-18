import { notFound } from 'next/navigation'
import DetaliKorziny from '@/components/DetaliKorziny'
import { poluchitPolzovatelya } from '@/lib/dostup'
import { poluchitKorzinu } from '@/lib/korziny'

export default async function StranicaKorziny({ params }) {
  const { id } = await params

  if (!/^\d+$/.test(id)) {
    notFound()
  }

  const [korzina, polzovatel] = await Promise.all([
    poluchitKorzinu(id),
    poluchitPolzovatelya(),
  ])

  return (
    <div className="container py-4">
      <DetaliKorziny
        serverKorzina={korzina}
        id={id}
        rol={polzovatel?.role || null}
      />
    </div>
  )
}
