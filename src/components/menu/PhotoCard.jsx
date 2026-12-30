import { ImagePlus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { deleteItemImage, saveItemImage } from '@/api/itemsApi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { preparePhoto } from '@/lib/photo'
import { ItemPhoto } from './ItemPhoto'

/** Adds, changes or removes a dish photo. It is saved at once, separately from the rest of the form. */
export function PhotoCard({ item }) {
  const input = useRef(null)
  const [imageVersion, setImageVersion] = useState(item.imageVersion)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const run = async (action, message) => {
    setSaving(true)
    setError('')
    try {
      setImageVersion((await action()).imageVersion)
      toast.success(message)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Photo</CardTitle>
        <p className="text-sm text-muted-foreground">Shown on the order screen. The centre of the photo is used.</p>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-4">
        <ItemPhoto item={{ id: item.id, imageVersion }} className="h-30 w-48 rounded-lg border" />
        <div className="grid gap-2">
          <div className="flex gap-2">
            <Button type="button" variant="outline" disabled={saving} onClick={() => input.current.click()}>
              <ImagePlus /> {saving ? 'Saving...' : imageVersion ? 'Change photo' : 'Add photo'}
            </Button>
            {imageVersion && (
              <Button
                type="button"
                variant="ghost"
                disabled={saving}
                onClick={() => run(() => deleteItemImage(item.id), 'Photo removed')}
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
            if (file) run(async () => saveItemImage(item.id, await preparePhoto(file)), 'Photo saved')
          }}
        />
      </CardContent>
    </Card>
  )
}
