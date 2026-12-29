import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import LoginPage from '@/pages/auth/LoginPage'
import NotFoundPage from '@/pages/errors/NotFoundPage'
import IngredientDetailsPage from '@/pages/ingredients/IngredientDetailsPage'
import IngredientsPage from '@/pages/ingredients/IngredientsPage'
import PurchasesPage from '@/pages/ingredients/PurchasesPage'
import ExtrasPage from '@/pages/items/ExtrasPage'
import ItemFormPage from '@/pages/items/ItemFormPage'
import ItemsPage from '@/pages/items/ItemsPage'
import SettingsPage from '@/pages/settings/SettingsPage'
import UsersPage from '@/pages/settings/UsersPage'
import { OwnerRoute, ProtectedRoute } from './ProtectedRoute'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<OwnerRoute />}>
            <Route index element={<Navigate to="/settings" replace />} />
            <Route path="items" element={<ItemsPage />} />
            <Route path="items/new" element={<ItemFormPage />} />
            <Route path="items/:id" element={<ItemFormPage />} />
            <Route path="extras" element={<ExtrasPage />} />
            <Route path="ingredients" element={<IngredientsPage />} />
            <Route path="ingredients/:id" element={<IngredientDetailsPage />} />
            <Route path="purchases" element={<PurchasesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="settings/users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
