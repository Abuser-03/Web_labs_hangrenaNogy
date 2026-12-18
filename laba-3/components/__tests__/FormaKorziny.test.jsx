import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FormaKorziny from '@/components/FormaKorziny'
import { useKorzinyStore } from '@/lib/store'

const { pushMock, dobavitMock, izmenitMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  dobavitMock: vi.fn(),
  izmenitMock: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/app/dejstviya', () => ({
  dobavitKorzinuDejstvie: dobavitMock,
  izmenitKorzinuDejstvie: izmenitMock,
}))

const polzovateli = [
  { id: 1, firstName: 'Иван', lastName: 'Петров' },
  { id: 2, firstName: 'Анна', lastName: 'Сидорова' },
]

const produkty = [
  { id: 1, title: 'Яблоки', price: 100 },
  { id: 2, title: 'Молоко', price: 80 },
]

function pokazatFormu(props = {}) {
  return render(
    <FormaKorziny
      rezhim="dobavit"
      polzovateli={polzovateli}
      produkty={produkty}
      {...props}
    />,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  pushMock.mockReset()
  useKorzinyStore.setState({
    rezhim: 'kartochki',
    uvedomlenie: null,
    dobavlennye: [],
    izmenennye: {},
    udalennyeId: [],
  })
})

describe('FormaKorziny', () => {
  it('показывает переданных пользователей и товары', () => {
    pokazatFormu()

    expect(
      screen.getByRole('option', { name: 'Иван Петров' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('option', { name: /Яблоки — 100/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('option', { name: /Молоко — 80/ }),
    ).toBeInTheDocument()
  })

  it('показывает сообщение Zod, если в корзине нет товаров', async () => {
    const user = userEvent.setup()
    pokazatFormu()

    await user.click(
      screen.getByRole('button', { name: 'Создать корзину' }),
    )

    expect(
      screen.getByText('Добавь хотя бы один товар'),
    ).toBeInTheDocument()
    expect(dobavitMock).not.toHaveBeenCalled()
  })

  it('показывает сообщение Zod при количестве 0', async () => {
    const user = userEvent.setup()
    pokazatFormu()

    const pole = screen.getByLabelText('Количество нового товара')
    await user.clear(pole)
    await user.type(pole, '0')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    expect(
      screen.getByText('Количество должно быть не меньше 1'),
    ).toBeInTheDocument()
  })

  it('показывает ошибку доменного правила про 50 единиц', async () => {
    const user = userEvent.setup()
    pokazatFormu()

    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    const pole = screen.getByLabelText('Количество товара Яблоки')
    await user.clear(pole)
    await user.type(pole, '51')
    await user.click(
      screen.getByRole('button', { name: 'Создать корзину' }),
    )

    expect(
      screen.getByText(
        'В одной корзине можно заказать не больше 50 единиц товара',
      ),
    ).toBeInTheDocument()
    expect(dobavitMock).not.toHaveBeenCalled()
  })

  it('вызывает добавление при корректном вводе', async () => {
    const user = userEvent.setup()

    dobavitMock.mockResolvedValue({
      ok: true,
      korzina: {
        id: 209,
        userId: 1,
        products: [
          {
            id: 1,
            title: 'Яблоки',
            price: 100,
            quantity: 1,
            total: 100,
          },
        ],
        total: 100,
        discountedTotal: 100,
        totalProducts: 1,
        totalQuantity: 1,
      },
    })

    pokazatFormu()

    await user.click(screen.getByRole('button', { name: 'Добавить' }))
    await user.click(
      screen.getByRole('button', { name: 'Создать корзину' }),
    )

    await waitFor(() => {
      expect(dobavitMock).toHaveBeenCalledWith({
        userId: 1,
        products: [{ id: 1, quantity: 1 }],
      })
    })

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/korziny')
    })

    expect(useKorzinyStore.getState().dobavlennye).toHaveLength(1)
    expect(useKorzinyStore.getState().uvedomlenie?.text).toBe(
      'Корзина добавлена',
    )
  })

  it('в режиме изменения заполняет поля и вызывает изменение', async () => {
    const user = userEvent.setup()

    izmenitMock.mockResolvedValue({
      ok: true,
      korzina: {
        id: 5,
        userId: 2,
        products: [
          {
            id: 1,
            title: 'Яблоки',
            price: 100,
            quantity: 2,
            total: 200,
          },
        ],
        total: 200,
        discountedTotal: 200,
        totalProducts: 1,
        totalQuantity: 2,
      },
    })

    pokazatFormu({
      rezhim: 'izmenit',
      id: '5',
      korzina: {
        id: 5,
        userId: 2,
        products: [
          {
            id: 1,
            title: 'Яблоки',
            price: 100,
            quantity: 2,
            total: 200,
          },
        ],
        total: 200,
        totalProducts: 1,
        totalQuantity: 2,
      },
    })

    expect(
      screen.getByRole('option', { name: 'Анна Сидорова' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Количество товара Яблоки')).toHaveValue(2)

    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    await waitFor(() => {
      expect(izmenitMock).toHaveBeenCalledWith(5, {
        userId: 2,
        products: [{ id: 1, quantity: 2 }],
      })
    })

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/korziny')
    })
  })
})
