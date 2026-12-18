'use server'

import { AuthError } from 'next-auth'
import { revalidatePath } from 'next/cache'
import { signIn, signOut } from '@/auth'
import { proveritAdmina, proveritAvtorizaciyu } from '@/lib/dostup'
import {
  dobavitKorzinuNaServer,
  izmenitKorzinuNaServer,
  udalitKorzinuNaServer,
} from '@/lib/korziny'
import {
  pervoeSoobshchenie,
  shemaCallback,
  shemaKorziny,
  shemaVhoda,
  sobratOshibkiPolej,
} from '@/lib/shemy'

export async function dobavitKorzinuDejstvie(dannye) {
  const proverkaDostupa = await proveritAvtorizaciyu()

  if (!proverkaDostupa.ok) {
    return proverkaDostupa
  }

  const proverka = shemaKorziny.safeParse(dannye)

  if (!proverka.success) {
    return {
      ok: false,
      kod: 'VALIDATION',
      oshibka: pervoeSoobshchenie(proverka.error),
    }
  }

  try {
    const korzina = await dobavitKorzinuNaServer(proverka.data)
    revalidatePath('/korziny')
    return { ok: true, korzina }
  } catch (oshibka) {
    return {
      ok: false,
      kod: 'SERVER',
      oshibka: oshibka.message || 'Не удалось добавить корзину',
    }
  }
}

export async function izmenitKorzinuDejstvie(id, dannye) {
  const proverkaDostupa = await proveritAvtorizaciyu()

  if (!proverkaDostupa.ok) {
    return proverkaDostupa
  }

  const nomer = Number(id)

  if (!Number.isInteger(nomer) || nomer <= 0) {
    return {
      ok: false,
      kod: 'VALIDATION',
      oshibka: 'Неправильный номер корзины',
    }
  }

  const proverka = shemaKorziny.safeParse(dannye)

  if (!proverka.success) {
    return {
      ok: false,
      kod: 'VALIDATION',
      oshibka: pervoeSoobshchenie(proverka.error),
    }
  }

  try {
    const korzina = await izmenitKorzinuNaServer(nomer, proverka.data)
    revalidatePath('/korziny')
    revalidatePath(`/korziny/${nomer}`)
    return { ok: true, korzina }
  } catch (oshibka) {
    return {
      ok: false,
      kod: 'SERVER',
      oshibka: oshibka.message || 'Не удалось изменить корзину',
    }
  }
}

export async function udalitKorzinuDejstvie(id) {
  const proverkaDostupa = await proveritAdmina()

  if (!proverkaDostupa.ok) {
    return proverkaDostupa
  }

  const nomer = Number(id)

  if (!Number.isInteger(nomer) || nomer <= 0) {
    return {
      ok: false,
      kod: 'VALIDATION',
      oshibka: 'Неправильный номер корзины',
    }
  }

  try {
    await udalitKorzinuNaServer(nomer)
    revalidatePath('/korziny')
    revalidatePath(`/korziny/${nomer}`)
    return { ok: true, id: nomer }
  } catch (oshibka) {
    return {
      ok: false,
      kod: 'SERVER',
      oshibka: oshibka.message || 'Не удалось удалить корзину',
    }
  }
}

export async function voiti(prevState, formData) {
  const dannye = {
    login: formData.get('login'),
    parol: formData.get('parol'),
  }

  const proverka = shemaVhoda.safeParse(dannye)

  if (!proverka.success) {
    return {
      oshibka: '',
      oshibki: sobratOshibkiPolej(proverka.error),
    }
  }

  const callbackUrl = shemaCallback.parse(formData.get('callbackUrl'))

  try {
    await signIn('credentials', {
      login: proverka.data.login,
      parol: proverka.data.parol,
      redirectTo: callbackUrl,
    })

    return { oshibka: '', oshibki: {} }
  } catch (oshibka) {
    if (oshibka instanceof AuthError) {
      return {
        oshibka: 'Неверный email или пароль',
        oshibki: {},
      }
    }

    throw oshibka
  }
}

export async function vyiti() {
  await signOut({ redirectTo: '/vhod' })
}
