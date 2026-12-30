import client from './axiosClient'

export const listItems = () => client.get('/items')
export const getItem = (id) => client.get(`/items/${id}`)
export const saveItem = ({ id, ...item }) => (id ? client.put(`/items/${id}`, item) : client.post('/items', item))

/** Photos. kind is "items", "variants" or "settings". The settings have one photo, of the hotel, without an id. */
const photoPath = (kind, id) => (kind === 'settings' ? '/settings/image' : `/${kind}/${id}/image`)
export const getPhoto = (kind, id) => client.get(photoPath(kind, id), { responseType: 'blob' })
export const savePhoto = (kind, id, photo) =>
  client.put(photoPath(kind, id), photo, { headers: { 'Content-Type': 'application/octet-stream' } })
export const deletePhoto = (kind, id) => client.delete(photoPath(kind, id))

export const listCategories = () => client.get('/categories')
export const saveCategory = ({ id, name, active }) =>
  id ? client.put(`/categories/${id}`, { name, active }) : client.post('/categories', { name, active })

export const listExtras = () => client.get('/extras')
export const saveExtra = ({ id, name, price, active }) =>
  id ? client.put(`/extras/${id}`, { name, price, active }) : client.post('/extras', { name, price, active })

/** kind is "variants" or "extras" */
export const getRecipe = (kind, id) => client.get(`/${kind}/${id}/recipe`)
export const saveRecipe = (kind, id, lines) => client.put(`/${kind}/${id}/recipe`, { lines })
