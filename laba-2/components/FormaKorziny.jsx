'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  dobavitKorzinuDejstvie,
  izmenitKorzinuDejstvie,
} from '@/app/dejstviya'
import {
  najtiLokalnuyu,
  useKorzinyStore,
} from '@/lib/store'

function dengi(chislo) {
  return `${Number(chislo || 0).toFixed(2)} ₽`
}

function normalizovatTovary(tovary) {
  return (tovary || []).map((tovar) => ({
    id: tovar.id,
    title: tovar.title,
    price: Number(tovar.price),
    quantity: Number(tovar.quantity),
  }))
}

export default function FormaKorziny({
  rezhim = 'dobavit',
  id,
  korzina = null,
  polzovateli,
  produkty,
}) {
  const router = useRouter()

  const dobavlennye = useKorzinyStore((state) => state.dobavlennye)
  const izmenennye = useKorzinyStore((state) => state.izmenennye)
  const sohranitLokalno = useKorzinyStore((state) => state.sohranitLokalno)
  const pokazatUvedomlenie = useKorzinyStore(
    (state) => state.pokazatUvedomlenie,
  )

  const lokalnaya = najtiLokalnuyu({ dobavlennye, izmenennye }, id)
  const ishodnaya = lokalnaya || korzina
  const lokalnoDobavlena = dobavlennye.some(
    (k) => String(k.id) === String(id),
  )

  const [userId, setUserId] = useState(() =>
    String(ishodnaya?.userId ?? polzovateli[0]?.id ?? ''),
  )
  const [tovary, setTovary] = useState(() =>
    normalizovatTovary(ishodnaya?.products),
  )
  const [vybrannyjTovar, setVybrannyjTovar] = useState(
    String(produkty[0]?.id ?? ''),
  )
  const [novoeKolichestvo, setNovoeKolichestvo] = useState('1')
  const [oshibka, setOshibka] = useState('')
  const [otpravka, setOtpravka] = useState(false)

  useEffect(() => {
    if (ishodnaya) {
      setUserId(String(ishodnaya.userId))
      setTovary(normalizovatTovary(ishodnaya.products))
    }
  }, [ishodnaya])

  if (rezhim === 'izmenit' && !ishodnaya) {
    return (
      <div className="card shadow-sm">
        <div className="card-body text-center py-5">
          <i className="bi bi-cart-x display-4 text-muted"></i>
          <h1 className="h4 mt-3">Корзина не найдена</h1>
          <p className="text-muted">
            Возможно, она была удалена или такой записи нет в DummyJSON.
          </p>
          <Link href="/korziny" className="btn btn-primary">
            Вернуться к списку
          </Link>
        </div>
      </div>
    )
  }

  function dobavitTovar() {
    const tovar = produkty.find(
      (p) => String(p.id) === String(vybrannyjTovar),
    )
    const kolichestvo = Number(novoeKolichestvo)

    if (!tovar) {
      setOshibka('Выбери товар')
      return
    }

    if (!Number.isInteger(kolichestvo) || kolichestvo <= 0) {
      setOshibka('Количество должно быть больше нуля')
      return
    }

    setOshibka('')
    setTovary((starye) => {
      const est = starye.find((p) => String(p.id) === String(tovar.id))

      if (est) {
        return starye.map((p) =>
          String(p.id) === String(tovar.id)
            ? { ...p, quantity: Number(p.quantity) + kolichestvo }
            : p,
        )
      }

      return [
        ...starye,
        {
          id: tovar.id,
          title: tovar.title,
          price: Number(tovar.price),
          quantity: kolichestvo,
        },
      ]
    })
    setNovoeKolichestvo('1')
  }

  function izmenitKolichestvo(idTovara, znachenie) {
    setTovary((starye) =>
      starye.map((tovar) =>
        String(tovar.id) === String(idTovara)
          ? { ...tovar, quantity: znachenie }
          : tovar,
      ),
    )
  }

  function udalitTovar(idTovara) {
    setTovary((starye) =>
      starye.filter((tovar) => String(tovar.id) !== String(idTovara)),
    )
  }

  function sobratLokalnuyu() {
    const normalnyeTovary = tovary.map((tovar) => ({
      ...tovar,
      quantity: Number(tovar.quantity),
      total: Number(tovar.price) * Number(tovar.quantity),
    }))

    return {
      ...(ishodnaya || {}),
      id: Number(ishodnaya?.id || id),
      userId: Number(userId),
      products: normalnyeTovary,
      total: normalnyeTovary.reduce(
        (summa, tovar) => summa + tovar.total,
        0,
      ),
      discountedTotal: normalnyeTovary.reduce(
        (summa, tovar) => summa + tovar.total,
        0,
      ),
      totalProducts: normalnyeTovary.length,
      totalQuantity: normalnyeTovary.reduce(
        (summa, tovar) => summa + tovar.quantity,
        0,
      ),
    }
  }

  async function otpravit(event) {
    event.preventDefault()
    setOshibka('')

    if (!userId) {
      setOshibka('Выбери пользователя')
      return
    }

    if (tovary.length === 0) {
      setOshibka('Добавь хотя бы один товар')
      return
    }

    if (tovary.some((tovar) => Number(tovar.quantity) <= 0)) {
      setOshibka('Количество у всех товаров должно быть больше нуля')
      return
    }

    const dannye = {
      userId: Number(userId),
      products: tovary.map((tovar) => ({
        id: Number(tovar.id),
        quantity: Number(tovar.quantity),
      })),
    }

    setOtpravka(true)

    try {
      if (rezhim === 'izmenit') {
        if (lokalnoDobavlena) {
          sohranitLokalno(sobratLokalnuyu(), true)
          pokazatUvedomlenie('Локальная корзина изменена')
          router.push('/korziny')
          return
        }

        const rezultat = await izmenitKorzinuDejstvie(ishodnaya.id, dannye)

        if (!rezultat.ok) {
          setOshibka(rezultat.oshibka)
          return
        }

        sohranitLokalno(rezultat.korzina)
        pokazatUvedomlenie('Корзина изменена')
        router.push('/korziny')
        return
      }

      const rezultat = await dobavitKorzinuDejstvie(dannye)

      if (!rezultat.ok) {
        setOshibka(rezultat.oshibka)
        return
      }

      sohranitLokalno(rezultat.korzina, true)
      pokazatUvedomlenie('Корзина добавлена')
      router.push('/korziny')
    } catch {
      setOshibka('Что-то сломалось. Попробуй ещё раз')
    } finally {
      setOtpravka(false)
    }
  }

  const predvaritelnayaSumma = tovary.reduce(
    (summa, tovar) =>
      summa + Number(tovar.price) * Number(tovar.quantity || 0),
    0,
  )

  return (
    <form onSubmit={otpravit} className="card shadow-sm">
      <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
        <h1 className="h4 mb-0">
          <i
            className={`bi ${
              rezhim === 'izmenit' ? 'bi-pencil-square' : 'bi-plus-circle'
            } me-2`}
          ></i>
          {rezhim === 'izmenit' ? 'Изменить корзину' : 'Добавить корзину'}
        </h1>

        <span
          className={`badge ${
            rezhim === 'izmenit' ? 'text-bg-warning' : 'text-bg-success'
          }`}
        >
          {rezhim === 'izmenit'
            ? lokalnoDobavlena
              ? 'Локальная запись'
              : `Запись №${ishodnaya.id}`
            : 'Новая запись'}
        </span>
      </div>

      <div className="card-body">
        {oshibka && (
          <div className="alert alert-danger py-2">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {oshibka}
          </div>
        )}

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <label className="form-label">Пользователь</label>
            <select
              className="form-select"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
            >
              {!polzovateli.some(
                (chelovek) => String(chelovek.id) === String(userId),
              ) &&
                userId && (
                  <option value={userId}>Пользователь {userId}</option>
                )}

              {polzovateli.map((chelovek) => (
                <option key={chelovek.id} value={chelovek.id}>
                  {chelovek.firstName} {chelovek.lastName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-8">
            <label className="form-label">Добавить товар</label>
            <div className="row g-2">
              <div className="col-12 col-lg-7">
                <select
                  className="form-select"
                  value={vybrannyjTovar}
                  onChange={(event) => setVybrannyjTovar(event.target.value)}
                >
                  {produkty.map((tovar) => (
                    <option key={tovar.id} value={tovar.id}>
                      {tovar.title} — {tovar.price} ₽
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-lg-2">
                <input
                  type="number"
                  className="form-control"
                  min="1"
                  value={novoeKolichestvo}
                  onChange={(event) => setNovoeKolichestvo(event.target.value)}
                  aria-label="Количество нового товара"
                />
              </div>

              <div className="col-6 col-lg-3">
                <button
                  type="button"
                  className="btn btn-outline-primary w-100"
                  onClick={dobavitTovar}
                >
                  <i className="bi bi-plus-lg me-1"></i>
                  Добавить
                </button>
              </div>
            </div>
          </div>
        </div>

        <h2 className="h6">
          <i className="bi bi-box-seam me-1"></i>
          Товары в корзине
        </h2>

        {tovary.length === 0 ? (
          <div className="alert alert-light border">
            Пока пусто. Выбери товар выше и нажми «Добавить».
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered align-middle">
              <thead className="table-light">
                <tr>
                  <th>Товар</th>
                  <th>Цена</th>
                  <th style={{ width: 130 }}>Количество</th>
                  <th>Сумма</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tovary.map((tovar) => (
                  <tr key={tovar.id}>
                    <td>{tovar.title}</td>
                    <td>{dengi(tovar.price)}</td>
                    <td>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        min="1"
                        value={tovar.quantity}
                        onChange={(event) =>
                          izmenitKolichestvo(tovar.id, event.target.value)
                        }
                      />
                    </td>
                    <td className="fw-semibold">
                      {dengi(
                        Number(tovar.price) * Number(tovar.quantity || 0),
                      )}
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => udalitTovar(tovar.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan="3" className="text-end">
                    Итого:
                  </th>
                  <th colSpan="2" className="text-success">
                    {dengi(predvaritelnayaSumma)}
                  </th>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <div className="card-footer bg-white py-3">
        <button
          type="submit"
          className="btn btn-success me-2"
          disabled={otpravka}
        >
          {otpravka ? (
            <>
              <span className="spinner-border spinner-border-sm me-2"></span>
              Сохраняем...
            </>
          ) : (
            <>
              <i
                className={`bi ${
                  rezhim === 'izmenit' ? 'bi-check-lg' : 'bi-plus-lg'
                } me-1`}
              ></i>
              {rezhim === 'izmenit' ? 'Сохранить' : 'Создать корзину'}
            </>
          )}
        </button>

        <Link href="/korziny" className="btn btn-outline-secondary">
          <i className="bi bi-x-lg me-1"></i>
          Отмена
        </Link>
      </div>
    </form>
  )
}
