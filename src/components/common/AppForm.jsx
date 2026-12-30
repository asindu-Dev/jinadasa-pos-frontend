import { Form, Formik, setIn } from 'formik'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

/**
 * A Formik form that checks values with Yup, sends the converted values to `onSubmit`,
 * and shows errors from the server beside their fields.
 */
export function AppForm({ initialValues, schema, onSubmit, submitLabel, onCancel, children, className = 'grid gap-4', wideSubmit }) {
  async function submit(values, helpers) {
    try {
      await onSubmit(schema.cast(values), helpers)
    } catch (error) {
      if (!error.code) throw error
      // Turns "variants[0].price" into the nested shape Formik expects.
      helpers.setErrors(Object.entries(error.fieldErrors ?? {}).reduce((all, [path, text]) => setIn(all, path, text), {}))
      toast.error(error.message)
    }
  }
  return (
    <Formik initialValues={initialValues} validationSchema={schema} onSubmit={submit}>
      {(form) => (
        <Form className={className} noValidate>
          {typeof children === 'function' ? children(form) : children}
          <div className="flex justify-end gap-2 pt-2">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              size={wideSubmit ? 'lg' : 'default'}
              className={wideSubmit && 'flex-1'}
              disabled={form.isSubmitting}
            >
              {form.isSubmitting && <Loader2 className="animate-spin" />}
              {submitLabel}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  )
}
