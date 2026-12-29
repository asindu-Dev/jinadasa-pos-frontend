import { useField } from 'formik'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

export function SwitchField({ name, label, hint }) {
  const [field, , helpers] = useField(name)
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3">
      <div>
        <Label htmlFor={name}>{label}</Label>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      <Switch id={name} checked={field.value} onCheckedChange={helpers.setValue} />
    </div>
  )
}
