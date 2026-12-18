import 'server-only'

import bcrypt from 'bcryptjs'

const polzovateli = [
  {
    id: '1',
    name: 'Обычный пользователь',
    email: 'user@example.com',
    role: 'user',
    parolHash: '$2b$10$62fr1hxrOeYsBbF.VA1oWeLFugFRWsUZfDXTmIB70p1BisESaMCYm',
  },
  {
    id: '2',
    name: 'Администратор',
    email: 'admin@example.com',
    role: 'admin',
    parolHash: '$2b$10$3x4yeSA90BgCoU4FkXYhFOcH6o9zODKNJaxAkuFrarWaE/hws53Ue',
  },
  {
    id: '3',
    name: 'Второй пользователь',
    email: 'user2@example.com',
    role: 'user',
    parolHash: '$2b$10$ngcOLXaw0.kkMdILUX8ON.Gl1PJZUo/O5m6jIi9ZUihK1bUCR8Rji',
  },
]

export function naitiPolzovatelyaPoEmail(email) {
  const normalnyjEmail = String(email || '').trim().toLowerCase()
  return (
    polzovateli.find((polzovatel) => polzovatel.email === normalnyjEmail) ||
    null
  )
}

export async function proveritParol(polzovatel, parol) {
  return bcrypt.compare(String(parol || ''), polzovatel.parolHash)
}
