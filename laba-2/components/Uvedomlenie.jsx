'use client'

import { useEffect } from 'react'
import { useKorzinyStore } from '@/lib/store'

export default function Uvedomlenie() {
  const uvedomlenie = useKorzinyStore((state) => state.uvedomlenie)
  const skrytUvedomlenie = useKorzinyStore((state) => state.skrytUvedomlenie)

  useEffect(() => {
    if (!uvedomlenie) {
      return
    }

    const taymer = setTimeout(() => {
      skrytUvedomlenie()
    }, 3500)

    return () => clearTimeout(taymer)
  }, [uvedomlenie, skrytUvedomlenie])

  if (!uvedomlenie) {
    return null
  }

  return (
    <div className="position-fixed bottom-0 end-0 m-3" style={{ zIndex: 1080 }}>
      <div
        className={`alert alert-${uvedomlenie.tip} shadow d-flex align-items-center gap-2 mb-0`}
        role="alert"
      >
        <i
          className={`bi ${
            uvedomlenie.tip === 'danger'
              ? 'bi-exclamation-triangle'
              : 'bi-check-circle'
          }`}
        ></i>
        <span>{uvedomlenie.text}</span>
        <button
          type="button"
          className="btn-close ms-2"
          aria-label="Закрыть"
          onClick={skrytUvedomlenie}
        ></button>
      </div>
    </div>
  )
}
