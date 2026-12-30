import client from './axiosClient'

export const listItems = () => client.get('/items')
export const getItem = (id) => client.get(`/items/${id}`)
export const saveItem = ({ id, ...item }) => (id ? client.put(`/items/${id}`, item) : client.post('/items', item))

export const getItemImage = (id) => client.get(`/items/${id}/image`, { responseType: 'blob' })
export const saveItemImage = (id, photo) =>
  client.put(`/items/${id}/image`, photo, { headers: { 'Content-Type': 'application/octet-stream' } })
export const deleteItemImage = (id) => client.delete(`/items/${id}/image`)

export const listCategories = () => client.get('/categories')
export const saveCategory = ({ id, name, active }) =>
  id ? client.put(`/categories/${id}`, { name, active }) : client.post('/categories', { name, active })

export const listExtras = () => client.get('/extras')
export const saveExtra = ({ id, name, price, active }) =>
  id ? client.put(`/extras/${id}`, { name, price, active }) : client.post('/extras', { name, price, active })

/** kind is "variants" or "extras" */
export const getRecipe = (kind, id) => client.get(`/${kind}/${id}/recipe`)
export const saveRecipe = (kind, id, lines) => client.put(`/${kind}/${id}/recipe`, { lines })
