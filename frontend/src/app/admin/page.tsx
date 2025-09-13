'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  UsersIcon, 
  DocumentTextIcon, 
  CheckCircleIcon, 
  ClockIcon,
  ServerIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  EyeIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline'
import { useAdminStore } from '@/lib/admin-store'
import LiveChart from '@/components/admin/live-chart'
import SystemHealth from '@/components/admin/system-health'
import UserManagement from '@/components/admin/user-management'
import AnalyticsReports from '@/components/admin/analytics-reports'

const MetricCard = ({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  color = 'blue',
  format = 'number'
}: {
  title: string
  value: number
  change?: number
  icon: any
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple'
  format?: 'number' | 'percentage' | 'time' | 'decimal'
}) => {
  const formatValue = (val: number) => {
    switch (format) {
      case 'percentage':
        return `${val.toFixed(1)}%`
      case 'time':
        return `${val}ms`
      case 'decimal':
        return val.toFixed(3)
      default:
        return val.toLocaleString()
    }
  }

  const colorClasses = {
    blue: 'bg-blue-500 text-blue-100',
    green: 'bg-green-500 text-green-100',
    yellow: 'bg-yellow-500 text-yellow-100',
    red: 'bg-red-500 text-red-100',
    purple: 'bg-purple-500 text-purple-100'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {formatValue(value)}
          </p>
          {change !== undefined && (
            <p className={`text-sm mt-2 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? '+' : ''}{change.toFixed(1)}% from last hour
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  )
}

const ActivityFeed = ({ activities }: { activities: any[] }) => {
  const getActivityIcon = (action: string) => {
    if (action.includes('Applied')) return DocumentTextIcon
    if (action.includes('Updated')) return UserGroupIcon
    if (action.includes('Viewed')) return EyeIcon
    if (action.includes('Uploaded')) return CheckCircleIcon
    if (action.includes('Interview')) return ClockIcon
    return UsersIcon
  }

  const getActivityColor = (action: string) => {
    if (action.includes('Applied')) return 'text-blue-500'
    if (action.includes('Updated')) return 'text-green-500'
    if (action.includes('Viewed')) return 'text-purple-500'
    if (action.includes('Uploaded')) return 'text-yellow-500'
    if (action.includes('Interview')) return 'text-red-500'
    return 'text-gray-500'
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Live Activity Feed</h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Live</span>
        </div>
      </div>
      
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {activities.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No recent activity</p>
        ) : (
          activities.map((activity) => {
            const Icon = getActivityIcon(activity.action)
            return (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
              >
                <div className={`p-2 rounded-full bg-white ${getActivityColor(activity.action)}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.userName}
                  </p>
                  <p className="text-sm text-gray-600">{activity.action}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.details}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const { metrics, userActivities, isLoading, updateMetrics, simulateLiveData } = useAdminStore()
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'analytics'>('overview')
  const [chartData, setChartData] = useState({
    activeUsers: [] as Array<{timestamp: string, value: number}>,
    responseTime: [] as Array<{timestamp: string, value: number}>,
    errorRate: [] as Array<{timestamp: string, value: number}>
  })

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        simulateLiveData()
        
        // Update chart data
        const now = new Date().toISOString()
        setChartData(prev => ({
          activeUsers: [...prev.activeUsers, { timestamp: now, value: metrics.activeUsers }].slice(-20),
          responseTime: [...prev.responseTime, { timestamp: now, value: metrics.responseTime }].slice(-20),
          errorRate: [...prev.errorRate, { timestamp: now, value: metrics.errorRate * 100 }].slice(-20)
        }))
      }, 5000) // Update every 5 seconds

      return () => clearInterval(interval)
    }
  }, [autoRefresh, simulateLiveData, metrics])

  const handleManualRefresh = () => {
    updateMetrics()
    simulateLiveData()
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">System overview and live metrics</p>
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Auto-refresh</span>
          </label>
          <button
            onClick={handleManualRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">System Status</h2>
            <p className="text-blue-100 mt-1">All systems operational</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm">Online</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <ServerIcon className="h-5 w-5" />
              <span className="text-sm font-medium">Uptime</span>
            </div>
            <p className="text-2xl font-bold mt-2">{metrics.systemUptime}%</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <ClockIcon className="h-5 w-5" />
              <span className="text-sm font-medium">Response Time</span>
            </div>
            <p className="text-2xl font-bold mt-2">{metrics.responseTime}ms</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <ExclamationTriangleIcon className="h-5 w-5" />
              <span className="text-sm font-medium">Error Rate</span>
            </div>
            <p className="text-2xl font-bold mt-2">{(metrics.errorRate * 100).toFixed(2)}%</p>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Users"
          value={metrics.totalUsers}
          change={2.5}
          icon={UsersIcon}
          color="blue"
        />
        <MetricCard
          title="Active Users"
          value={metrics.activeUsers}
          change={5.2}
          icon={UserGroupIcon}
          color="green"
        />
        <MetricCard
          title="Total Applications"
          value={metrics.totalApplications}
          change={8.1}
          icon={DocumentTextIcon}
          color="purple"
        />
        <MetricCard
          title="Successful Placements"
          value={metrics.successfulPlacements}
          change={12.3}
          icon={CheckCircleIcon}
          color="green"
        />
      </div>

      {/* Live Charts and System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <LiveChart 
            title="Active Users" 
            data={chartData.activeUsers} 
            color="#10B981" 
          />
          <LiveChart 
            title="Response Time (ms)" 
            data={chartData.responseTime} 
            color="#F59E0B" 
          />
          <LiveChart 
            title="Error Rate (%)" 
            data={chartData.errorRate} 
            color="#EF4444" 
          />
        </div>
        
        <div className="space-y-6">
          <SystemHealth />
          <ActivityFeed activities={userActivities} />
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {[
              { key: 'overview', label: 'System Overview' },
              { key: 'users', label: 'User Management' },
              { key: 'analytics', label: 'Analytics & Reports' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Live Charts and System Health */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <LiveChart 
                    title="Active Users" 
                    data={chartData.activeUsers} 
                    color="#10B981" 
                  />
                  <LiveChart 
                    title="Response Time (ms)" 
                    data={chartData.responseTime} 
                    color="#F59E0B" 
                  />
                  <LiveChart 
                    title="Error Rate (%)" 
                    data={chartData.errorRate} 
                    color="#EF4444" 
                  />
                </div>
                
                <div className="space-y-6">
                  <SystemHealth />
                  <ActivityFeed activities={userActivities} />
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Statistics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {((metrics.successfulPlacements / metrics.totalApplications) * 100).toFixed(1)}%
                    </p>
                    <p className="text-sm text-gray-600">Success Rate</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {Math.floor(metrics.totalApplications / 30)}
                    </p>
                    <p className="text-sm text-gray-600">Daily Applications</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      {Math.floor(metrics.activeUsers / metrics.totalUsers * 100)}%
                    </p>
                    <p className="text-sm text-gray-600">User Engagement</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-yellow-600">
                      {metrics.responseTime}ms
                    </p>
                    <p className="text-sm text-gray-600">Avg Response</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && <UserManagement />}
          
          {activeTab === 'analytics' && <AnalyticsReports />}
        </div>
      </div>
    </div>
  )
}
