import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import FormaVhoda from '@/components/FormaVhoda'
import { bezopasnyjCallback } from '@/lib/shemy'

export const metadata = {
  title: 'Вход',
}

export default async function StranicaVhoda({ searchParams }) {
  const { callbackUrl: syrojCallback } = await searchParams
  const callbackUrl = bezopasnyjCallback(syrojCallback)
  const sessiya = await auth()

  if (sessiya?.user) {
    redirect(callbackUrl)
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-header bg-white py-3">
              <h1 className="h4 mb-0">
                <i className="bi bi-box-arrow-in-right me-2"></i>
                Вход в систему
              </h1>
            </div>

            <div className="card-body">
              <FormaVhoda callbackUrl={callbackUrl} />
            </div>

            <div className="card-footer bg-white">
              <Link href="/korziny" className="text-decoration-none">
                <i className="bi bi-arrow-left me-1"></i>
                Вернуться к корзинам без входа
              </Link>
            </div>
          </div>

          <div className="card mt-4">
            <div className="card-body">
              <h2 className="h6">
                <i className="bi bi-info-circle me-1"></i>
                Тестовые аккаунты
              </h2>
              <div className="small text-muted mb-2">
                Это учебные данные, пароли хранятся в виде bcrypt-хешей.
              </div>
              <ul className="small mb-0">
                <li>
                  <code>user@example.com</code> / <code>user12345</code> —
                  обычный пользователь
                </li>
                <li>
                  <code>admin@example.com</code> / <code>admin12345</code> —
                  администратор
                </li>
                <li>
                  <code>user2@example.com</code> / <code>user2pass1</code> —
                  второй пользователь
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
