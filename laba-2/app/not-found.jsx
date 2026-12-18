import Link from 'next/link'

export default function NeNajdeno() {
  return (
    <div className="container py-5">
      <div className="card shadow-sm">
        <div className="card-body text-center py-5">
          <i className="bi bi-search display-4 text-muted"></i>
          <h1 className="h4 mt-3">Страница не найдена</h1>
          <p className="text-muted">
            Такого адреса нет. Вернись к списку корзин.
          </p>
          <Link href="/korziny" className="btn btn-primary">
            К списку корзин
          </Link>
        </div>
      </div>
    </div>
  )
}
