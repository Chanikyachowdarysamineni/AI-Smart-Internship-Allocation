'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  AcademicCapIcon,
  BuildingOfficeIcon,
  BuildingLibraryIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore } from '@/lib/store'

const roleConfig = {
  student: {
    title: 'Student',
    icon: AcademicCapIcon,
    color: 'from-blue-500 to-cyan-500',
    description: 'Find your perfect internship with AI-powered matching'
  },
  private_company: {
    title: 'Private Company',
    icon: BuildingOfficeIcon,
    color: 'from-purple-500 to-pink-500',
    description: 'Post internships and find the best talent'
  },
  government_company: {
    title: 'Government Organization',
    icon: BuildingLibraryIcon,
    color: 'from-green-500 to-emerald-500',
    description: 'Connect with students for public sector opportunities'
  }
}

export default function AuthPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, signup } = useAuthStore()
  
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState<'student' | 'private_company' | 'government_company'>('student')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    phone: ''
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const role = searchParams.get('role') as 'student' | 'private_company' | 'government_company'
    if (role && roleConfig[role]) {
      setSelectedRole(role)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        role: selectedRole,
        phone: formData.phone,
        ...(selectedRole !== 'student' && { 
          companyName: formData.companyName,
          companyType: selectedRole === 'private_company' ? 'private' as const : 'government' as const
        })
      }

      if (isLogin) {
        await login(formData.email, formData.password)
      } else {
        await signup(userData, formData.password)
      }

      // Redirect based on role
      if (selectedRole === 'student') {
        router.push('/dashboard')
      } else {
        router.push('/company-dashboard')
      }
    } catch (error) {
      console.error('Auth error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const currentRole = roleConfig[selectedRole]

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <span className="text-xl font-bold">Smart Allocation</span>
          </Link>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className={`mx-auto w-16 h-16 rounded-full bg-gradient-to-r ${currentRole.color} flex items-center justify-center mb-4`}>
              <currentRole.icon className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              {isLogin ? 'Sign In' : 'Create Account'}
            </h1>
            <p className="text-muted-foreground mt-2">
              {isLogin ? 'Welcome back!' : `Join as ${currentRole.title}`}
            </p>
          </motion.div>
        </div>

        {/* Role Selection */}
        <Card className="mb-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Selected Role</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(roleConfig).map(([key, role]) => (
                <button
                  key={key}
                  onClick={() => setSelectedRole(key as any)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedRole === key
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <role.icon className={`h-6 w-6 mx-auto mb-2 ${
                    selectedRole === key ? 'text-blue-500' : 'text-gray-400'
                  }`} />
                  <div className={`text-xs font-medium ${
                    selectedRole === key ? 'text-blue-700 dark:text-blue-300' : 'text-gray-600'
                  }`}>
                    {role.title.split(' ')[0]}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Auth Form */}
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {selectedRole === 'student' ? 'Full Name' : 'Contact Person Name'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                      placeholder="Enter your name"
                    />
                  </div>

                  {selectedRole !== 'student' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        {selectedRole === 'private_company' ? 'Company Name' : 'Organization Name'}
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.companyName}
                        onChange={(e) => handleInputChange('companyName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                        placeholder="Enter organization name"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                      placeholder="Enter phone number"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="h-4 w-4 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full bg-gradient-to-r ${currentRole.color} hover:opacity-90 text-white`}
              >
                {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800 font-medium mb-2">Demo Credentials:</p>
              <div className="space-y-1">
                <p className="text-xs text-blue-700"><strong>Student:</strong> demo@example.com / password123</p>
                <p className="text-xs text-blue-700"><strong>Private Company:</strong> company@example.com / password123</p>
                <p className="text-xs text-blue-700"><strong>Government:</strong> gov@example.com / password123</p>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-blue-600 hover:text-blue-500"
              >
                {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
