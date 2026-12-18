'use client'

import { useEffect } from 'react'

export default function OshibkaKorzin({ error, reset }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container py-5">
      <div className="card shadow-sm">
        <div className="card-body text-center py-5">
          <i className="bi bi-cloud-slash display-4 text-danger"></i>
          <h1 className="h4 mt-3">Не удалось загрузить корзины</h1>
          <p className="text-muted">
            DummyJSON не ответил или вернул ошибку. Можно попробовать ещё раз.
          </p>
          <button type="button" className="btn btn-primary" onClick={reset}>
            <i className="bi bi-arrow-clockwise me-1"></i>
            Попробовать снова
          </button>
        </div>
      </div>
    </div>
  )
}
