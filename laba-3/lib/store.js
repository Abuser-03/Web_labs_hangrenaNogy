'use client'

import { create } from 'zustand'

export const useKorzinyStore = create((set) => ({
  rezhim: 'kartochki',
  setRezhim: (rezhim) => set({ rezhim }),

  uvedomlenie: null,
  pokazatUvedomlenie: (text, tip = 'success') =>
    set({ uvedomlenie: { text, tip } }),
  skrytUvedomlenie: () => set({ uvedomlenie: null }),

  dobavlennye: [],
  izmenennye: {},
  udalennyeId: [],

  sohranitLokalno: (korzina, novaya = false) =>
    set((state) => {
      if (novaya) {
        return {
          dobavlennye: [
            korzina,
            ...state.dobavlennye.filter((k) => k.id !== korzina.id),
          ],
        }
      }

      return {
        izmenennye: { ...state.izmenennye, [korzina.id]: korzina },
      }
    }),

  ochistitLokalnoe: () =>
    set({
      dobavlennye: [],
      izmenennye: {},
      udalennyeId: [],
      uvedomlenie: null,
    }),

  udalitLokalno: (id) =>
    set((state) => ({
      udalennyeId: [...new Set([...state.udalennyeId, Number(id)])],
      dobavlennye: state.dobavlennye.filter((k) => Number(k.id) !== Number(id)),
      izmenennye: Object.fromEntries(
        Object.entries(state.izmenennye).filter(
          ([klyuch]) => Number(klyuch) !== Number(id),
        ),
      ),
    })),
}))

export function najtiLokalnuyu(korziny, id) {
  return (
    korziny.izmenennye[String(id)] ||
    korziny.dobavlennye.find((k) => String(k.id) === String(id)) ||
    null
  )
}

export function primenitLokalnye(
  serverKorziny,
  dobavlennye,
  izmenennye,
  udalennyeId,
) {
  const udalennye = new Set(udalennyeId.map(Number))

  const server = serverKorziny
    .filter((k) => !udalennye.has(Number(k.id)))
    .map((k) => izmenennye[String(k.id)] || k)

  const novye = dobavlennye.filter(
    (k) =>
      !udalennye.has(Number(k.id)) &&
      !server.some((s) => Number(s.id) === Number(k.id)),
  )

  return [...novye, ...server]
}
