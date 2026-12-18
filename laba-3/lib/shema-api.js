import { z } from 'zod'

export const shemaTovaraApi = z.looseObject({
  id: z.number().int().positive(),
  title: z.string(),
  price: z.number().nonnegative(),
  quantity: z.number().int().positive(),
  total: z.number().nonnegative().optional(),
  thumbnail: z.string().optional(),
})

export const shemaKorzinyApi = z.looseObject({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  products: z.array(shemaTovaraApi),
  total: z.number().nonnegative(),
  discountedTotal: z.number().nonnegative().optional(),
  totalProducts: z.number().int().nonnegative().optional(),
  totalQuantity: z.number().int().nonnegative().optional(),
})

export const shemaSpiskaKorzinApi = z.looseObject({
  carts: z.array(shemaKorzinyApi),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
})

export const shemaPolzovatelyaApi = z.looseObject({
  id: z.number().int().positive(),
  firstName: z.string(),
  lastName: z.string(),
})

export const shemaSpiskaPolzovatelejApi = z.looseObject({
  users: z.array(shemaPolzovatelyaApi),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
})

export const shemaTovaraDlyaFormyApi = z.looseObject({
  id: z.number().int().positive(),
  title: z.string(),
  price: z.number().nonnegative(),
})

export const shemaSpiskaTovarovApi = z.looseObject({
  products: z.array(shemaTovaraDlyaFormyApi),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
})

export const shemaOtvetaUdaleniya = z.looseObject({
  id: z.number().int().positive(),
  isDeleted: z.boolean().optional(),
})
