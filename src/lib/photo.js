const WIDTH = 640
const HEIGHT = 400

/** The largest centred part of a photo that has the shape of the target. */
export function cropArea(width, height, targetWidth = WIDTH, targetHeight = HEIGHT) {
  const scale = Math.min(width / targetWidth, height / targetHeight)
  const w = targetWidth * scale
  const h = targetHeight * scale
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h }
}

/** Crops and shrinks a photo from a phone or camera, so the order screen stays fast. */
export async function preparePhoto(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('This file is not a photo that can be used. Choose a JPEG, PNG or WebP.')
  }
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')
  context.fillStyle = 'white' // behind transparent images
  context.fillRect(0, 0, WIDTH, HEIGHT)
  const area = cropArea(bitmap.width, bitmap.height)
  context.drawImage(bitmap, area.x, area.y, area.width, area.height, 0, 0, WIDTH, HEIGHT)
  bitmap.close()
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
}
