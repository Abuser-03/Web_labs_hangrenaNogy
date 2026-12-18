import 'server-only'

import { redirect } from 'next/navigation'
import { auth } from '@/auth'

export async function poluchitPolzovatelya() {
  const sessiya = await auth()
  return sessiya?.user || null
}

export async function trebuetsyaPolzovatel(callbackUrl = '/korziny') {
  const polzovatel = await poluchitPolzovatelya()

  if (!polzovatel) {
    redirect(`/vhod?callbackUrl=${encodeURIComponent(callbackUrl)}`)
  }

  return polzovatel
}

export async function proveritAvtorizaciyu() {
  const polzovatel = await poluchitPolzovatelya()

  if (!polzovatel) {
    return {
      ok: false,
      kod: 'UNAUTHORIZED',
      oshibka: 'Нужно войти в систему',
    }
  }

  return { ok: true, polzovatel }
}

export async function proveritAdmina() {
  const proverka = await proveritAvtorizaciyu()

  if (!proverka.ok) {
    return proverka
  }

  if (proverka.polzovatel.role !== 'admin') {
    return {
      ok: false,
      kod: 'FORBIDDEN',
      oshibka: 'Удалять корзины может только администратор',
    }
  }

  return proverka
}
