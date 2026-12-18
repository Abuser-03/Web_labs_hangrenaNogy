'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTransition } from 'react'

export default function FiltrPoPolzovatelu({ polzovateli, userId }) {
  const router = useRouter()
  const pathname = usePathname()
  const [idetPerehod, startPerehod] = useTransition()

  function izmenitPolzovatelya(event) {
    const novyyUserId = event.target.value
    const adres = novyyUserId
      ? `${pathname}?userId=${novyyUserId}`
      : pathname

    startPerehod(() => {
      router.push(adres)
    })
  }

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <div className="row g-3 align-items-end">
          <div className="col-md-5">
            <label className="form-label">
              <i className="bi bi-funnel me-1"></i>
              Фильтр по пользователю
            </label>
            <select
              className="form-select"
              value={userId}
              onChange={izmenitPolzovatelya}
              disabled={idetPerehod}
            >
              <option value="">Все пользователи</option>
              {userId &&
                !polzovateli.some(
                  (chelovek) => String(chelovek.id) === String(userId),
                ) && <option value={userId}>Пользователь {userId}</option>}
              {polzovateli.map((chelovek) => (
                <option key={chelovek.id} value={chelovek.id}>
                  {chelovek.firstName} {chelovek.lastName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-7 d-flex gap-2 justify-content-md-end align-items-center">
            {idetPerehod && (
              <span className="text-muted small">
                <span className="spinner-border spinner-border-sm me-2"></span>
                Загружаем...
              </span>
            )}

            {userId && (
              <Link href="/korziny" className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-x-lg me-1"></i>
                Сбросить
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
