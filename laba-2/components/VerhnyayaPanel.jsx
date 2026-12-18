import Link from 'next/link'

export default function VerhnyayaPanel() {
  return (
    <nav className="navbar navbar-expand navbar-dark bg-primary shadow-sm sticky-top">
      <div className="container">
        <Link href="/korziny" className="navbar-brand d-flex align-items-center gap-2">
          <i className="bi bi-cart3"></i>
          Корзины
        </Link>

        <div className="navbar-nav ms-auto align-items-center gap-2">
          <Link href="/korziny" className="nav-link">
            <i className="bi bi-list-ul me-1"></i>
            Список
          </Link>
          <Link href="/korziny/dobavit" className="btn btn-success btn-sm">
            <i className="bi bi-plus-lg me-1"></i>
            Добавить
          </Link>
        </div>
      </div>
    </nav>
  )
}
