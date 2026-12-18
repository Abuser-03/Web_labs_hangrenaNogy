'use client'

import Link from 'next/link'
import KnopkaUdalit from '@/components/KnopkaUdalit'
import { mozhetRedaktirovat, mozhetUdaljat } from '@/lib/prava'
import {
  najtiLokalnuyu,
  useKorzinyStore,
} from '@/lib/store'

function dengi(chislo) {
  return `${Number(chislo || 0).toFixed(2)} ₽`
}

export default function DetaliKorziny({ serverKorzina, id, rol }) {
  const dobavlennye = useKorzinyStore((state) => state.dobavlennye)
  const izmenennye = useKorzinyStore((state) => state.izmenennye)
  const udalennyeId = useKorzinyStore((state) => state.udalennyeId)

  const mozhnoRedaktirovat = mozhetRedaktirovat(rol)
  const mozhnoUdaljat = mozhetUdaljat(rol)

  const lokalnaya = najtiLokalnuyu({ dobavlennye, izmenennye }, id)
  const udalena = udalennyeId.some((nomer) => Number(nomer) === Number(id))
  const korzina = udalena ? null : lokalnaya || serverKorzina

  if (!korzina) {
    return (
      <div className="card shadow-sm">
        <div className="card-body text-center py-5">
          <i className="bi bi-cart-x display-4 text-muted"></i>
          <h1 className="h4 mt-3">Корзина не найдена</h1>
          <p className="text-muted">
            Такой корзины нет в DummyJSON или она была удалена.
          </p>
          <Link href="/korziny" className="btn btn-primary">
            Вернуться к списку
          </Link>
        </div>
      </div>
    )
  }

  const tovary = korzina.products || []
  const vsegoTovarov = korzina.totalProducts ?? tovary.length
  const vsegoKolichestva =
    korzina.totalQuantity ??
    tovary.reduce(
      (summa, tovar) => summa + Number(tovar.quantity || 0),
      0,
    )

  return (
    <div>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/korziny">Корзины</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Корзина #{korzina.id}
          </li>
        </ol>
      </nav>

      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <h1 className="h3 mb-2">
            <i className="bi bi-cart3 me-2"></i>
            Корзина #{korzina.id}
          </h1>
          <div className="d-flex flex-wrap gap-2">
            <span className="badge text-bg-secondary">
              <i className="bi bi-person me-1"></i>
              Пользователь {korzina.userId}
            </span>
            {lokalnaya && (
              <span className="badge text-bg-warning">
                <i className="bi bi-pencil me-1"></i>
                Локальные изменения
              </span>
            )}
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {mozhnoRedaktirovat ? (
            <Link
              href={`/korziny/${korzina.id}/izmenit`}
              className="btn btn-warning"
            >
              <i className="bi bi-pencil-square me-1"></i>
              Изменить
            </Link>
          ) : (
            <Link
              href={`/vhod?callbackUrl=${encodeURIComponent(
                `/korziny/${korzina.id}`,
              )}`}
              className="btn btn-outline-primary"
            >
              <i className="bi bi-box-arrow-in-right me-1"></i>
              Войти, чтобы изменить
            </Link>
          )}

          {mozhnoUdaljat && (
            <KnopkaUdalit
              id={korzina.id}
              perehoditNaSpisok
              className="btn btn-danger"
            />
          )}
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card text-bg-primary h-100 shadow-sm">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <div className="small opacity-75">Товаров</div>
                <div className="display-6 fw-bold">{vsegoTovarov}</div>
              </div>
              <i className="bi bi-box-seam display-5 opacity-50"></i>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card text-bg-dark h-100 shadow-sm">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <div className="small opacity-75">Количество</div>
                <div className="display-6 fw-bold">{vsegoKolichestva} шт.</div>
              </div>
              <i className="bi bi-123 display-5 opacity-50"></i>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card text-bg-success h-100 shadow-sm">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <div className="small opacity-75">Сумма</div>
                <div className="display-6 fw-bold">{dengi(korzina.total)}</div>
              </div>
              <i className="bi bi-cash-coin display-5 opacity-50"></i>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm overflow-hidden">
        <div className="card-header bg-white py-3">
          <h2 className="h5 mb-0">
            <i className="bi bi-list-ul me-2"></i>
            Товары в корзине
          </h2>
        </div>

        {tovary.length === 0 ? (
          <div className="card-body text-center py-5 text-muted">
            В этой корзине нет товаров.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-3">Товар</th>
                  <th>Цена</th>
                  <th>Количество</th>
                  <th className="text-end pe-3">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {tovary.map((tovar) => (
                  <tr key={tovar.id}>
                    <td className="ps-3">
                      <div className="d-flex align-items-center gap-2">
                        {tovar.thumbnail ? (
                          <img
                            src={tovar.thumbnail}
                            alt={tovar.title}
                            className="kartinka-tovara"
                          />
                        ) : (
                          <span className="kartinka-tovara bg-light d-inline-flex align-items-center justify-content-center">
                            <i className="bi bi-box text-muted"></i>
                          </span>
                        )}
                        <span className="fw-semibold">{tovar.title}</span>
                      </div>
                    </td>
                    <td>{dengi(tovar.price)}</td>
                    <td>
                      <span className="badge text-bg-info">
                        {tovar.quantity} шт.
                      </span>
                    </td>
                    <td className="text-end pe-3 fw-semibold">
                      {dengi(
                        tovar.total ??
                          Number(tovar.price) * Number(tovar.quantity),
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan="3" className="text-end ps-3">
                    Итого:
                  </th>
                  <th className="text-end pe-3 text-success">
                    {dengi(korzina.total)}
                  </th>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <div className="mt-3">
        <Link href="/korziny" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-1"></i>
          Назад к списку
        </Link>
      </div>
    </div>
  )
}
