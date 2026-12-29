import client from './axiosClient'

export const listIngredients = () => client.get('/ingredients')
export const getIngredient = (id) => client.get(`/ingredients/${id}`)
export const saveIngredient = ({ id, ...ingredient }) =>
  id ? client.put(`/ingredients/${id}`, ingredient) : client.post('/ingredients', ingredient)
export const listMovements = (id) => client.get(`/ingredients/${id}/movements`)
export const listCostCorrections = (id) => client.get(`/ingredients/${id}/cost-corrections`)
export const correctCost = (id, correction) => client.post(`/ingredients/${id}/cost-correction`, correction)

export const adjustStock = (adjustment) => client.post('/stock-adjustments', adjustment)

export const listPurchases = () => client.get('/purchases')
export const createPurchase = (purchase) => client.post('/purchases', purchase)
