/** Every dish photo is saved in this size. ItemPhoto is shown in the same 8:5 shape, so nothing more is cut off. */
export const PHOTO_WIDTH = 640
export const PHOTO_HEIGHT = 400
const CLOSEST = 4

export const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

/**
 * Zoom limits. At 1 the whole photo is visible, and at `fill` it just covers the frame.
 */
export function zoomLimits({ width, height }) {
  const [a, b] = [PHOTO_WIDTH / width, PHOTO_HEIGHT / height]
  const fill = Math.max(a, b) / Math.min(a, b)
  return { min: 1, fill, max: fill * CLOSEST }
}

/** Where to draw the photo. The view is { zoom, x, y }, with x and y as the distance from the centre. */
export function placePhoto(photo, view) {
  const scale = Math.min(PHOTO_WIDTH / photo.width, PHOTO_HEIGHT / photo.height) * view.zoom
  const width = photo.width * scale
  const height = photo.height * scale
  return { x: (PHOTO_WIDTH - width) / 2 + view.x, y: (PHOTO_HEIGHT - height) / 2 + view.y, width, height }
}

/** Keeps the zoom in its limits, and the photo against the frame so that moving it never leaves a gap. */
export function limitView(photo, view) {
  const { min, max } = zoomLimits(photo)
  const zoom = clamp(view.zoom, min, max)
  const { width, height } = placePhoto(photo, { zoom, x: 0, y: 0 })
  const spareX = Math.max(0, (width - PHOTO_WIDTH) / 2)
  const spareY = Math.max(0, (height - PHOTO_HEIGHT) / 2)
  // Adding 0 turns -0 into 0.
  return { zoom, x: clamp(view.x, -spareX, spareX) + 0, y: clamp(view.y, -spareY, spareY) + 0 }
}

/** Zooms around the middle of the frame. */
export function zoomTo(photo, view, zoom) {
  const { min, max } = zoomLimits(photo)
  const next = clamp(zoom, min, max)
  const ratio = next / view.zoom
  return limitView(photo, { zoom: next, x: view.x * ratio, y: view.y * ratio })
}

export async function openPhoto(file) {
  try {
    return await createImageBitmap(file)
  } catch {
    throw new Error('This file is not a photo that can be used. Choose a JPEG, PNG or WebP.')
  }
}

export function drawPhoto(canvas, photo, view) {
  const context = canvas.getContext('2d')
  context.fillStyle = 'white' // beside a whole photo, and behind transparent ones
  context.fillRect(0, 0, PHOTO_WIDTH, PHOTO_HEIGHT)
  context.imageSmoothingQuality = 'high'
  const { x, y, width, height } = placePhoto(photo, view)
  context.drawImage(photo, x, y, width, height)
}

export const toJpeg = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
