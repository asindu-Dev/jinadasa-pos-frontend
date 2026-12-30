import { FormField } from './FormField'
import { NativeSelect } from '@/components/ui/native-select'

/** options: [{ value, label }] */
export const SelectField = ({ options, placeholder, ...props }) => (
  <FormField as={NativeSelect} {...props}>
    {placeholder && <option value="">{placeholder}</option>}
    {options.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </FormField>
)
