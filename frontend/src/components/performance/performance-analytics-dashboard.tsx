'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { 
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  StarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  UsersIcon,
  CalendarIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline'
import { useTeamManagementStore } from '@/lib/team-management-store'

interface PerformanceAnalyticsDashboardProps {
  userId?: string
  teamId?: string
}

export default function PerformanceAnalyticsDashboard({ userId, teamId }: PerformanceAnalyticsDashboardProps) {
  const { 
    members, 
    teams, 
    performanceMetrics, 
    feedback,
    getPerformanceByUser,
    getFeedbackForUser,
    getTeamAnalytics 
  } = useTeamManagementStore()
  
  const [selectedPeriod, setSelectedPeriod] = useState('2024-Q1')
  const [viewMode, setViewMode] = useState<'individual' | 'team' | 'comparison'>('individual')
  const [selectedMetric, setSelectedMetric] = useState<'overall' | 'tasks' | 'quality' | 'collaboration'>('overall')

  // Get performance data
  const userPerformance = userId ? getPerformanceByUser(userId) : []
  const userFeedback = userId ? getFeedbackForUser(userId) : []
  const teamAnalytics = teamId ? getTeamAnalytics(teamId) : null
  const selectedUser = userId ? members.find(m => m.id === userId) : null
  const selectedTeam = teamId ? teams.find(t => t.id === teamId) : null

  // Calculate analytics
  const analytics = useMemo(() => {
    if (viewMode === 'individual' && selectedUser) {
      const currentMetrics = userPerformance.find(p => p.period === selectedPeriod)
      const previousPeriod = userPerformance.find(p => p.period === '2023-Q4')
      
      return {
        currentRating: currentMetrics?.metrics.overallRating || selectedUser.performance.rating,
        previousRating: previousPeriod?.metrics.overallRating || 0,
        completedTasks: selectedUser.performance.completedTasks,
        ongoingTasks: selectedUser.performance.ongoingTasks,
        overdueTasks: selectedUser.performance.overdueTasks,
        feedbackCount: userFeedback.length,
        positiveFeedback: userFeedback.filter(f => f.category === 'recognition' || f.category === 'strengths').length,
        improvementAreas: userFeedback.filter(f => f.category === 'improvements').length,
        goals: currentMetrics?.goals || [],
        achievements: currentMetrics?.achievements || []
      }
    } else if (viewMode === 'team' && selectedTeam) {
      const teamMembers = members.filter(m => selectedTeam.members.includes(m.id))
      const avgRating = teamMembers.reduce((acc, m) => acc + m.performance.rating, 0) / teamMembers.length
      const totalTasks = teamMembers.reduce((acc, m) => acc + m.performance.completedTasks, 0)
      
      return {
        averageRating: avgRating,
        totalMembers: teamMembers.length,
        totalTasks,
        completionRate: selectedTeam.metrics.completionRate,
        activeProjects: selectedTeam.metrics.activeProjects,
        teamFeedback: feedback.filter(f => f.teamId === teamId).length
      }
    }
    return null
  }, [viewMode, selectedUser, selectedTeam, userPerformance, userFeedback, selectedPeriod, members, feedback, teamId])

  const getMetricColor = (value: number, threshold: { good: number; average: number }) => {
    if (value >= threshold.good) return 'text-green-600'
    if (value >= threshold.average) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />
    if (current < previous) return <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />
    return <div className="h-4 w-4" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ChartBarIcon className="h-6 w-6 text-blue-600" />
            Performance Analytics
          </h2>
          <p className="text-gray-600">Track performance metrics, goals, and improvement areas</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="2024-Q1">Q1 2024</option>
            <option value="2023-Q4">Q4 2023</option>
            <option value="2023-Q3">Q3 2023</option>
          </select>
          
          <div className="flex bg-gray-100 rounded-lg p-1">
            {[
              { id: 'individual', name: 'Individual', icon: UsersIcon },
              { id: 'team', name: 'Team', icon: UsersIcon },
              { id: 'comparison', name: 'Compare', icon: ChartBarIcon }
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setViewMode(mode.id as any)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === mode.id
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <mode.icon className="h-4 w-4" />
                {mode.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Individual Performance View */}
      {viewMode === 'individual' && selectedUser && analytics && (
        <div className="space-y-6">
          {/* User Info Card */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-xl font-bold">
                {selectedUser.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold">{selectedUser.name}</h3>
                <p className="text-blue-100">{selectedUser.role.replace('_', ' ')} • {selectedUser.department}</p>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="flex items-center gap-1">
                    <CalendarIcon className="h-4 w-4" />
                    Joined {new Date(selectedUser.joinDate).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <StarIcon className="h-4 w-4" />
                    {analytics.currentRating?.toFixed(1) || '0.0'} rating
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{analytics.currentRating?.toFixed(1) || '0.0'}</div>
                <div className="text-blue-100 text-sm flex items-center gap-1">
                  Overall Rating
                  {analytics.currentRating && analytics.previousRating && getTrendIcon(analytics.currentRating, analytics.previousRating)}
                </div>
              </div>
            </div>
          </div>

          {/* Performance Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed Tasks</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.completedTasks}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-gray-600">{analytics.ongoingTasks} ongoing</span>
                {(analytics.overdueTasks || 0) > 0 && (
                  <span className="text-sm text-red-600">• {analytics.overdueTasks} overdue</span>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Feedback Received</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.feedbackCount}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <StarIcon className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-green-600">{analytics.positiveFeedback} positive</span>
                <span className="text-sm text-yellow-600">• {analytics.improvementAreas} improvement</span>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Goals Progress</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {(analytics.goals || []).filter(g => g.status === 'completed').length}/{(analytics.goals || []).length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <ClockIcon className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full"
                  style={{ 
                    width: `${(analytics.goals || []).length > 0 ? ((analytics.goals || []).filter(g => g.status === 'completed').length / (analytics.goals || []).length) * 100 : 0}%` 
                  }}
                />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Achievements</p>
                  <p className="text-2xl font-bold text-gray-900">{(analytics.achievements || []).length}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <StarIcon className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">This period</p>
            </div>
          </div>

          {/* Performance Chart Placeholder */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
              <div className="flex gap-2">
                {[
                  { id: 'overall', name: 'Overall' },
                  { id: 'tasks', name: 'Tasks' },
                  { id: 'quality', name: 'Quality' },
                  { id: 'collaboration', name: 'Collaboration' }
                ].map((metric) => (
                  <button
                    key={metric.id}
                    onClick={() => setSelectedMetric(metric.id as any)}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      selectedMetric === metric.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {metric.name}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <ChartBarIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">Performance Chart</h4>
              <p className="text-gray-600">Interactive performance trends chart will be displayed here</p>
            </div>
          </div>

          {/* Goals and Achievements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Goals */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Goals</h3>
              <div className="space-y-4">
                {(analytics.goals || []).map((goal) => (
                  <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{goal.title}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        goal.status === 'completed' ? 'bg-green-100 text-green-800' :
                        goal.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        goal.status === 'overdue' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {goal.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{goal.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex-1 mr-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{goal.progress}%</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Due: {new Date(goal.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Achievements</h3>
              <div className="space-y-3">
                {(analytics.achievements || []).map((achievement, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                      <StarIcon className="h-4 w-4 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{achievement}</p>
                      <p className="text-sm text-gray-600">{selectedPeriod}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Team Performance View */}
      {viewMode === 'team' && selectedTeam && analytics && (
        <div className="space-y-6">
          {/* Team Overview */}
          <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-2">{selectedTeam.name}</h3>
                <p className="text-green-100 mb-4">{selectedTeam.description}</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <UsersIcon className="h-4 w-4" />
                    {analytics.totalMembers} members
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircleIcon className="h-4 w-4" />
                    {analytics.completionRate}% completion rate
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{analytics.averageRating?.toFixed(1) || '0.0'}</div>
                <div className="text-green-100 text-sm">Team Average</div>
              </div>
            </div>
          </div>

          {/* Team Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.totalTasks}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Completed this period</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Projects</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.activeProjects}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <ChartBarIcon className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Currently in progress</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Team Feedback</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.teamFeedback}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <StarIcon className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Feedback exchanges</p>
            </div>
          </div>

          {/* Team Performance Chart */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Team Performance Overview</h3>
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <ChartBarIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">Team Analytics Chart</h4>
              <p className="text-gray-600">Team performance trends and member comparisons will be displayed here</p>
            </div>
          </div>
        </div>
      )}

      {/* Comparison View */}
      {viewMode === 'comparison' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Comparison</h3>
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <UsersIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">Comparison Tool</h4>
            <p className="text-gray-600">Select team members to compare their performance metrics side by side</p>
          </div>
        </div>
      )}
    </div>
  )
}
