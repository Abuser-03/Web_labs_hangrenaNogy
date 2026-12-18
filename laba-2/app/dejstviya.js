'use server'

import { revalidatePath } from 'next/cache'
import {
  dobavitKorzinuNaServer,
  izmenitKorzinuNaServer,
  udalitKorzinuNaServer,
} from '@/lib/korziny'

function proveritDannye(dannye) {
  const userId = Number(dannye?.userId)
  const products = Array.isArray(dannye?.products) ? dannye.products : []

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error('Выбери пользователя')
  }

  if (products.length === 0) {
    throw new Error('Добавь хотя бы один товар')
  }

  const normalnyeProdukty = products.map((tovar) => {
    const id = Number(tovar.id)
    const quantity = Number(tovar.quantity)

    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('Неправильный товар')
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('Количество должно быть больше нуля')
    }

    return { id, quantity }
  })

  return { userId, products: normalnyeProdukty }
}

export async function dobavitKorzinuDejstvie(dannye) {
  try {
    const norm = proveritDannye(dannye)
    const korzina = await dobavitKorzinuNaServer(norm)

    revalidatePath('/korziny')

    return { ok: true, korzina }
  } catch (oshibka) {
    return {
      ok: false,
      oshibka: oshibka.message || 'Не удалось добавить корзину',
    }
  }
}

export async function izmenitKorzinuDejstvie(id, dannye) {
  try {
    const nomer = Number(id)

    if (!Number.isInteger(nomer) || nomer <= 0) {
      throw new Error('Неправильный номер корзины')
    }

    const norm = proveritDannye(dannye)
    const korzina = await izmenitKorzinuNaServer(nomer, norm)

    revalidatePath('/korziny')
    revalidatePath(`/korziny/${nomer}`)

    return { ok: true, korzina }
  } catch (oshibka) {
    return {
      ok: false,
      oshibka: oshibka.message || 'Не удалось изменить корзину',
    }
  }
}

export async function udalitKorzinuDejstvie(id) {
  try {
    const nomer = Number(id)

    if (!Number.isInteger(nomer) || nomer <= 0) {
      throw new Error('Неправильный номер корзины')
    }

    await udalitKorzinuNaServer(nomer)

    revalidatePath('/korziny')
    revalidatePath(`/korziny/${nomer}`)

    return { ok: true, id: nomer }
  } catch (oshibka) {
    return {
      ok: false,
      oshibka: oshibka.message || 'Не удалось удалить корзину',
    }
  }
}
