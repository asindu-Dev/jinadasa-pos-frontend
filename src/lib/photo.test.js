import { describe, expect, it } from 'vitest'
import { limitView, placePhoto, zoomLimits, zoomTo } from './photo'

const wide = { width: 1600, height: 500 } // twice as wide as the 640 x 400 frame
const tall = { width: 640, height: 800 }

describe('photo crop', () => {
  it('shows the whole photo at zoom 1', () => {
    expect(placePhoto(wide, { zoom: 1, x: 0, y: 0 })).toEqual({ x: 0, y: 100, width: 640, height: 200 })
    expect(placePhoto(tall, { zoom: 1, x: 0, y: 0 })).toEqual({ x: 160, y: 0, width: 320, height: 400 })
  })
  it('covers the frame at the fill zoom', () => {
    const { fill } = zoomLimits(tall)
    expect(fill).toBe(2)
    expect(placePhoto(tall, { zoom: fill, x: 0, y: 0 })).toEqual({ x: 0, y: -200, width: 640, height: 800 })
  })
  it('stops at the edge of the photo', () => {
    expect(limitView(tall, { zoom: 2, x: 50, y: 900 })).toEqual({ zoom: 2, x: 0, y: 200 })
    expect(limitView(wide, { zoom: 2, x: -900, y: 10 })).toEqual({ zoom: 2, x: -320, y: 0 })
    expect(limitView(wide, { zoom: 1, x: 40, y: 40 })).toEqual({ zoom: 1, x: 0, y: 0 })
  })
  it('keeps the middle of the picture when zooming, within the limits', () => {
    expect(zoomTo(tall, { zoom: 2, x: 0, y: 100 }, 4)).toEqual({ zoom: 4, x: 0, y: 200 })
    expect(zoomTo(tall, { zoom: 2, x: 0, y: 100 }, 99).zoom).toBe(8)
    expect(zoomTo(tall, { zoom: 2, x: 0, y: 100 }, 0)).toEqual({ zoom: 1, x: 0, y: 0 })
  })
})
