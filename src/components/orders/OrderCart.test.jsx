import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import * as itemsApi from '@/api/itemsApi'
import { CartProvider } from '@/context/CartContext'
import { useCart } from '@/hooks/useCart'
import { OrderCart } from './OrderCart'

vi.mock('@/api/itemsApi')

const drinks = {
  id: 2,
  name: 'Drinks',
  chooseInOrder: true,
  extras: [],
  variants: [
    { id: 21, name: 'Cola', price: 160, imageVersion: 'cola-1' },
    { id: 22, name: 'Pepsi', price: 160, imageVersion: 'pepsi-1' },
    { id: 23, name: 'Water', price: 160, imageVersion: null },
  ],
}

function AddDrink() {
  const { change } = useCart()
  return <button onClick={() => change({ type: 'add', item: drinks })}>Add drink</button>
}

beforeEach(() => {
  // Newer browsers return a promise here.
  Element.prototype.scrollIntoView = vi.fn(() => Promise.resolve())
  URL.createObjectURL = (photo) => `blob:${photo}`
  itemsApi.getPhoto.mockImplementation(async (kind, id) => `${kind}-${id}`)
})

it('shows the photo of the chosen drink and then allows payment', async () => {
  const { container } = render(
    <CartProvider>
      <AddDrink />
      <OrderCart onPay={vi.fn()} />
    </CartProvider>,
  )
  const photo = () => container.querySelector('img')?.getAttribute('src')
  const user = userEvent.setup()
  await user.click(screen.getByText('Add drink'))
  expect(screen.getByRole('button', { name: 'Pay' })).toBeDisabled()
  expect(photo()).toBeUndefined()

  await user.click(screen.getByRole('button', { name: 'Pepsi' }))
  await vi.waitFor(() => expect(photo()).toBe('blob:variants-22'))
  expect(screen.getByRole('button', { name: 'Pay' })).toBeEnabled()

  await user.click(screen.getByRole('button', { name: 'Cola' }))
  await vi.waitFor(() => expect(photo()).toBe('blob:variants-21'))
  await user.click(screen.getByRole('button', { name: 'Water' }))
  expect(photo()).toBeUndefined()
})
