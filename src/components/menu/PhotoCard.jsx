import { ImagePlus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { deleteItemImage, saveItemImage } from '@/api/itemsApi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { openPhoto } from '@/lib/photo'
import { CropDialog } from './CropDialog'
import { ItemPhoto } from './ItemPhoto'

/** Adds, changes or removes a dish photo. It is saved at once, separately from the rest of the form. */
export function PhotoCard({ item }) {
  const input = useRef(null)
  const [imageVersion, setImageVersion] = useState(item.imageVersion)
  const [cropping, setCropping] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Photo</CardTitle>
        <p className="text-sm text-muted-foreground">
          Shown on the order screen. After choosing a photo, you can move, zoom and crop it.
        </p>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-4">
        <ItemPhoto item={{ id: item.id, imageVersion }} className="w-64 rounded-lg border" />
        <div className="grid gap-2">
          <div className="flex gap-2">
            <Button type="button" variant="outline" disabled={busy} onClick={() => input.current.click()}>
              <ImagePlus /> {imageVersion ? 'Change photo' : 'Add photo'}
            </Button>
            {imageVersion && (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    setImageVersion((await deleteItemImage(item.id)).imageVersion)
                    toast.success('Photo removed')
                  })
                }
              >
                <Trash2 /> Remove
              </Button>
            )}
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Photo file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files[0]
            e.target.value = '' // so the same file can be chosen again
            if (file) run(async () => setCropping(await openPhoto(file)))
          }}
        />
      </CardContent>
      {cropping && (
        <CropDialog
          photo={cropping}
          onClose={() => setCropping(null)}
          onSave={async (photo) => {
            setImageVersion((await saveItemImage(item.id, photo)).imageVersion)
            setCropping(null)
            toast.success('Photo saved')
          }}
        />
      )}
    </Card>
  )
}
