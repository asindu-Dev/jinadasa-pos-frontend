import client from './axiosClient'

export const searchCustomers = (search = '') => client.get('/customers', { params: { search } })
export const getCustomer = (id) => client.get(`/customers/${id}`)
export const listCustomerOrders = (id) => client.get(`/customers/${id}/orders`)
export const saveCustomer = ({ id, name, phone, note, active }) => {
  const body = { name, phone, note, active }
  return id ? client.put(`/customers/${id}`, body) : client.post('/customers', body)
}
