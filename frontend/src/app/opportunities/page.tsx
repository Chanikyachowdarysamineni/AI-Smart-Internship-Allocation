'use client'

import { useAuthStore } from '@/lib/store'
import OpportunityDashboard from '@/components/opportunity/opportunity-dashboard'

export default function OpportunitiesPage() {
  const { user } = useAuthStore()

  // Check if user has project manager or admin role
  const hasAccess = user?.role === 'project_manager' || user?.role === 'admin'

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You need project manager or admin privileges to access this page.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OpportunityDashboard />
      </div>
    </div>
  )
}
