import { z } from 'zod'

export const MAKS_TOVAROV_V_KORZINE = 10
export const MAKS_EDINIC_V_KORZINE = 50

export const shemaTovara = z.object({
  id: z.coerce
    .number({ error: 'Некорректный товар' })
    .int('Некорректный товар')
    .positive('Некорректный товар'),
  quantity: z.coerce
    .number({ error: 'Количество должно быть числом' })
    .int('Количество должно быть целым числом')
    .min(1, 'Количество должно быть не меньше 1')
    .max(99, 'Количество не должно быть больше 99'),
})

export const shemaSpiskaTovarov = z
  .array(shemaTovara)
  .min(1, 'Добавь хотя бы один товар')
  .max(
    MAKS_TOVAROV_V_KORZINE,
    `В корзине может быть не больше ${MAKS_TOVAROV_V_KORZINE} позиций`,
  )
  .refine(
    (tovary) =>
      new Set(tovary.map((tovar) => tovar.id)).size === tovary.length,
    'Товары в корзине не должны повторяться',
  )
  .refine(
    (tovary) =>
      tovary.reduce((summa, tovar) => summa + tovar.quantity, 0) <=
      MAKS_EDINIC_V_KORZINE,
    `В одной корзине можно заказать не больше ${MAKS_EDINIC_V_KORZINE} единиц товара`,
  )

export const shemaKorziny = z.object({
  userId: z.coerce
    .number({ error: 'Выбери пользователя' })
    .int('Номер пользователя должен быть целым числом')
    .positive('Выбери пользователя'),
  products: shemaSpiskaTovarov,
})

export const shemaVhoda = z.object({
  login: z
    .string({ error: 'Введи email' })
    .trim()
    .min(1, 'Введи email')
    .max(100, 'Слишком длинный email')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Введи корректный email'),
  parol: z
    .string({ error: 'Введи пароль' })
    .min(8, 'Пароль должен быть не короче 8 символов')
    .max(100, 'Слишком длинный пароль'),
})

export const shemaParametrovKorziny = z.object({
  limit: z.coerce
    .number({ error: 'limit должен быть числом' })
    .int('limit должен быть целым числом')
    .min(1, 'limit должен быть не меньше 1')
    .max(50, 'limit должен быть не больше 50'),
  skip: z.coerce
    .number({ error: 'skip должен быть числом' })
    .int('skip должен быть целым числом')
    .min(0, 'skip должен быть не меньше 0'),
  userId: z
    .string()
    .regex(/^\d+$/, 'userId должен состоять из цифр')
    .optional(),
})

export const shemaCallback = z
  .string()
  .trim()
  .startsWith('/', 'Некорректный адрес возврата')
  .refine((put) => !put.startsWith('//'), 'Некорректный адрес возврата')
  .catch('/korziny')

export function pervoeSoobshchenie(error) {
  return error.issues[0]?.message || 'Некорректные данные'
}

export function sobratOshibkiPolej(error) {
  const rezultat = {}

  for (const vopros of error.issues) {
    const klyuch = String(vopros.path[0] ?? 'form')
    if (!rezultat[klyuch]) {
      rezultat[klyuch] = vopros.message
    }
  }

  return rezultat
}

export function bezopasnyjCallback(put) {
  return shemaCallback.parse(put)
}
