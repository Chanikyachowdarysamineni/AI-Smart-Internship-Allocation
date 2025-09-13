'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ClockIcon, 
  CheckCircleIcon, 
  ExclamationCircleIcon,
  CalendarIcon,
  BellIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'
import { useApplicationsStore } from '@/lib/store'

interface StatusTrackerProps {
  applicationId: string
}

export default function StatusTracker({ applicationId }: StatusTrackerProps) {
  const { applications, simulateStatusUpdates } = useApplicationsStore()
  const [isRefreshing, setIsRefreshing] = useState(false)
  
  const application = applications.find(app => app.id === applicationId)
  
  useEffect(() => {
    // Set up real-time status checking
    const interval = setInterval(() => {
      simulateStatusUpdates()
    }, 30000) // Check every 30 seconds
    
    return () => clearInterval(interval)
  }, [simulateStatusUpdates])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    simulateStatusUpdates()
    setTimeout(() => setIsRefreshing(false), 1000)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Applied':
        return <ClockIcon className="h-5 w-5 text-blue-500" />
      case 'Under Review':
        return <ExclamationCircleIcon className="h-5 w-5 text-yellow-500" />
      case 'Interview Scheduled':
        return <CalendarIcon className="h-5 w-5 text-purple-500" />
      case 'Accepted':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'Rejected':
        return <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Applied':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'Under Review':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'Interview Scheduled':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'Accepted':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'Rejected':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)

    if (diffHours < 1) {
      const diffMins = Math.floor(diffMs / (1000 * 60))
      return `${diffMins} minutes ago`
    } else if (diffHours < 24) {
      return `${diffHours} hours ago`
    } else {
      return `${diffDays} days ago`
    }
  }

  if (!application) {
    return <div className="text-gray-500">Application not found</div>
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <BellIcon className="h-6 w-6 text-blue-500" />
          <h3 className="text-lg font-semibold text-gray-900">Application Status</h3>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ArrowPathIcon className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Current Status */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          {getStatusIcon(application.status)}
          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(application.status)}`}>
            {application.status}
          </span>
        </div>
        <p className="text-gray-600 text-sm">{application.nextStep}</p>
        {application.estimatedResponseTime && (
          <p className="text-gray-500 text-xs mt-1">
            Expected response: {application.estimatedResponseTime}
          </p>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{application.progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div 
            className="bg-blue-600 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${application.progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Timeline */}
      <div>
        <h4 className="font-medium text-gray-900 mb-4">Status Timeline</h4>
        <div className="space-y-4">
          <AnimatePresence>
            {application.timeline.map((update, index) => (
              <motion.div
                key={update.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-4"
              >
                <div className="flex-shrink-0 mt-1">
                  {getStatusIcon(update.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {update.status}
                    </span>
                    {update.automated && (
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                        Auto
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{update.message}</p>
                  <p className="text-xs text-gray-400">{formatTimestamp(update.timestamp)}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Important Dates */}
      {(application.interviewDate || application.offerDeadline) && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="font-medium text-gray-900 mb-3">Important Dates</h4>
          <div className="space-y-2">
            {application.interviewDate && (
              <div className="flex items-center gap-2 text-sm">
                <CalendarIcon className="h-4 w-4 text-purple-500" />
                <span className="text-gray-600">Interview:</span>
                <span className="font-medium text-gray-900">{application.interviewDate}</span>
              </div>
            )}
            {application.offerDeadline && (
              <div className="flex items-center gap-2 text-sm">
                <ClockIcon className="h-4 w-4 text-red-500" />
                <span className="text-gray-600">Offer Deadline:</span>
                <span className="font-medium text-gray-900">{application.offerDeadline}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
