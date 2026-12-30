import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuth } from '@/hooks/useAuth'
import LoginPage from '@/pages/auth/LoginPage'
import CustomerDetailsPage from '@/pages/customers/CustomerDetailsPage'
import CustomersPage from '@/pages/customers/CustomersPage'
import NotFoundPage from '@/pages/errors/NotFoundPage'
import HomePage from '@/pages/home/HomePage'
import IngredientDetailsPage from '@/pages/ingredients/IngredientDetailsPage'
import IngredientsPage from '@/pages/ingredients/IngredientsPage'
import PurchasesPage from '@/pages/ingredients/PurchasesPage'
import ExtrasPage from '@/pages/items/ExtrasPage'
import ItemFormPage from '@/pages/items/ItemFormPage'
import ItemsPage from '@/pages/items/ItemsPage'
import NewOrderPage from '@/pages/orders/NewOrderPage'
import OrderDetailsPage from '@/pages/orders/OrderDetailsPage'
import OrdersPage from '@/pages/orders/OrdersPage'
import DishReportPage from '@/pages/reports/DishReportPage'
import LowStockPage from '@/pages/reports/LowStockPage'
import RevenueReportPage from '@/pages/reports/RevenueReportPage'
import SettingsPage from '@/pages/settings/SettingsPage'
import UsersPage from '@/pages/settings/UsersPage'
import WelcomePage from '@/pages/welcome/WelcomePage'
import { OwnerRoute, ProtectedRoute } from './ProtectedRoute'

/** The owner starts with today's figures and a cashier with a new order. */
function StartPage() {
  const { isOwner } = useAuth()
  return isOwner ? <HomePage /> : <Navigate to="/orders/new" replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<StartPage />} />
          <Route path="welcome" element={<WelcomePage />} />
          <Route path="orders/new" element={<NewOrderPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="customers/:id" element={<CustomerDetailsPage />} />
          <Route element={<OwnerRoute />}>
            <Route path="items" element={<ItemsPage />} />
            <Route path="items/new" element={<ItemFormPage />} />
            <Route path="items/:id" element={<ItemFormPage />} />
            <Route path="extras" element={<ExtrasPage />} />
            <Route path="ingredients" element={<IngredientsPage />} />
            <Route path="ingredients/:id" element={<IngredientDetailsPage />} />
            <Route path="purchases" element={<PurchasesPage />} />
            <Route path="reports" element={<Navigate to="/reports/revenue" replace />} />
            <Route path="reports/revenue" element={<RevenueReportPage />} />
            <Route path="reports/dishes" element={<DishReportPage />} />
            <Route path="reports/low-stock" element={<LowStockPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="settings/users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
