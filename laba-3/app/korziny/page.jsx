import Link from 'next/link'
import FiltrPoPolzovatelu from '@/components/FiltrPoPolzovatelu'
import SpisokKorzin from '@/components/SpisokKorzin'
import { poluchitPolzovatelya } from '@/lib/dostup'
import { poluchitKorziny, poluchitPolzovatelej } from '@/lib/korziny'

export const metadata = {
  title: 'Корзины — список',
}

export default async function StranicaKorzin({ searchParams }) {
  const parametry = await searchParams
  const syrojUserId = String(parametry.userId || '')
  const userId = /^\d+$/.test(syrojUserId) ? syrojUserId : ''

  const [dannye, polzovateli, polzovatel] = await Promise.all([
    poluchitKorziny({ limit: 6, skip: 0, userId }),
    poluchitPolzovatelej(),
    poluchitPolzovatelya(),
  ])

  const rol = polzovatel?.role || null

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">
            <i className="bi bi-cart3 me-2"></i>
            Корзины
          </h1>
          <p className="text-muted mb-0">
            Список корзин из DummyJSON. Фильтр по пользователю и подгрузка
            частями.
          </p>
        </div>

        {polzovatel ? (
          <Link href="/korziny/dobavit" className="btn btn-success">
            <i className="bi bi-plus-lg me-1"></i>
            Добавить корзину
          </Link>
        ) : (
          <Link
            href="/vhod?callbackUrl=%2Fkorziny"
            className="btn btn-primary"
          >
            <i className="bi bi-box-arrow-in-right me-1"></i>
            Войти
          </Link>
        )}
      </div>

      {!polzovatel && (
        <div className="alert alert-info">
          <i className="bi bi-info-circle me-2"></i>
          Сейчас доступен только просмотр. Чтобы создавать и изменять корзины,
          войдите в систему. Удаление доступно только администратору.
        </div>
      )}

      <FiltrPoPolzovatelu
        polzovateli={polzovateli}
        userId={userId}
      />

      <SpisokKorzin
        key={userId || 'vse'}
        nachalnyeKorziny={dannye.carts}
        total={dannye.total}
        userId={userId}
        rol={rol}
      />
    </div>
  )
}
