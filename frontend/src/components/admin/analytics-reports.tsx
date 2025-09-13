'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  ChartBarIcon, 
  DocumentArrowDownIcon,
  CalendarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  UsersIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline'

interface AnalyticsData {
  period: string
  users: number
  applications: number
  placements: number
  avgMatchScore: number
  responseTime: number
}

interface ReportConfig {
  type: 'users' | 'applications' | 'placements' | 'performance'
  period: 'daily' | 'weekly' | 'monthly' | 'yearly'
  startDate: string
  endDate: string
}

export default function AnalyticsReports() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([
    { period: '2024-01-01', users: 120, applications: 450, placements: 180, avgMatchScore: 85.2, responseTime: 142 },
    { period: '2024-01-02', users: 135, applications: 520, placements: 195, avgMatchScore: 87.1, responseTime: 138 },
    { period: '2024-01-03', users: 142, applications: 480, placements: 210, avgMatchScore: 86.8, responseTime: 145 },
    { period: '2024-01-04', users: 158, applications: 610, placements: 225, avgMatchScore: 88.3, responseTime: 140 },
    { period: '2024-01-05', users: 165, applications: 580, placements: 240, avgMatchScore: 89.1, responseTime: 135 },
    { period: '2024-01-06', users: 172, applications: 650, placements: 255, avgMatchScore: 87.9, responseTime: 148 },
    { period: '2024-01-07', users: 180, applications: 690, placements: 270, avgMatchScore: 88.7, responseTime: 142 }
  ])

  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    type: 'applications',
    period: 'daily',
    startDate: '2024-01-01',
    endDate: '2024-01-07'
  })

  const [selectedMetric, setSelectedMetric] = useState<keyof AnalyticsData>('applications')

  const calculateTrend = (data: number[]) => {
    if (data.length < 2) return 0
    const recent = data.slice(-3).reduce((a, b) => a + b, 0) / 3
    const previous = data.slice(-6, -3).reduce((a, b) => a + b, 0) / 3
    return ((recent - previous) / previous) * 100
  }

  const getMetricData = () => {
    return analyticsData.map(item => item[selectedMetric] as number)
  }

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />
    if (trend < 0) return <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />
    return <div className="h-4 w-4" />
  }

  const generateReport = () => {
    const reportData = {
      config: reportConfig,
      data: analyticsData,
      summary: {
        totalUsers: analyticsData.reduce((sum, item) => sum + item.users, 0),
        totalApplications: analyticsData.reduce((sum, item) => sum + item.applications, 0),
        totalPlacements: analyticsData.reduce((sum, item) => sum + item.placements, 0),
        avgMatchScore: analyticsData.reduce((sum, item) => sum + item.avgMatchScore, 0) / analyticsData.length,
        avgResponseTime: analyticsData.reduce((sum, item) => sum + item.responseTime, 0) / analyticsData.length
      }
    }

    // Simulate report download
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analytics-report-${reportConfig.type}-${reportConfig.period}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const metricOptions = [
    { key: 'users', label: 'Users', icon: UsersIcon, color: 'text-blue-600' },
    { key: 'applications', label: 'Applications', icon: BriefcaseIcon, color: 'text-green-600' },
    { key: 'placements', label: 'Placements', icon: CheckCircleIcon, color: 'text-purple-600' },
    { key: 'avgMatchScore', label: 'Match Score', icon: ChartBarIcon, color: 'text-yellow-600' },
    { key: 'responseTime', label: 'Response Time', icon: ClockIcon, color: 'text-red-600' }
  ]

  const currentData = getMetricData()
  const trend = calculateTrend(currentData)

  return (
    <div className="space-y-6">
      {/* Report Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Analytics & Reports</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
            <select
              value={reportConfig.type}
              onChange={(e) => setReportConfig(prev => ({ ...prev, type: e.target.value as ReportConfig['type'] }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="users">User Analytics</option>
              <option value="applications">Application Analytics</option>
              <option value="placements">Placement Analytics</option>
              <option value="performance">Performance Analytics</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Period</label>
            <select
              value={reportConfig.period}
              onChange={(e) => setReportConfig(prev => ({ ...prev, period: e.target.value as ReportConfig['period'] }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={reportConfig.startDate}
              onChange={(e) => setReportConfig(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={reportConfig.endDate}
              onChange={(e) => setReportConfig(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <button
          onClick={generateReport}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <DocumentArrowDownIcon className="h-4 w-4" />
          Generate Report
        </button>
      </div>

      {/* Metric Selection */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Select Metric to Analyze</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {metricOptions.map((option) => {
            const Icon = option.icon
            return (
              <button
                key={option.key}
                onClick={() => setSelectedMetric(option.key as keyof AnalyticsData)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  selectedMetric === option.key
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon className={`h-6 w-6 mx-auto mb-2 ${option.color}`} />
                <p className="text-sm font-medium text-gray-900">{option.label}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Analytics Visualization */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-md font-semibold text-gray-900">
            {metricOptions.find(m => m.key === selectedMetric)?.label} Trend
          </h4>
          <div className="flex items-center gap-2">
            {getTrendIcon(trend)}
            <span className={`text-sm font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend >= 0 ? '+' : ''}{trend.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Simple Bar Chart */}
        <div className="space-y-3">
          {analyticsData.map((item, index) => {
            const value = item[selectedMetric] as number
            const maxValue = Math.max(...currentData)
            const percentage = (value / maxValue) * 100

            return (
              <div key={item.period} className="flex items-center gap-4">
                <div className="w-20 text-sm text-gray-600">
                  {new Date(item.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className="bg-blue-600 h-6 rounded-full flex items-center justify-end pr-2"
                  >
                    <span className="text-white text-xs font-medium">
                      {selectedMetric === 'avgMatchScore' || selectedMetric === 'responseTime' 
                        ? value.toFixed(1) 
                        : value.toLocaleString()}
                    </span>
                  </motion.div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Total for Period</h5>
          <p className="text-2xl font-bold text-gray-900">
            {selectedMetric === 'avgMatchScore' || selectedMetric === 'responseTime'
              ? (currentData.reduce((a, b) => a + b, 0) / currentData.length).toFixed(1)
              : currentData.reduce((a, b) => a + b, 0).toLocaleString()}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Average per Day</h5>
          <p className="text-2xl font-bold text-gray-900">
            {(currentData.reduce((a, b) => a + b, 0) / currentData.length).toFixed(1)}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Peak Value</h5>
          <p className="text-2xl font-bold text-gray-900">
            {Math.max(...currentData).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 p-6">
        <h4 className="text-md font-semibold text-gray-900 mb-3">AI Insights</h4>
        <div className="space-y-2 text-sm text-gray-700">
          <p>• {trend >= 0 ? 'Positive' : 'Negative'} trend detected in {metricOptions.find(m => m.key === selectedMetric)?.label.toLowerCase()}</p>
          <p>• Peak performance occurred on {analyticsData[currentData.indexOf(Math.max(...currentData))].period}</p>
          <p>• {selectedMetric === 'applications' ? 'Application volume' : 'Metric performance'} is {trend >= 5 ? 'significantly above' : trend >= 0 ? 'above' : 'below'} average</p>
          {selectedMetric === 'placements' && (
            <p>• Placement success rate: {((currentData.reduce((a, b) => a + b, 0) / analyticsData.reduce((sum, item) => sum + item.applications, 0)) * 100).toFixed(1)}%</p>
          )}
        </div>
      </div>
    </div>
  )
}
