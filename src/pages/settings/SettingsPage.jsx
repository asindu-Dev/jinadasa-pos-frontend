import { toast } from 'sonner'
import { getSettings, updateSettings } from '@/api/settingsApi'
import { AppForm } from '@/components/common/AppForm'
import { AsyncContent } from '@/components/common/AsyncContent'
import { FormField, NumberField } from '@/components/common/FormField'
import { PageHeader } from '@/components/common/PageHeader'
import { Page } from '@/components/layout/AppLayout'
import { SectionTabs } from '@/components/layout/SectionTabs'
import { Card, CardContent } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'
import { settingsSchema } from '@/validation/userSchemas'
import { settingsTabs } from './settingsTabs'

export default function SettingsPage() {
  const settings = useApi(getSettings)
  return (
    <Page>
      <PageHeader title="Settings" />
      <SectionTabs tabs={settingsTabs} />
      <AsyncContent result={settings}>
        {(data) => (
          <Card className="max-w-2xl">
            <CardContent>
              <AppForm
                initialValues={data}
                schema={settingsSchema}
                submitLabel="Save settings"
                onSubmit={async (values) => {
                  await updateSettings(values)
                  toast.success('Settings saved')
                }}
              >
                <FormField name="hotelName" label="Hotel name" hint="Printed at the top of every bill" />
                <FormField name="address" label="Address" />
                <FormField name="phone" label="Phone" />
                <FormField name="footerMessage" label="Message at the end of the bill" />
                <NumberField
                  name="cashierDiscountLimit"
                  label="Largest discount a cashier can give"
                  unit="%"
                  hint="Larger discounts need your password. Also applies to Rs. discounts."
                />
                <NumberField
                  name="fullPortionPrice"
                  label="Extra price for a full portion (Rs.)"
                  hint="Added to the normal price of every dish that can be ordered as full."
                />
                <NumberField
                  name="fullPortionRecipePercent"
                  label="Ingredients used by a full portion"
                  unit="%"
                  hint="Compared with the normal recipe. 150% means half as much again. Used for stock and profit."
                />
              </AppForm>
            </CardContent>
          </Card>
        )}
      </AsyncContent>
    </Page>
  )
}
