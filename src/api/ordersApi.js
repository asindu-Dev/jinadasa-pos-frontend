import client from './axiosClient'

export const checkStock = (lines) => client.post('/orders/check-stock', { lines })
export const createOrder = (order) => client.post('/orders', order)
export const getOrder = (id) => client.get(`/orders/${id}`)
export const searchOrders = ({ date, search, page }) =>
  client.get('/orders', { params: { date: date || undefined, search, page } })
export const cancelOrder = (id, reason) => client.post(`/orders/${id}/cancel`, { reason })
