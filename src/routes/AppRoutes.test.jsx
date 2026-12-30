import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, it, vi } from 'vitest'
import * as authApi from '@/api/authApi'
import { ApiError, saveToken } from '@/api/axiosClient'
import * as itemsApi from '@/api/itemsApi'
import * as settingsApi from '@/api/settingsApi'
import { AuthProvider } from '@/context/AuthContext'
import { AppRoutes } from './AppRoutes'

vi.mock('@/api/authApi')
vi.mock('@/api/itemsApi')
vi.mock('@/api/settingsApi')

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )

beforeEach(() => vi.resetAllMocks())

it('sends people who are not signed in to the login page', async () => {
  open('/settings/users')
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
})

it('does not let a cashier open owner pages', async () => {
  saveToken('t')
  authApi.getCurrentUser.mockResolvedValue({ id: 2, username: 'nimal', role: 'CASHIER' })
  open('/settings/users')
  expect(await screen.findByText('Only the owner can open this page')).toBeInTheDocument()
})

it('introduces the hotel to a cashier from the logo', async () => {
  saveToken('t')
  authApi.getCurrentUser.mockResolvedValue({ id: 2, username: 'nimal', role: 'CASHIER' })
  settingsApi.getSettings.mockResolvedValue({ hotelName: 'Test Hotel', address: 'Kandy', phone: '', footerMessage: '', openingHours: '8.00 - 12.00', foundedYear: 2000 })
  itemsApi.listItems.mockResolvedValue([])
  open('/settings')
  await userEvent.click(await screen.findByRole('link', { name: 'About the hotel' }))
  expect(await screen.findByRole('heading', { name: 'Test Hotel' })).toBeInTheDocument()
  expect(screen.getByText('Kandy')).toBeInTheDocument()
  expect(screen.getByText('8.00 - 12.00')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Since 2000' })).toBeInTheDocument()
  // Empty details are left out, and only the owner can edit them.
  expect(screen.queryByText('Call us')).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Edit details' })).not.toBeInTheDocument()
})

it('checks the login form before sending it', async () => {
  open('/login')
  await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }))
  expect(await screen.findByText('Enter your username')).toBeInTheDocument()
  expect(authApi.login).not.toHaveBeenCalled()
})

it('stays on the login page when the password is wrong', async () => {
  authApi.login.mockRejectedValue(new ApiError({ status: 401, code: 'INVALID_CREDENTIALS', message: 'Wrong' }))
  open('/login')
  await userEvent.type(await screen.findByLabelText('Username'), 'nimal')
  await userEvent.type(screen.getByLabelText('Password'), 'wrong-one')
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  await vi.waitFor(() => expect(authApi.login).toHaveBeenCalled())
  expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
})
