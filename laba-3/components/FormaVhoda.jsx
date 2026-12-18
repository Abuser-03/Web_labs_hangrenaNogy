'use client'

import { useActionState, useState } from 'react'
import { voiti } from '@/app/dejstviya'

const nachalnoeSostoyanie = {
  oshibka: '',
  oshibki: {},
}

export default function FormaVhoda({ callbackUrl = '/korziny' }) {
  const [sostoyanie, dejstvie, idet] = useActionState(
    voiti,
    nachalnoeSostoyanie,
  )
  const [login, setLogin] = useState('')
  const [parol, setParol] = useState('')

  const oshibki = sostoyanie.oshibki || {}

  return (
    <form action={dejstvie} noValidate>
      {sostoyanie.oshibka && (
        <div className="alert alert-danger py-2" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {sostoyanie.oshibka}
        </div>
      )}

      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      <div className="mb-3">
        <label className="form-label" htmlFor="login">
          Email
        </label>
        <div className="input-group">
          <span className="input-group-text">
            <i className="bi bi-envelope"></i>
          </span>
          <input
            id="login"
            name="login"
            type="email"
            className={`form-control ${oshibki.login ? 'is-invalid' : ''}`}
            placeholder="user@example.com"
            autoComplete="email"
            value={login}
            onChange={(event) => setLogin(event.target.value)}
          />
        </div>
        {oshibki.login && (
          <div className="invalid-feedback d-block">{oshibki.login}</div>
        )}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="parol">
          Пароль
        </label>
        <div className="input-group">
          <span className="input-group-text">
            <i className="bi bi-lock"></i>
          </span>
          <input
            id="parol"
            name="parol"
            type="password"
            className={`form-control ${oshibki.parol ? 'is-invalid' : ''}`}
            placeholder="Не короче 8 символов"
            autoComplete="current-password"
            value={parol}
            onChange={(event) => setParol(event.target.value)}
          />
        </div>
        {oshibki.parol && (
          <div className="invalid-feedback d-block">{oshibki.parol}</div>
        )}
      </div>

      <button type="submit" className="btn btn-primary w-100" disabled={idet}>
        {idet ? (
          <>
            <span className="spinner-border spinner-border-sm me-2"></span>
            Входим...
          </>
        ) : (
          <>
            <i className="bi bi-box-arrow-in-right me-1"></i>
            Войти
          </>
        )}
      </button>
    </form>
  )
}
