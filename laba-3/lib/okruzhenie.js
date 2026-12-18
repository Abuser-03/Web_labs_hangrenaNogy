import 'server-only'

import { z } from 'zod'

const shemaOkruzheniya = z.object({
  AUTH_SECRET: z
    .string({ error: 'AUTH_SECRET не задан' })
    .min(32, 'AUTH_SECRET должен быть не короче 32 символов'),
})

const proverka = shemaOkruzheniya.safeParse({
  AUTH_SECRET: process.env.AUTH_SECRET,
})

if (!proverka.success) {
  const tekst = proverka.error.issues.map((vopros) => vopros.message).join('; ')
  throw new Error(`Некорректные переменные окружения: ${tekst}`)
}

export const okruzhenie = proverka.data
