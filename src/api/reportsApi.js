import client from './axiosClient'

export const getLowStock = () => client.get('/reports/low-stock')
export const getRevenue = ({ period, date }) => client.get('/reports/revenue', { params: { period, date } })
export const getDishSales = ({ period, date }) => client.get('/reports/by-dish', { params: { period, date } })
