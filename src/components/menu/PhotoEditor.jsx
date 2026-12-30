import { ImagePlus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { deletePhoto, savePhoto } from '@/api/itemsApi'
import { Button } from '@/components/ui/button'
import { openPhoto } from '@/lib/photo'
import { cn } from '@/lib/utils'
import { CropDialog } from './CropDialog'
import { ItemPhoto } from './ItemPhoto'

/** Adds, changes or removes one photo. It is saved at once. kind is "items", "variants" or "settings", and name says what is in the photo. */
export function PhotoEditor({ kind, item, name, className }) {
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
    <div className="flex flex-wrap items-center gap-4">
      <ItemPhoto kind={kind} item={{ id: item.id, imageVersion }} className={cn('w-64 rounded-lg border', className)} />
      <div className="grid gap-2">
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            aria-label={`${imageVersion ? 'Change' : 'Add'} photo of ${name}`}
            onClick={() => input.current.click()}
          >
            <ImagePlus /> {imageVersion ? 'Change photo' : 'Add photo'}
          </Button>
          {imageVersion && (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              aria-label={`Remove photo of ${name}`}
              onClick={() =>
                run(async () => {
                  setImageVersion((await deletePhoto(kind, item.id)).imageVersion)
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
        aria-label={`Photo file of ${name}`}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files[0]
          e.target.value = '' // so the same file can be chosen again
          if (file) run(async () => setCropping(await openPhoto(file)))
        }}
      />
      {cropping && (
        <CropDialog
          photo={cropping}
          onClose={() => setCropping(null)}
          onSave={async (photo) => {
            setImageVersion((await savePhoto(kind, item.id, photo)).imageVersion)
            setCropping(null)
            toast.success('Photo saved')
          }}
        />
      )}
    </div>
  )
}
