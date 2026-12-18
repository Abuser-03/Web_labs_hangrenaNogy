import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DetaliKorziny from '@/components/DetaliKorziny'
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

describe('DetaliKorziny', () => {
  it('обычный пользователь видит изменение, но не видит удаление', () => {
    render(<DetaliKorziny serverKorzina={korzina} id="1" rol="user" />)

    expect(
      screen.getByRole('heading', { name: /Корзина #1/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('Яблоки')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Изменить/ }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Удалить/ }),
    ).not.toBeInTheDocument()
  })

  it('администратор видит удаление и может его вызвать', async () => {
    const user = userEvent.setup()

    udalitMock.mockResolvedValue({ ok: true, id: 1 })
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<DetaliKorziny serverKorzina={korzina} id="1" rol="admin" />)

    expect(
      screen.getByRole('link', { name: /Изменить/ }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Удалить/ }))

    await waitFor(() => {
      expect(udalitMock).toHaveBeenCalledWith(1)
    })

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/korziny')
    })
  })

  it('гость не видит изменение и удаление, но видит приглашение войти', () => {
    render(<DetaliKorziny serverKorzina={korzina} id="1" rol={null} />)

    expect(
      screen.getByRole('link', { name: /Войти, чтобы изменить/ }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: /^Изменить$/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Удалить/ }),
    ).not.toBeInTheDocument()
  })
})
