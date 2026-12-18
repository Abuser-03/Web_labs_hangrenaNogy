import { notFound } from 'next/navigation'
import DetaliKorziny from '@/components/DetaliKorziny'
import { poluchitKorzinu } from '@/lib/korziny'

export default async function StranicaKorziny({ params }) {
  const { id } = await params

  if (!/^\d+$/.test(id)) {
    notFound()
  }

  const korzina = await poluchitKorzinu(id)

  return (
    <div className="container py-4">
      <DetaliKorziny serverKorzina={korzina} id={id} />
    </div>
  )
}
