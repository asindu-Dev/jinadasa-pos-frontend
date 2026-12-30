import { Navigate, Outlet, useLocation } from 'react-router'
import { ErrorState, LoadingState } from '@/components/common/States'
import { useAuth } from '@/hooks/useAuth'
import AccessDeniedPage from '@/pages/errors/AccessDeniedPage'

export function ProtectedRoute() {
  const { user, checking, error, retry } = useAuth()
  const location = useLocation()
  if (checking) {
    return (
      <div className="p-10">
        <LoadingState />
      </div>
    )
  }
  if (error) return <ErrorState error={error} onRetry={retry} />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function OwnerRoute() {
  const { isOwner } = useAuth()
  return isOwner ? <Outlet /> : <AccessDeniedPage />
}
