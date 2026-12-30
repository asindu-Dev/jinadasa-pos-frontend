import { useEffect, useState } from 'react'
import { getItemImage } from '@/api/itemsApi'

/** Photos already loaded, by version. A new photo gets a new version, so an entry never goes out of date. */
const loaded = new Map()

/** Photos need the login token, so a plain image address does not work. Returns an address to show, or undefined. */
export function useItemImage(itemId, version) {
  const [image, setImage] = useState({})
  useEffect(() => {
    if (!version) return
    let current = true
    if (!loaded.has(version)) loaded.set(version, getItemImage(itemId).then(URL.createObjectURL))
    loaded.get(version).then(
      (url) => current && setImage({ version, url }),
      () => loaded.delete(version), // tried again the next time the dish is shown
    )
    return () => {
      current = false
    }
  }, [itemId, version])
  return version && image.version === version ? image.url : undefined
}
