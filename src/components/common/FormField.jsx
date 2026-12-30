import { useField } from 'formik'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

/** Connects Formik to an input and shows its label, hint and error. Use `as` for selects and text areas. */
export function FormField({ name, label, hint, as: Control = Input, className, unit, children, ...props }) {
  const [field, meta] = useField(name)
  const error = meta.touched && meta.error
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined
  return (
    <div className={cn('grid gap-1.5', className)}>
      <Label htmlFor={name}>{label}</Label>
      <div className="relative">
        <Control
          id={name}
          {...field}
          {...props}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn('w-full', unit && 'pr-12')}
        >
          {children}
        </Control>
        {unit && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

/** A number box that shows the number keyboard on touch screens. */
export const NumberField = (props) => <FormField inputMode="decimal" autoComplete="off" {...props} />
