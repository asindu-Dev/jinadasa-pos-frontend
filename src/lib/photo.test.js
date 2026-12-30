import { describe, expect, it } from 'vitest'
import { cropArea } from './photo'

describe('cropArea', () => {
  it('cuts the sides of a wide photo', () => {
    expect(cropArea(2000, 1000, 640, 400)).toEqual({ x: 200, y: 0, width: 1600, height: 1000 })
  })
  it('cuts the top and bottom of a tall photo', () => {
    expect(cropArea(640, 1000, 640, 400)).toEqual({ x: 0, y: 300, width: 640, height: 400 })
  })
})
