'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Toast } from '@/components/ui/toast'
import { useAuthStore, User } from '@/lib/store'
import Link from 'next/link'

// Base schema for all user types
const baseSignupSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  userType: z.enum(['student', 'private_company', 'government_company'] as const),
  agreeToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms and conditions'),
})

// Student-specific schema
const studentSignupSchema = baseSignupSchema.extend({
  department: z.string().min(1, 'Please select your department'),
  year: z.string().min(1, 'Please select your year'),
  skills: z.string().optional(),
  studentId: z.string().optional(),
})

// Company-specific schema
const companySignupSchema = baseSignupSchema.extend({
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  designation: z.string().min(2, 'Designation is required'),
  companySize: z.string().min(1, 'Please select company size'),
  industry: z.string().min(1, 'Please select industry'),
  website: z.string().url('Please enter a valid website URL').optional().or(z.literal('')),
})

// Create dynamic schema based on user type
const createSignupSchema = (userType: string) => {
  const baseSchema = baseSignupSchema.refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })

  if (userType === 'student') {
    return studentSignupSchema.refine((data) => data.password === data.confirmPassword, {
      message: "Passwords don't match",
      path: ["confirmPassword"],
    })
  }
  
  if (userType === 'private_company' || userType === 'government_company') {
    return companySignupSchema.refine((data) => data.password === data.confirmPassword, {
      message: "Passwords don't match",
      path: ["confirmPassword"],
    })
  }

  return baseSchema
}

type SignupForm = z.infer<typeof studentSignupSchema> | z.infer<typeof companySignupSchema>

const departments = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
  'Marketing',
  'Economics',
  'Other'
]

const years = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'Graduate'
]

const companySizes = [
  '1-10 employees',
  '11-50 employees',
  '51-200 employees',
  '201-500 employees',
  '501-1000 employees',
  '1000+ employees'
]

const industries = [
  'Technology',
  'Finance',
  'Healthcare',
  'Education',
  'Manufacturing',
  'Retail',
  'Consulting',
  'Government',
  'Non-profit',
  'Other'
]

export default function SignupPage() {
  const [userType, setUserType] = useState<'student' | 'private_company' | 'government_company'>('student')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success')
  const { signup, isLoading } = useAuthStore()
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    watch,
    reset,
  } = useForm<any>({
    resolver: zodResolver(createSignupSchema(userType)),
    defaultValues: {
      userType: userType
    }
  })

  const password = watch('password', '')

  // Reset form when user type changes
  const handleUserTypeChange = (newUserType: 'student' | 'private_company' | 'government_company') => {
    setUserType(newUserType)
    reset({
      userType: newUserType,
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      agreeToTerms: false
    })
  }

  const getPasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    return strength
  }

  const passwordStrength = getPasswordStrength(password)
  const getStrengthText = () => {
    switch (passwordStrength) {
      case 0:
      case 1:
        return 'Very Weak'
      case 2:
        return 'Weak'
      case 3:
        return 'Good'
      case 4:
        return 'Strong'
      case 5:
        return 'Very Strong'
      default:
        return 'Very Weak'
    }
  }

  const getStrengthColor = () => {
    switch (passwordStrength) {
      case 0:
      case 1:
        return 'bg-red-500'
      case 2:
        return 'bg-orange-500'
      case 3:
        return 'bg-yellow-500'
      case 4:
        return 'bg-green-500'
      case 5:
        return 'bg-emerald-500'
      default:
        return 'bg-gray-300'
    }
  }

  const onSubmit = async (data: any) => {
    try {
      // Create user data based on type
      let userData: Omit<User, 'id'>
      
      if (userType === 'student') {
        userData = {
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          role: 'student',
          department: data.department,
          skills: data.skills ? data.skills.split(',').map((s: string) => s.trim()) : [],
          preferences: [],
          studentId: data.studentId || undefined,
        }
      } else {
        userData = {
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          role: userType,
          companyName: data.companyName,
          companyType: userType === 'government_company' ? 'government' : 'private',
          department: data.designation,
        }
      }
      
      await signup(userData, data.password)
      
      // Show success message - ConditionalLayout will handle redirect
      setToastMessage('Account created successfully! Redirecting to dashboard...')
      setToastType('success')
      setShowToast(true)
    } catch (error: any) {
      console.error('Signup error:', error)
      setToastMessage(error.message || 'Failed to create account. Please try again.')
      setToastType('error')
      setShowToast(true)
      setError('root', {
        message: error.message || 'Failed to create account. Please try again.',
      })
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl"
      >
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
            className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4"
          >
            <span className="text-white font-bold text-2xl">AI</span>
          </motion.div>
          <h1 className="text-3xl font-bold text-gray-900">Join AI Smart Allocation</h1>
          <p className="text-gray-600 mt-2">Create your account and get started with intelligent opportunity matching</p>
        </div>

        {/* User Type Selection */}
        <div className="mb-8">
          <div className="flex justify-center">
            <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1">
              <button
                type="button"
                onClick={() => handleUserTypeChange('student')}
                className={`px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  userType === 'student'
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => handleUserTypeChange('private_company')}
                className={`px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  userType === 'private_company'
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Private Company
              </button>
              <button
                type="button"
                onClick={() => handleUserTypeChange('government_company')}
                className={`px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  userType === 'government_company'
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Government
              </button>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              Create {userType === 'student' ? 'Student' : userType === 'private_company' ? 'Company' : 'Government'} Account
            </CardTitle>
            <CardDescription>
              {userType === 'student' 
                ? 'Fill in your details to find internship opportunities'
                : userType === 'private_company'
                ? 'Register your company to post internship opportunities'
                : 'Create a government account to manage public sector opportunities'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Name Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    {...register('firstName')}
                    type="text"
                    id="firstName"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                    placeholder="John"
                    suppressHydrationWarning
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{String(errors.firstName.message)}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    {...register('lastName')}
                    type="text"
                    id="lastName"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                    placeholder="Doe"
                    suppressHydrationWarning
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{String(errors.lastName.message)}</p>
                  )}
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  {...register('email')}
                  type="email"
                  id="email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                  placeholder={userType === 'student' ? 'john@university.edu' : userType === 'private_company' ? 'john@company.com' : 'john@gov.in'}
                  suppressHydrationWarning
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{String(errors.email.message)}</p>
                )}
              </div>

              {/* User Type Specific Fields */}
              {userType === 'student' ? (
                <>
                  {/* Student Fields */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-2">
                        Department
                      </label>
                      <select
                        {...register('department')}
                        id="department"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 transition-colors duration-200"
                        suppressHydrationWarning
                      >
                        <option value="">Select Department</option>
                        {departments.map((dept) => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                      {errors.department && (
                        <p className="mt-1 text-sm text-red-600">{String(errors.department.message)}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-2">
                        Academic Year
                      </label>
                      <select
                        {...register('year')}
                        id="year"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 transition-colors duration-200"
                        suppressHydrationWarning
                      >
                        <option value="">Select Year</option>
                        {years.map((year) => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                      {errors.year && (
                        <p className="mt-1 text-sm text-red-600">{String(errors.year.message)}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-2">
                      Student ID (Optional)
                    </label>
                    <input
                      {...register('studentId')}
                      type="text"
                      id="studentId"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                      placeholder="e.g., CS2021001"
                      suppressHydrationWarning
                    />
                  </div>

                  <div>
                    <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-2">
                      Skills (Optional)
                      <span className="text-xs text-gray-500 ml-1">- Separate with commas</span>
                    </label>
                    <textarea
                      {...register('skills')}
                      id="skills"
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white resize-none transition-colors duration-200"
                      placeholder="e.g., React, Python, Data Analysis, Project Management..."
                    />
                  </div>
                </>
              ) : (
                <>
                  {/* Company Fields */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
                        {userType === 'government_company' ? 'Organization Name' : 'Company Name'}
                      </label>
                      <input
                        {...register('companyName')}
                        type="text"
                        id="companyName"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                        placeholder={userType === 'government_company' ? 'Ministry of Technology' : 'Tech Corp Inc.'}
                        suppressHydrationWarning
                      />
                      {errors.companyName && (
                        <p className="mt-1 text-sm text-red-600">{String(errors.companyName.message)}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="designation" className="block text-sm font-medium text-gray-700 mb-2">
                        Your Designation
                      </label>
                      <input
                        {...register('designation')}
                        type="text"
                        id="designation"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                        placeholder="HR Manager, Director, etc."
                        suppressHydrationWarning
                      />
                      {errors.designation && (
                        <p className="mt-1 text-sm text-red-600">{String(errors.designation.message)}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="companySize" className="block text-sm font-medium text-gray-700 mb-2">
                        {userType === 'government_company' ? 'Organization Size' : 'Company Size'}
                      </label>
                      <select
                        {...register('companySize')}
                        id="companySize"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 transition-colors duration-200"
                        suppressHydrationWarning
                      >
                        <option value="">Select Size</option>
                        {companySizes.map((size) => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                      {errors.companySize && (
                        <p className="mt-1 text-sm text-red-600">{String(errors.companySize.message)}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="industry" className="block text-sm font-medium text-gray-700 mb-2">
                        Industry/Sector
                      </label>
                      <select
                        {...register('industry')}
                        id="industry"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 transition-colors duration-200"
                        suppressHydrationWarning
                      >
                        <option value="">Select Industry</option>
                        {industries.map((industry) => (
                          <option key={industry} value={industry}>{industry}</option>
                        ))}
                      </select>
                      {errors.industry && (
                        <p className="mt-1 text-sm text-red-600">{String(errors.industry.message)}</p>
                      )}
                    </div>
                  </div>

                  {userType === 'private_company' && (
                    <div>
                      <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-2">
                        Company Website (Optional)
                      </label>
                      <input
                        {...register('website')}
                        type="url"
                        id="website"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                        placeholder="https://www.company.com"
                        suppressHydrationWarning
                      />
                      {errors.website && (
                        <p className="mt-1 text-sm text-red-600">{String(errors.website.message)}</p>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Password Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      {...register('password')}
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                      placeholder="Enter password"
                      suppressHydrationWarning
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                      suppressHydrationWarning
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-600">{String(errors.password.message)}</p>
                  )}
                  {password && (
                    <div className="mt-2">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-gray-500">Password strength:</span>
                        <span className={`text-xs font-medium ${
                          passwordStrength <= 2 ? 'text-red-600' : 
                          passwordStrength <= 3 ? 'text-yellow-600' : 'text-green-600'
                        }`}>
                          {getStrengthText()}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor()}`}
                          style={{ width: `${(passwordStrength / 5) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      {...register('confirmPassword')}
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white transition-colors duration-200"
                      placeholder="Confirm password"
                      suppressHydrationWarning
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      suppressHydrationWarning
                    >
                      {showConfirmPassword ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{String(errors.confirmPassword.message)}</p>
                  )}
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="flex items-start">
                <input
                  {...register('agreeToTerms')}
                  id="agreeToTerms"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                />
                <label htmlFor="agreeToTerms" className="ml-2 block text-sm text-gray-900">
                  I agree to the{' '}
                  <button type="button" className="text-blue-600 hover:text-blue-500 underline">
                    Terms and Conditions
                  </button>{' '}
                  and{' '}
                  <button type="button" className="text-blue-600 hover:text-blue-500 underline">
                    Privacy Policy
                  </button>
                </label>
              </div>
              {errors.agreeToTerms && (
                <p className="text-sm text-red-600">{String(errors.agreeToTerms.message)}</p>
              )}

              {/* Error Message */}
              {errors.root && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 rounded-md p-4 flex items-start space-x-3"
                >
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-red-800">Error creating account</h3>
                    <p className="text-sm text-red-700 mt-1">{errors.root.message}</p>
                  </div>
                </motion.div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-base transition-all duration-200 ease-in-out transform hover:scale-[1.02] disabled:scale-100 disabled:opacity-70"
                disabled={isLoading}
                suppressHydrationWarning
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  'Create Account'
                )}
              </Button>
            </form>

            {/* Sign In Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                  Sign in here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Toast Notification */}
        <Toast
          message={toastMessage}
          type={toastType}
          isVisible={showToast}
          onClose={() => setShowToast(false)}
        />
      </motion.div>
    </div>
  )
}
