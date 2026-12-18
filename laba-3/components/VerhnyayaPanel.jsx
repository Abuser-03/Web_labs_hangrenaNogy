import Link from 'next/link'
import { auth } from '@/auth'
import KnopkaVyiti from '@/components/KnopkaVyiti'
import { nazvanieRoli, ROL } from '@/lib/prava'

export default async function VerhnyayaPanel() {
  const sessiya = await auth()
  const polzovatel = sessiya?.user || null

  return (
    <nav className="navbar navbar-expand navbar-dark bg-primary shadow-sm sticky-top">
      <div className="container">
        <Link
          href="/korziny"
          className="navbar-brand d-flex align-items-center gap-2"
        >
          <i className="bi bi-cart3"></i>
          Корзины
        </Link>

        <div className="navbar-nav ms-auto align-items-center gap-2">
          <Link href="/korziny" className="nav-link">
            <i className="bi bi-list-ul me-1"></i>
            <span className="d-none d-sm-inline">Список</span>
          </Link>

          {polzovatel ? (
            <>
              <Link href="/korziny/dobavit" className="btn btn-success btn-sm">
                <i className="bi bi-plus-lg me-1"></i>
                Добавить
              </Link>

              <span className="navbar-text text-white d-none d-lg-inline">
                {polzovatel.name}
              </span>

              <span
                className={`badge ${
                  polzovatel.role === ROL.ADMIN
                    ? 'text-bg-warning'
                    : 'text-bg-light'
                }`}
              >
                {nazvanieRoli(polzovatel.role)}
              </span>

              <KnopkaVyiti />
            </>
          ) : (
            <Link href="/vhod" className="btn btn-light btn-sm">
              <i className="bi bi-box-arrow-in-right me-1"></i>
              Войти
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
