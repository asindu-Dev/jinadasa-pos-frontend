import { Form, Formik } from 'formik'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

/**
 * A Formik form that checks values with Yup, sends the converted values to `onSubmit`,
 * and shows errors from the server beside their fields.
 */
export function AppForm({ initialValues, schema, onSubmit, submitLabel, onCancel, children, className = 'grid gap-4' }) {
  async function submit(values, helpers) {
    try {
      await onSubmit(schema.cast(values), helpers)
    } catch (error) {
      if (!error.code) throw error
      helpers.setErrors(error.fieldErrors ?? {})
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
            <Button type="submit" disabled={form.isSubmitting}>
              {form.isSubmitting && <Loader2 className="animate-spin" />}
              {submitLabel}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  )
}
