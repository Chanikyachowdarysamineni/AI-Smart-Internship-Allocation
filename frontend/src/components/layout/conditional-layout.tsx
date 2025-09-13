'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/store'
import { useEffect } from 'react'
import Sidebar from './sidebar'
import Header from './header'

interface ConditionalLayoutProps {
  children: React.ReactNode
}

export default function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, user, isLoading } = useAuthStore()

  // Routes that should not show sidebar/header
  const publicRoutes = ['/', '/login', '/signup']
  const isPublicRoute = publicRoutes.includes(pathname)

  // Protected routes that require authentication
  const protectedRoutes = ['/dashboard', '/profile', '/internships', '/applications', '/analytics', '/settings', '/ai-recommendations', '/performance', '/opportunities', '/admin', '/allocation', '/students', '/companies', '/recommendations', '/resume-upload', '/verification', '/company-dashboard']
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))

  // Show loading spinner while authentication state is being determined
  if (isLoading && isProtectedRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Redirect unauthenticated users from protected routes
  // Redirect authenticated users from login/signup to dashboard
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated && isProtectedRoute) {
        router.push('/login')
      } else if (isAuthenticated && (pathname === '/login' || pathname === '/signup')) {
        // Small delay to ensure state has updated properly
        setTimeout(() => {
          router.replace('/dashboard')
        }, 100)
      }
    }
  }, [isAuthenticated, isProtectedRoute, router, isLoading, pathname])

  // Show sidebar/header only for authenticated users on protected routes
  const showNavigation = isAuthenticated && !isPublicRoute

  // Don't render protected content if user is not authenticated (and not loading)
  if (!isLoading && isProtectedRoute && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Access Denied</h2>
          <p className="text-muted-foreground">Please log in to access this page.</p>
        </div>
      </div>
    )
  }

  if (showNavigation) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />
        <div className="lg:pl-72">
          <Header />
          <main className="py-6">
            <div className="px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    )
  }

  // For public routes or unauthenticated users, show content without navigation
  return <>{children}</>
}
