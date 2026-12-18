'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { udalitKorzinuDejstvie } from '@/app/dejstviya'
import { useKorzinyStore } from '@/lib/store'

export default function KnopkaUdalit({
  id,
  perehoditNaSpisok = false,
  className = 'btn btn-outline-danger',
}) {
  const router = useRouter()
  const dobavlennye = useKorzinyStore((state) => state.dobavlennye)
  const udalitLokalno = useKorzinyStore((state) => state.udalitLokalno)
  const pokazatUvedomlenie = useKorzinyStore(
    (state) => state.pokazatUvedomlenie,
  )

  const [otpravka, setOtpravka] = useState(false)

  async function udalit() {
    if (!window.confirm('Точно удалить эту корзину?')) {
      return
    }

    const lokalnaya = dobavlennye.some((k) => Number(k.id) === Number(id))

    if (lokalnaya) {
      udalitLokalno(id)
      pokazatUvedomlenie('Локальная корзина удалена')

      if (perehoditNaSpisok) {
        router.push('/korziny')
      }

      return
    }

    setOtpravka(true)

    try {
      const rezultat = await udalitKorzinuDejstvie(id)

      if (!rezultat.ok) {
        pokazatUvedomlenie(rezultat.oshibka, 'danger')
        return
      }

      udalitLokalno(id)
      pokazatUvedomlenie('Корзина удалена')

      if (perehoditNaSpisok) {
        router.push('/korziny')
      }
    } catch {
      pokazatUvedomlenie('Не удалось удалить корзину', 'danger')
    } finally {
      setOtpravka(false)
    }
  }

  return (
    <button
      type="button"
      className={className}
      onClick={udalit}
      disabled={otpravka}
    >
      {otpravka ? (
        <>
          <span className="spinner-border spinner-border-sm me-1"></span>
          Удаляем...
        </>
      ) : (
        <>
          <i className="bi bi-trash me-1"></i>
          Удалить
        </>
      )}
    </button>
  )
}
