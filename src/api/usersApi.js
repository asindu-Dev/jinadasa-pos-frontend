import client from './axiosClient'

export const listUsers = () => client.get('/users')
export const createUser = (user) => client.post('/users', user)
export const updateUser = (id, user) => client.put(`/users/${id}`, user)
