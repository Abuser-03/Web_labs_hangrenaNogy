function TablitsaKorzin({ korziny, redaktirovat, udalit }) {
  if (korziny.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-cart-x display-4 text-muted"></i>
        <h3 className="h5 mt-3">Корзин пока нет</h3>
        <p className="text-muted mb-0">Добавь первую через форму выше.</p>
      </div>
    )
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            <th className="ps-3">№</th>
            <th>Пользователь</th>
            <th>Товар</th>
            <th>Цена</th>
            <th>Кол-во</th>
            <th>Сумма</th>
            <th className="text-end pe-3">Действия</th>
          </tr>
        </thead>
        <tbody>
          {korziny.map((korzina) => (
            <tr key={korzina.id}>
              <td className="ps-3 text-muted">{korzina.id}</td>
              <td>
                <span className="badge text-bg-secondary">
                  <i className="bi bi-person me-1"></i>
                  Пользователь {korzina.userId}
                </span>
              </td>
              <td className="fw-semibold">{korzina.tovar}</td>
              <td>{korzina.cena} ₽</td>
              <td>
                <span className="badge text-bg-info">
                  {korzina.kolichestvo} шт.
                </span>
              </td>
              <td className="fw-bold text-success">
                {korzina.cena * korzina.kolichestvo} ₽
              </td>
              <td className="text-end pe-3">
                <div className="btn-group btn-group-sm">
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={() => redaktirovat(korzina)}
                  >
                    <i className="bi bi-pencil me-1"></i>
                    Изменить
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={() => udalit(korzina.id)}
                  >
                    <i className="bi bi-trash me-1"></i>
                    Удалить
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default TablitsaKorzin
