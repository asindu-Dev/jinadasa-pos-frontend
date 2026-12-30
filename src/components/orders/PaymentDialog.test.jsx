import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import * as ordersApi from '@/api/ordersApi'
import { ApiError } from '@/api/axiosClient'
import { AuthContext } from '@/context/authContextValue'
import { PaymentDialog } from './PaymentDialog'

vi.mock('@/api/ordersApi')

const cart = {
  lines: [{ key: 'a', variantId: 11, unitPrice: 900, quantity: 2, fullPortion: false, extras: [] }],
  orderType: 'DINE_IN',
  customer: null,
  discount: null,
  requestKey: 'key-1',
}
const open = (props = {}) => {
  const handlers = { onClose: vi.fn(), onPaid: vi.fn(), onPriceChange: vi.fn() }
  render(
    <AuthContext value={{ isOwner: false }}>
      <PaymentDialog cart={cart} discountLimit={10} {...handlers} {...props} />
    </AuthContext>,
  )
  return handlers
}
const complete = () => screen.getByRole('button', { name: 'Complete order' })

beforeEach(() => {
  vi.resetAllMocks()
  ordersApi.checkStock.mockResolvedValue({ shortIngredients: ['Rotti'] })
})

it('needs enough cash and shows the change', async () => {
  open()
  expect(await screen.findByText(/Stock is short: Rotti/)).toBeInTheDocument()
  expect(complete()).toBeDisabled()
  await userEvent.type(screen.getByLabelText(/Cash received/), '1799')
  expect(complete()).toBeDisabled()
  await userEvent.clear(screen.getByLabelText(/Cash received/))
  await userEvent.type(screen.getByLabelText(/Cash received/), '2000')
  expect(screen.getByText('Rs. 200.00')).toBeInTheDocument()
  expect(complete()).toBeEnabled()
})

it('sends the same request key when tried again after a failure', async () => {
  ordersApi.createOrder.mockRejectedValueOnce(new ApiError({ message: 'Cannot reach the system' })).mockResolvedValueOnce({ id: 5 })
  const { onPaid } = open()
  await userEvent.click(screen.getByRole('radio', { name: 'Card' }))
  await userEvent.click(complete())
  expect(await screen.findByText('Cannot reach the system')).toBeInTheDocument()
  await userEvent.click(complete())
  await waitFor(() => expect(onPaid).toHaveBeenCalledWith({ id: 5 }))
  expect(ordersApi.createOrder.mock.calls.map(([o]) => o.requestKey)).toEqual(['key-1', 'key-1'])
  expect(ordersApi.createOrder.mock.calls[0][0]).toMatchObject({ expectedTotal: 1800, paymentMethod: 'CARD' })
})

it('asks for the owner when a cashier goes above the limit', async () => {
  open({ cart: { ...cart, discount: { type: 'PERCENT', value: 20 } } })
  await userEvent.click(screen.getByRole('radio', { name: 'Card' }))
  expect(complete()).toBeDisabled()
  await userEvent.type(screen.getByLabelText(/Owner’s username/), 'owner')
  await userEvent.type(screen.getByLabelText(/Owner’s password/), 'secret-pass')
  expect(complete()).toBeEnabled()
})
