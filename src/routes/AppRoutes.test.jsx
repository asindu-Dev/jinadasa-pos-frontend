import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, it, vi } from 'vitest'
import * as authApi from '@/api/authApi'
import { ApiError, saveToken } from '@/api/axiosClient'
import { AuthProvider } from '@/context/AuthContext'
import { AppRoutes } from './AppRoutes'

vi.mock('@/api/authApi')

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
