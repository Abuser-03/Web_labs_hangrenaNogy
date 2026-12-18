'use client'

import { vyiti } from '@/app/dejstviya'
import { useKorzinyStore } from '@/lib/store'

export default function KnopkaVyiti() {
  const ochistitLokalnoe = useKorzinyStore((state) => state.ochistitLokalnoe)

  return (
    <form action={vyiti} onSubmit={() => ochistitLokalnoe()}>
      <button type="submit" className="btn btn-outline-light btn-sm">
        <i className="bi bi-box-arrow-right me-1"></i>
        Выйти
      </button>
    </form>
  )
}
