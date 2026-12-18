import { useState } from 'react'
import FormaKorziny from './FormaKorziny.jsx'
import TablitsaKorzin from './TablitsaKorzin.jsx'

const nachalnyeKorziny = [
  { id: 1, userId: 1, tovar: 'Яблоки', cena: 120, kolichestvo: 2 },
  { id: 2, userId: 3, tovar: 'Молоко', cena: 90, kolichestvo: 1 },
  { id: 3, userId: 2, tovar: 'Хлеб', cena: 45, kolichestvo: 3 },
  { id: 4, userId: 5, tovar: 'Сыр', cena: 340, kolichestvo: 1 },
]

function App() {
  const [korziny, setKorziny] = useState(nachalnyeKorziny)
  const [korzinaDlyaRedakcii, setKorzinaDlyaRedakcii] = useState(null)

  const obshayaSumma = korziny.reduce(
    (summa, korzina) => summa + korzina.cena * korzina.kolichestvo,
    0,
  )

  const vsegoTovarov = korziny.reduce(
    (summa, korzina) => summa + korzina.kolichestvo,
    0,
  )

  function dobavit(korzina) {
    setKorziny((starye) => {
      const novyyId =
        starye.length === 0 ? 1 : Math.max(...starye.map((k) => k.id)) + 1
      return [...starye, { id: novyyId, ...korzina }]
    })
  }

  function izmenit(korzina) {
    setKorziny((starye) =>
      starye.map((k) => (k.id === korzina.id ? korzina : k)),
    )
    setKorzinaDlyaRedakcii(null)
  }

  function udalit(id) {
    if (window.confirm('Точно удалить эту корзину?')) {
      setKorziny((starye) => starye.filter((k) => k.id !== id))

      if (korzinaDlyaRedakcii && korzinaDlyaRedakcii.id === id) {
        setKorzinaDlyaRedakcii(null)
      }
    }
  }

  return (
    <>
      <nav className="navbar navbar-dark bg-primary shadow-sm sticky-top">
        <div className="container">
          <span className="navbar-brand d-flex align-items-center gap-2 mb-0">
            <i className="bi bi-cart3"></i>
            Корзины
          </span>
          <span className="badge text-bg-light">
            Записей: {korziny.length}
          </span>
        </div>
      </nav>

      <main className="container py-4">
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card text-bg-primary h-100 shadow-sm">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div className="small opacity-75">Всего корзин</div>
                  <div className="display-6 fw-bold">{korziny.length}</div>
                </div>
                <i className="bi bi-cart-check display-5 opacity-50"></i>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-bg-success h-100 shadow-sm">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div className="small opacity-75">Общая сумма</div>
                  <div className="display-6 fw-bold">{obshayaSumma} ₽</div>
                </div>
                <i className="bi bi-cash-coin display-5 opacity-50"></i>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-bg-dark h-100 shadow-sm">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div className="small opacity-75">Всего товаров</div>
                  <div className="display-6 fw-bold">{vsegoTovarov} шт.</div>
                </div>
                <i className="bi bi-box-seam display-5 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>

        <FormaKorziny
          korzinaDlyaRedakcii={korzinaDlyaRedakcii}
          dobavit={dobavit}
          izmenit={izmenit}
          otmenaRedakcii={() => setKorzinaDlyaRedakcii(null)}
        />

        <div className="card shadow-sm overflow-hidden">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h2 className="h5 mb-0">
              <i className="bi bi-list-ul me-2"></i>
              Список корзин
            </h2>
            <span className="badge rounded-pill text-bg-primary">
              {korziny.length}
            </span>
          </div>
          <div className="card-body p-0">
            <TablitsaKorzin
              korziny={korziny}
              redaktirovat={setKorzinaDlyaRedakcii}
              udalit={udalit}
            />
          </div>
        </div>
      </main>
    </>
  )
}

export default App
