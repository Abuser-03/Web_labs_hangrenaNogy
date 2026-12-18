import { useEffect, useState } from 'react'

function FormaKorziny({ korzinaDlyaRedakcii, dobavit, izmenit, otmenaRedakcii }) {
  const [userId, setUserId] = useState('1')
  const [tovar, setTovar] = useState('')
  const [cena, setCena] = useState('')
  const [kolichestvo, setKolichestvo] = useState('1')
  const [oshibka, setOshibka] = useState('')

  useEffect(() => {
    setOshibka('')

    if (korzinaDlyaRedakcii) {
      setUserId(String(korzinaDlyaRedakcii.userId))
      setTovar(korzinaDlyaRedakcii.tovar)
      setCena(String(korzinaDlyaRedakcii.cena))
      setKolichestvo(String(korzinaDlyaRedakcii.kolichestvo))
    } else {
      setUserId('1')
      setTovar('')
      setCena('')
      setKolichestvo('1')
    }
  }, [korzinaDlyaRedakcii])

  function otpravit(event) {
    event.preventDefault()

    if (
      tovar.trim() === '' ||
      Number(userId) <= 0 ||
      Number(cena) <= 0 ||
      Number(kolichestvo) <= 0
    ) {
      setOshibka('Заполни все поля правильно')
      return
    }

    setOshibka('')

    const dannye = {
      userId: Number(userId),
      tovar: tovar.trim(),
      cena: Number(cena),
      kolichestvo: Number(kolichestvo),
    }

    if (korzinaDlyaRedakcii) {
      izmenit({ ...korzinaDlyaRedakcii, ...dannye })
    } else {
      dobavit(dannye)
      setTovar('')
      setCena('')
      setKolichestvo('1')
    }
  }

  return (
    <form onSubmit={otpravit} className="card shadow-sm mb-4">
      <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
        <h2 className="h5 mb-0">
          <i
            className={`bi ${
              korzinaDlyaRedakcii ? 'bi-pencil-square' : 'bi-plus-circle'
            } me-2`}
          ></i>
          {korzinaDlyaRedakcii ? 'Изменить корзину' : 'Добавить корзину'}
        </h2>
        <span
          className={`badge ${
            korzinaDlyaRedakcii ? 'text-bg-warning' : 'text-bg-success'
          }`}
        >
          {korzinaDlyaRedakcii
            ? `Запись №${korzinaDlyaRedakcii.id}`
            : 'Новая запись'}
        </span>
      </div>

      <div className="card-body">
        {oshibka && (
          <div className="alert alert-warning py-2">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {oshibka}
          </div>
        )}

        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label">Пользователь</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="bi bi-person"></i>
              </span>
              <input
                type="number"
                className="form-control"
                placeholder="1"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                min="1"
              />
            </div>
          </div>

          <div className="col-md-4">
            <label className="form-label">Товар</label>
            <input
              type="text"
              className="form-control"
              placeholder="Например: Яблоки"
              value={tovar}
              onChange={(event) => setTovar(event.target.value)}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label">Цена</label>
            <div className="input-group">
              <input
                type="number"
                className="form-control"
                placeholder="0"
                value={cena}
                onChange={(event) => setCena(event.target.value)}
                min="1"
              />
              <span className="input-group-text">₽</span>
            </div>
          </div>

          <div className="col-md-3">
            <label className="form-label">Количество</label>
            <div className="input-group">
              <input
                type="number"
                className="form-control"
                value={kolichestvo}
                onChange={(event) => setKolichestvo(event.target.value)}
                min="1"
              />
              <span className="input-group-text">шт.</span>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <button type="submit" className="btn btn-success me-2">
            <i
              className={`bi ${
                korzinaDlyaRedakcii ? 'bi-check-lg' : 'bi-plus-lg'
              } me-1`}
            ></i>
            {korzinaDlyaRedakcii ? 'Сохранить' : 'Добавить'}
          </button>

          {korzinaDlyaRedakcii && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={otmenaRedakcii}
            >
              <i className="bi bi-x-lg me-1"></i>
              Отмена
            </button>
          )}
        </div>
      </div>
    </form>
  )
}

export default FormaKorziny
