import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SpisokKorzin from '@/components/SpisokKorzin'
import { useKorzinyStore } from '@/lib/store'

const { pushMock, udalitMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  udalitMock: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/app/dejstviya', () => ({
  udalitKorzinuDejstvie: udalitMock,
}))

const korzina = {
  id: 1,
  userId: 1,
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
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.restoreAllMocks()
  pushMock.mockReset()
  useKorzinyStore.setState({
    rezhim: 'kartochki',
    uvedomlenie: null,
    dobavlennye: [],
    izmenennye: {},
    udalennyeId: [],
  })
})

describe('SpisokKorzin', () => {
  it('показывает данные корзины и скрывает удаление от обычного пользователя', () => {
    render(
      <SpisokKorzin
        nachalnyeKorziny={[korzina]}
        total={1}
        userId=""
        rol="user"
      />,
    )

    expect(screen.getByText('Корзина #1')).toBeInTheDocument()
    expect(screen.getByText('Яблоки')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Подробнее/ }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Удалить/ }),
    ).not.toBeInTheDocument()
  })

  it('администратор видит удаление и может его вызвать', async () => {
    const user = userEvent.setup()

    udalitMock.mockResolvedValue({ ok: true, id: 1 })
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(
      <SpisokKorzin
        nachalnyeKorziny={[korzina]}
        total={1}
        userId=""
        rol="admin"
      />,
    )

    const knopka = screen.getByRole('button', { name: /Удалить/ })
    expect(knopka).toBeInTheDocument()

    await user.click(knopka)

    await waitFor(() => {
      expect(udalitMock).toHaveBeenCalledWith(1)
    })

    await waitFor(() => {
      expect(useKorzinyStore.getState().udalennyeId).toContain(1)
    })

    await waitFor(() => {
      expect(screen.queryByText('Корзина #1')).not.toBeInTheDocument()
    })
  })
})
