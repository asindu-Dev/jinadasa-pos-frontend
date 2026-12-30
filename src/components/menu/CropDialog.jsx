import { Expand, Shrink, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { FormDialog } from '@/components/common/FormDialog'
import { Button } from '@/components/ui/button'
import { drawPhoto, limitView, PHOTO_HEIGHT, PHOTO_WIDTH, toJpeg, zoomLimits, zoomTo } from '@/lib/photo'

const KEY_STEP = 16
const ZOOM_STEP = 1.1

/** Chooses which part of a photo to use. The preview is exactly the picture that is saved. */
export function CropDialog({ photo, onClose, onSave }) {
  const canvas = useRef(null)
  const drag = useRef(null)
  const limits = zoomLimits(photo)
  const [view, setView] = useState({ zoom: limits.fill, x: 0, y: 0 })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => drawPhoto(canvas.current, photo, view), [photo, view])

  const zoom = (change) => setView((v) => zoomTo(photo, v, change(v.zoom)))
  const move = (x, y) => setView((v) => limitView(photo, { ...v, x: v.x + x, y: v.y + y }))

  const onPointerMove = (e) => {
    if (!drag.current) return
    // The preview can be smaller on the screen than the saved photo.
    const scale = PHOTO_WIDTH / canvas.current.clientWidth
    move((e.clientX - drag.current.x) * scale, (e.clientY - drag.current.y) * scale)
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const stopDrag = () => {
    drag.current = null
  }
  const onKeyDown = (e) => {
    const action = {
      ArrowLeft: () => move(-KEY_STEP, 0),
      ArrowRight: () => move(KEY_STEP, 0),
      ArrowUp: () => move(0, -KEY_STEP),
      ArrowDown: () => move(0, KEY_STEP),
      '+': () => zoom((z) => z * ZOOM_STEP),
      '=': () => zoom((z) => z * ZOOM_STEP),
      '-': () => zoom((z) => z / ZOOM_STEP),
    }[e.key]
    if (!action) return
    e.preventDefault()
    action()
  }
  const save = async () => {
    setSaving(true)
    setError('')
    try {
      await onSave(await toJpeg(canvas.current))
    } catch (e) {
      setError(e.message)
      setSaving(false)
    }
  }

  return (
    <FormDialog title="Adjust photo" description="Drag the photo to move it. Use the slider to zoom." onClose={onClose}>
      <canvas
        ref={canvas}
        width={PHOTO_WIDTH}
        height={PHOTO_HEIGHT}
        role="img"
        aria-label="Photo preview. Move it with the arrow keys and zoom with plus and minus."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, y: e.clientY }
        }}
        onPointerMove={onPointerMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onWheel={(e) => zoom((z) => (e.deltaY < 0 ? z * ZOOM_STEP : z / ZOOM_STEP))}
        className="w-full cursor-grab touch-none rounded-lg border outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
      />
      <div className="flex items-center gap-3">
        <ZoomOut className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          type="range"
          aria-label="Zoom"
          min={limits.min}
          max={limits.max}
          step="any"
          value={view.zoom}
          onChange={(e) => zoom(() => Number(e.target.value))}
          className="h-11 w-full cursor-pointer accent-primary"
        />
        <ZoomIn className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={() => zoom(() => limits.min)}>
          <Shrink /> Whole photo
        </Button>
        <Button type="button" variant="outline" onClick={() => zoom(() => limits.fill)}>
          <Expand /> Fill the frame
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" disabled={saving} onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" disabled={saving} onClick={save}>
          {saving ? 'Saving...' : 'Save photo'}
        </Button>
      </div>
    </FormDialog>
  )
}
