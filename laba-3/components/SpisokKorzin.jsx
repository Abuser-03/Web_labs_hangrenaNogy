'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import KnopkaUdalit from '@/components/KnopkaUdalit'
import { mozhetUdaljat } from '@/lib/prava'
import {
  primenitLokalnye,
  useKorzinyStore,
} from '@/lib/store'

function dengi(chislo) {
  return `${Number(chislo || 0).toFixed(2)} ₽`
}

function kolichestvoTovarov(korzina) {
  return (
    korzina.totalQuantity ??
    (korzina.products || []).reduce(
      (summa, tovar) => summa + Number(tovar.quantity || 0),
      0,
    )
  )
}

function KartochkaKorziny({ korzina, mozhnoUdaljat }) {
  const tovary = korzina.products || []

  return (
    <div className="card h-100 shadow-sm kartochka-korziny">
      <div className="card-header bg-white d-flex justify-content-between align-items-center">
        <span className="fw-semibold">Корзина #{korzina.id}</span>
        <span className="badge text-bg-secondary">
          <i className="bi bi-person me-1"></i>
          Пользователь {korzina.userId}
        </span>
      </div>

      <div className="card-body">
        {tovary.length > 0 ? (
          <div className="d-flex flex-wrap gap-1 mb-3">
            {tovary.slice(0, 3).map((tovar) => (
              <span
                key={tovar.id}
                className="badge text-bg-light border text-truncate"
                style={{ maxWidth: '100%' }}
              >
                {tovar.title}
              </span>
            ))}
            {tovary.length > 3 && (
              <span className="badge text-bg-light border">
                +{tovary.length - 3}
              </span>
            )}
          </div>
        ) : (
          <p className="text-muted small mb-3">В корзине нет товаров</p>
        )}

        <div className="row text-center g-2">
          <div className="col-4">
            <div className="small text-muted">Товаров</div>
            <div className="fw-bold">{korzina.totalProducts ?? tovary.length}</div>
          </div>
          <div className="col-4">
            <div className="small text-muted">Кол-во</div>
            <div className="fw-bold">{kolichestvoTovarov(korzina)}</div>
          </div>
          <div className="col-4">
            <div className="small text-muted">Сумма</div>
            <div className="fw-bold text-success">{dengi(korzina.total)}</div>
          </div>
        </div>
      </div>

      <div className="card-footer bg-white d-flex gap-2">
        <Link
          href={`/korziny/${korzina.id}`}
          className="btn btn-sm btn-outline-primary flex-grow-1"
        >
          <i className="bi bi-eye me-1"></i>
          Подробнее
        </Link>
        {mozhnoUdaljat && (
          <KnopkaUdalit
            id={korzina.id}
            className="btn btn-sm btn-outline-danger"
          />
        )}
      </div>
    </div>
  )
}

function StrokaTablitsy({ korzina, mozhnoUdaljat }) {
  return (
    <tr>
      <td className="ps-3 text-muted">{korzina.id}</td>
      <td>
        <span className="badge text-bg-secondary">
          <i className="bi bi-person me-1"></i>
          {korzina.userId}
        </span>
      </td>
      <td>{korzina.totalProducts ?? (korzina.products || []).length}</td>
      <td>{kolichestvoTovarov(korzina)}</td>
      <td className="fw-bold text-success">{dengi(korzina.total)}</td>
      <td className="text-end pe-3">
        <div className="d-flex justify-content-end gap-2">
          <Link
            href={`/korziny/${korzina.id}`}
            className="btn btn-sm btn-outline-primary"
          >
            <i className="bi bi-eye me-1"></i>
            Открыть
          </Link>
          {mozhnoUdaljat && (
            <KnopkaUdalit
              id={korzina.id}
              className="btn btn-sm btn-outline-danger"
            />
          )}
        </div>
      </td>
    </tr>
  )
}

export default function SpisokKorzin({
  nachalnyeKorziny,
  total,
  userId,
  rol,
}) {
  const [serverKorziny, setServerKorziny] = useState(nachalnyeKorziny)
  const [skip, setSkip] = useState(nachalnyeKorziny.length)
  const [estEshche, setEstEshche] = useState(
    nachalnyeKorziny.length < total,
  )
  const [zagruzka, setZagruzka] = useState(false)
  const [oshibka, setOshibka] = useState('')

  const rezhim = useKorzinyStore((state) => state.rezhim)
  const setRezhim = useKorzinyStore((state) => state.setRezhim)
  const dobavlennye = useKorzinyStore((state) => state.dobavlennye)
  const izmenennye = useKorzinyStore((state) => state.izmenennye)
  const udalennyeId = useKorzinyStore((state) => state.udalennyeId)
  const mozhnoUdaljat = mozhetUdaljat(rol)

  useEffect(() => {
    setServerKorziny(nachalnyeKorziny)
    setSkip(nachalnyeKorziny.length)
    setEstEshche(nachalnyeKorziny.length < total)
    setOshibka('')
  }, [nachalnyeKorziny, total])

  const vseKorziny = primenitLokalnye(
    serverKorziny,
    dobavlennye,
    izmenennye,
    udalennyeId,
  )

  const pokazat = userId
    ? vseKorziny.filter((k) => String(k.userId) === String(userId))
    : vseKorziny

  async function zagruzitEshche() {
    if (zagruzka || !estEshche) {
      return
    }

    setZagruzka(true)
    setOshibka('')

    try {
      const parametry = new URLSearchParams({
        limit: '6',
        skip: String(skip),
      })

      if (userId) {
        parametry.set('userId', userId)
      }

      const otvet = await fetch(`/api/korziny?${parametry.toString()}`)

      if (!otvet.ok) {
        throw new Error('Ошибка загрузки')
      }

      const dannye = await otvet.json()

      setServerKorziny((starye) => {
        const estId = new Set(starye.map((k) => String(k.id)))
        const novye = dannye.carts.filter((k) => !estId.has(String(k.id)))
        return [...starye, ...novye]
      })

      const novyySkip = skip + dannye.carts.length
      setSkip(novyySkip)
      setEstEshche(
        dannye.carts.length > 0 && novyySkip < Number(dannye.total),
      )
    } catch {
      setOshibka('Не удалось загрузить ещё корзины')
    } finally {
      setZagruzka(false)
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="text-muted">
          Показано: <strong>{pokazat.length}</strong>
          {total > pokazat.length && <> из {total}</>}
        </div>

        <div className="btn-group btn-group-sm" role="group">
          <button
            type="button"
            className={`btn ${
              rezhim === 'kartochki'
                ? 'btn-primary'
                : 'btn-outline-primary'
            }`}
            onClick={() => setRezhim('kartochki')}
          >
            <i className="bi bi-grid me-1"></i>
            Карточки
          </button>
          <button
            type="button"
            className={`btn ${
              rezhim === 'tablitsa'
                ? 'btn-primary'
                : 'btn-outline-primary'
            }`}
            onClick={() => setRezhim('tablitsa')}
          >
            <i className="bi bi-table me-1"></i>
            Таблица
          </button>
        </div>
      </div>

      {oshibka && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>
            <i className="bi bi-exclamation-triangle me-2"></i>
            {oshibka}
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={zagruzitEshche}
          >
            Повторить
          </button>
        </div>
      )}

      {pokazat.length === 0 ? (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <i className="bi bi-cart-x display-4 text-muted"></i>
            <h2 className="h5 mt-3">Корзин не найдено</h2>
            <p className="text-muted">
              Попробуй выбрать другого пользователя или добавь новую корзину.
            </p>
            <Link href="/korziny/dobavit" className="btn btn-success">
              <i className="bi bi-plus-lg me-1"></i>
              Добавить корзину
            </Link>
          </div>
        </div>
      ) : rezhim === 'kartochki' ? (
        <div className="row g-3">
          {pokazat.map((korzina) => (
            <div className="col-md-6 col-xl-4" key={korzina.id}>
              <KartochkaKorziny
                korzina={korzina}
                mozhnoUdaljat={mozhnoUdaljat}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="card shadow-sm overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-3">№</th>
                  <th>Пользователь</th>
                  <th>Товаров</th>
                  <th>Кол-во</th>
                  <th>Сумма</th>
                  <th className="text-end pe-3">Действия</th>
                </tr>
              </thead>
              <tbody>
                {pokazat.map((korzina) => (
                  <StrokaTablitsy
                    korzina={korzina}
                    mozhnoUdaljat={mozhnoUdaljat}
                    key={korzina.id}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {estEshche && (
        <div className="text-center mt-4">
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={zagruzitEshche}
            disabled={zagruzka}
          >
            {zagruzka ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Загружаем...
              </>
            ) : (
              <>
                <i className="bi bi-arrow-down-circle me-1"></i>
                Загрузить ещё
              </>
            )}
          </button>
        </div>
      )}

      {!estEshche && pokazat.length > 0 && (
        <p className="text-center text-muted mt-4 mb-0">
          Это все корзины по текущему фильтру
        </p>
      )}
    </div>
  )
}
