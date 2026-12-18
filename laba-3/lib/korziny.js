import 'server-only'

import {
  shemaKorzinyApi,
  shemaOtvetaUdaleniya,
  shemaSpiskaKorzinApi,
  shemaSpiskaPolzovatelejApi,
  shemaSpiskaTovarovApi,
} from '@/lib/shema-api'

const BAZA_API = 'https://dummyjson.com'

async function prochitatOtvet(otvet, chto, shema) {
  if (!otvet.ok) {
    throw new Error(`Не удалось ${chto}`)
  }

  const dannye = await otvet.json()
  const proverka = shema.safeParse(dannye)

  if (!proverka.success) {
    console.error(
      `DummyJSON вернул неожиданный формат (${chto}):`,
      proverka.error.issues,
    )
    throw new Error(`DummyJSON вернул некорректные данные (${chto})`)
  }

  return proverka.data
}

export async function poluchitKorziny({ limit = 6, skip = 0, userId = '' } = {}) {
  const put = userId ? `/carts/user/${userId}` : '/carts'
  const adres = `${BAZA_API}${put}?limit=${limit}&skip=${skip}`

  const otvet = await fetch(adres, {
    next: { revalidate: 60 },
  })

  return prochitatOtvet(otvet, 'загрузить корзины', shemaSpiskaKorzinApi)
}

export async function poluchitKorzinu(id) {
  const otvet = await fetch(`${BAZA_API}/carts/${id}`, {
    next: { revalidate: 60 },
  })

  if (otvet.status === 404) {
    return null
  }

  return prochitatOtvet(otvet, 'загрузить корзину', shemaKorzinyApi)
}

export async function poluchitPolzovatelej() {
  const otvet = await fetch(
    `${BAZA_API}/users?limit=30&select=id,firstName,lastName`,
    { next: { revalidate: 300 } },
  )

  const dannye = await prochitatOtvet(
    otvet,
    'загрузить пользователей',
    shemaSpiskaPolzovatelejApi,
  )
  return dannye.users
}

export async function poluchitProdukty() {
  const otvet = await fetch(
    `${BAZA_API}/products?limit=30&select=id,title,price`,
    { next: { revalidate: 300 } },
  )

  const dannye = await prochitatOtvet(
    otvet,
    'загрузить товары',
    shemaSpiskaTovarovApi,
  )
  return dannye.products
}

export async function dobavitKorzinuNaServer({ userId, products }) {
  const otvet = await fetch(`${BAZA_API}/carts/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, products }),
    cache: 'no-store',
  })

  return prochitatOtvet(otvet, 'добавить корзину', shemaKorzinyApi)
}

export async function izmenitKorzinuNaServer(id, { userId, products }) {
  const otvet = await fetch(`${BAZA_API}/carts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, products }),
    cache: 'no-store',
  })

  return prochitatOtvet(otvet, 'изменить корзину', shemaKorzinyApi)
}

export async function udalitKorzinuNaServer(id) {
  const otvet = await fetch(`${BAZA_API}/carts/${id}`, {
    method: 'DELETE',
    cache: 'no-store',
  })

  if (otvet.status === 404) {
    return { id: Number(id), isDeleted: true }
  }

  return prochitatOtvet(otvet, 'удалить корзину', shemaOtvetaUdaleniya)
}
