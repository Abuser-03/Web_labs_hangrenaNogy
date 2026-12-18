'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  dobavitKorzinuDejstvie,
  izmenitKorzinuDejstvie,
} from '@/app/dejstviya'
import {
  shemaKorziny,
  shemaSpiskaTovarov,
  shemaTovara,
} from '@/lib/shemy'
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

function pustyeOshibki() {
  return {
    userId: '',
    products: '',
    poTovaram: {},
  }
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
  const [oshibkaDobavleniya, setOshibkaDobavleniya] = useState('')
  const [oshibki, setOshibki] = useState(pustyeOshibki)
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
    setOshibkaDobavleniya('')

    const tovar = produkty.find(
      (p) => String(p.id) === String(vybrannyjTovar),
    )

    if (!tovar) {
      setOshibkaDobavleniya('Выбери товар')
      return
    }

    const proverkaTovara = shemaTovara.safeParse({
      id: vybrannyjTovar,
      quantity: novoeKolichestvo,
    })

    if (!proverkaTovara.success) {
      setOshibkaDobavleniya(
        proverkaTovara.error.issues[0]?.message ||
          'Некорректное количество',
      )
      return
    }

    const kolichestvo = proverkaTovara.data.quantity
    const est = tovary.find((p) => String(p.id) === String(tovar.id))

    const kandidat = est
      ? tovary.map((p) =>
          String(p.id) === String(tovar.id)
            ? { ...p, quantity: Number(p.quantity) + kolichestvo }
            : p,
        )
      : [
          ...tovary,
          {
            id: tovar.id,
            title: tovar.title,
            price: Number(tovar.price),
            quantity: kolichestvo,
          },
        ]

    const proverkaSpiska = shemaSpiskaTovarov.safeParse(
      kandidat.map((p) => ({ id: p.id, quantity: p.quantity })),
    )

    if (!proverkaSpiska.success) {
      setOshibkaDobavleniya(
        proverkaSpiska.error.issues[0]?.message ||
          'Нельзя добавить этот товар',
      )
      return
    }

    setTovary(kandidat)
    setNovoeKolichestvo('1')
    setOshibki((starye) => ({
      ...starye,
      products: '',
      poTovaram: {},
    }))
  }

  function izmenitKolichestvo(idTovara, znachenie) {
    setTovary((starye) =>
      starye.map((tovar) =>
        String(tovar.id) === String(idTovara)
          ? { ...tovar, quantity: znachenie }
          : tovar,
      ),
    )
    setOshibki((starye) => ({
      ...starye,
      products: '',
      poTovaram: { ...starye.poTovaram, [String(idTovara)]: '' },
    }))
  }

  function udalitTovar(idTovara) {
    setTovary((starye) =>
      starye.filter((tovar) => String(tovar.id) !== String(idTovara)),
    )
    setOshibki((starye) => ({
      ...starye,
      products: '',
      poTovaram: { ...starye.poTovaram, [String(idTovara)]: '' },
    }))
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
    setOshibkaDobavleniya('')

    const dannye = {
      userId,
      products: tovary.map((tovar) => ({
        id: tovar.id,
        quantity: tovar.quantity,
      })),
    }

    const proverka = shemaKorziny.safeParse(dannye)

    if (!proverka.success) {
      const novye = pustyeOshibki()

      for (const vopros of proverka.error.issues) {
        const [koren, index, pole] = vopros.path

        if (koren === 'userId') {
          novye.userId = vopros.message
        } else if (
          koren === 'products' &&
          typeof index === 'number' &&
          pole
        ) {
          const tovar = tovary[index]

          if (tovar) {
            novye.poTovaram[String(tovar.id)] = vopros.message
          } else {
            novye.products = vopros.message
          }
        } else if (koren === 'products') {
          novye.products = vopros.message
        }
      }

      setOshibki(novye)
      return
    }

    setOshibki(pustyeOshibki())
    const normalnyeDannye = proverka.data

    setOtpravka(true)

    try {
      if (rezhim === 'izmenit') {
        if (lokalnoDobavlena) {
          sohranitLokalno(sobratLokalnuyu(), true)
          pokazatUvedomlenie('Локальная корзина изменена')
          router.push('/korziny')
          return
        }

        const rezultat = await izmenitKorzinuDejstvie(
          ishodnaya.id,
          normalnyeDannye,
        )

        if (!rezultat.ok) {
          setOshibka(rezultat.oshibka)
          return
        }

        sohranitLokalno(rezultat.korzina)
        pokazatUvedomlenie('Корзина изменена')
        router.push('/korziny')
        return
      }

      const rezultat = await dobavitKorzinuDejstvie(normalnyeDannye)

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
    <form onSubmit={otpravit} className="card shadow-sm" noValidate>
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
          <div className="alert alert-danger py-2" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {oshibka}
          </div>
        )}

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <label className="form-label" htmlFor="userId">
              Пользователь
            </label>
            <select
              id="userId"
              className={`form-select ${oshibki.userId ? 'is-invalid' : ''}`}
              value={userId}
              onChange={(event) => {
                setUserId(event.target.value)
                setOshibki((starye) => ({ ...starye, userId: '' }))
              }}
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
            {oshibki.userId && (
              <div className="invalid-feedback d-block">
                {oshibki.userId}
              </div>
            )}
          </div>

          <div className="col-md-8">
            <label className="form-label" htmlFor="vybrannyjTovar">
              Добавить товар
            </label>
            <div className="row g-2">
              <div className="col-12 col-lg-7">
                <select
                  id="vybrannyjTovar"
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
                  className={`form-control ${
                    oshibkaDobavleniya ? 'is-invalid' : ''
                  }`}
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
            {oshibkaDobavleniya && (
              <div className="invalid-feedback d-block">
                {oshibkaDobavleniya}
              </div>
            )}
          </div>
        </div>

        <h2 className="h6">
          <i className="bi bi-box-seam me-1"></i>
          Товары в корзине
        </h2>
        <div className="small text-muted mb-2">
          Не больше 10 позиций и 50 единиц товара, без повторов.
        </div>

        {oshibki.products && (
          <div className="alert alert-danger py-2" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {oshibki.products}
          </div>
        )}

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
                  <th style={{ width: 150 }}>Количество</th>
                  <th>Сумма</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tovary.map((tovar) => {
                  const oshibkaTovara =
                    oshibki.poTovaram[String(tovar.id)] || ''

                  return (
                    <tr key={tovar.id}>
                      <td>{tovar.title}</td>
                      <td>{dengi(tovar.price)}</td>
                      <td>
                        <input
                          type="number"
                          className={`form-control form-control-sm ${
                            oshibkaTovara ? 'is-invalid' : ''
                          }`}
                          min="1"
                          value={tovar.quantity}
                          onChange={(event) =>
                            izmenitKolichestvo(
                              tovar.id,
                              event.target.value,
                            )
                          }
                          aria-label={`Количество товара ${tovar.title}`}
                        />
                        {oshibkaTovara && (
                          <div className="invalid-feedback d-block">
                            {oshibkaTovara}
                          </div>
                        )}
                      </td>
                      <td className="fw-semibold">
                        {dengi(
                          Number(tovar.price) *
                            Number(tovar.quantity || 0),
                        )}
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => udalitTovar(tovar.id)}
                          aria-label={`Удалить товар ${tovar.title}`}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  )
                })}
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
