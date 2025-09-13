'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  UserIcon,
  StarIcon,
  TrophyIcon,
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftRightIcon,
  CalendarIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline'
import { useTeamManagementStore } from '@/lib/team-management-store'

interface IndividualPerformanceProfileProps {
  userId: string
}

export default function IndividualPerformanceProfile({ userId }: IndividualPerformanceProfileProps) {
  const { 
    members, 
    performanceMetrics, 
    feedback,
    getPerformanceByUser,
    getFeedbackForUser 
  } = useTeamManagementStore()
  
  const [activeTab, setActiveTab] = useState<'overview' | 'goals' | 'feedback' | 'skills'>('overview')
  
  const member = members.find(m => m.id === userId)
  const userPerformance = getPerformanceByUser(userId)
  const userFeedback = getFeedbackForUser(userId)
  const latestPerformance = userPerformance[0]

  if (!member) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <UserIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">User Not Found</h3>
        <p className="text-gray-600">The requested user profile could not be found.</p>
      </div>
    )
  }

  const getSkillLevel = (skill: string) => {
    // Mock skill proficiency calculation
    const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
    return levels[Math.floor(Math.random() * levels.length)]
  }

  const getPerformanceColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600 bg-green-100'
    if (rating >= 4.0) return 'text-blue-600 bg-blue-100'
    if (rating >= 3.5) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-8 text-white">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
            {member.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{member.name}</h1>
            <p className="text-indigo-100 text-lg mb-4">{member.role.replace('_', ' ')} • {member.department}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-indigo-200">Joined</div>
                <div className="font-semibold">{new Date(member.joinDate).toLocaleDateString()}</div>
              </div>
              <div>
                <div className="text-indigo-200">Status</div>
                <div className="font-semibold capitalize">{member.status}</div>
              </div>
              <div>
                <div className="text-indigo-200">Rating</div>
                <div className="font-semibold">{member.performance.rating.toFixed(1)}/5.0</div>
              </div>
              <div>
                <div className="text-indigo-200">Tasks</div>
                <div className="font-semibold">{member.performance.completedTasks} completed</div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{member.performance.rating.toFixed(1)}</div>
            <div className="text-indigo-200">Overall Rating</div>
            <div className="flex items-center gap-1 mt-2">
              {[...Array(5)].map((_, i) => (
                <StarIcon
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(member.performance.rating)
                      ? 'text-yellow-300 fill-current'
                      : 'text-indigo-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed Tasks</p>
              <p className="text-2xl font-bold text-gray-900">{member.performance.completedTasks}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />
            <span className="text-sm text-green-600">+12% this month</span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ongoing Tasks</p>
              <p className="text-2xl font-bold text-gray-900">{member.performance.ongoingTasks}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ClockIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Currently active</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Feedback Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {userFeedback.length > 0 
                  ? (userFeedback.reduce((acc, f) => acc + (f.rating || 0), 0) / userFeedback.filter(f => f.rating).length).toFixed(1)
                  : 'N/A'
                }
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <ChatBubbleLeftRightIcon className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">{userFeedback.length} feedback received</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue Tasks</p>
              <p className={`text-2xl font-bold ${member.performance.overdueTasks > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                {member.performance.overdueTasks}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              member.performance.overdueTasks > 0 ? 'bg-red-100' : 'bg-gray-100'
            }`}>
              <ExclamationTriangleIcon className={`w-6 h-6 ${
                member.performance.overdueTasks > 0 ? 'text-red-600' : 'text-gray-400'
              }`} />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Needs attention</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', name: 'Overview', icon: ChartBarIcon },
              { id: 'goals', name: 'Goals & Progress', icon: TrophyIcon },
              { id: 'feedback', name: 'Feedback', icon: ChatBubbleLeftRightIcon },
              { id: 'skills', name: 'Skills', icon: AcademicCapIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Performance Metrics */}
              {latestPerformance && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Breakdown</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(latestPerformance.metrics).map(([key, value]) => {
                      if (key === 'overallRating') return null
                      return (
                        <div key={key} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700 capitalize">
                              {key.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPerformanceColor(value / 20)}`}>
                              {value}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-indigo-600 h-2 rounded-full"
                              style={{ width: `${value}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Recent Activity */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircleIcon className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">Completed Project Alpha</h4>
                      <p className="text-sm text-gray-600">Successfully delivered the frontend components ahead of schedule</p>
                      <p className="text-xs text-gray-500 mt-1">2 days ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <ChatBubbleLeftRightIcon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">Received Positive Feedback</h4>
                      <p className="text-sm text-gray-600">Team lead praised code quality and collaboration skills</p>
                      <p className="text-xs text-gray-500 mt-1">1 week ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Goals Tab */}
          {activeTab === 'goals' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Goals & Progress</h3>
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">
                  Add Goal
                </button>
              </div>
              
              {latestPerformance?.goals ? (
                <div className="space-y-4">
                  {latestPerformance.goals.map((goal) => (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border border-gray-200 rounded-lg p-6"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="text-lg font-medium text-gray-900">{goal.title}</h4>
                          <p className="text-gray-600 mt-1">{goal.description}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          goal.status === 'completed' ? 'bg-green-100 text-green-800' :
                          goal.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                          goal.status === 'overdue' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {goal.status.replace('_', ' ')}
                        </span>
                      </div>
                      
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">Progress</span>
                          <span className="text-sm font-medium text-gray-900">{goal.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div 
                            className={`h-3 rounded-full ${
                              goal.status === 'completed' ? 'bg-green-500' :
                              goal.status === 'overdue' ? 'bg-red-500' :
                              'bg-indigo-500'
                            }`}
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>Due: {new Date(goal.dueDate).toLocaleDateString()}</span>
                        <div className="flex gap-2">
                          <button className="text-indigo-600 hover:text-indigo-800">Edit</button>
                          <button className="text-red-600 hover:text-red-800">Delete</button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <TrophyIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No Goals Set</h4>
                  <p className="text-gray-600">Set performance goals to track progress and achievements.</p>
                </div>
              )}
            </div>
          )}

          {/* Feedback Tab */}
          {activeTab === 'feedback' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Feedback History</h3>
              
              {userFeedback.length > 0 ? (
                <div className="space-y-4">
                  {userFeedback.map((feedback) => (
                    <div key={feedback.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            feedback.category === 'recognition' ? 'bg-green-100 text-green-800' :
                            feedback.category === 'improvements' ? 'bg-yellow-100 text-yellow-800' :
                            feedback.category === 'strengths' ? 'bg-blue-100 text-blue-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {feedback.category}
                          </span>
                          <span className="text-sm text-gray-500">{feedback.type}</span>
                        </div>
                        {feedback.rating && (
                          <div className="flex items-center gap-1">
                            <StarIcon className="h-4 w-4 text-yellow-500" />
                            <span className="font-medium">{feedback.rating}/5</span>
                          </div>
                        )}
                      </div>
                      
                      <h4 className="font-medium text-gray-900 mb-2">{feedback.title}</h4>
                      <p className="text-gray-700 mb-4">{feedback.content}</p>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>From: {feedback.isAnonymous ? 'Anonymous' : 'Team Member'}</span>
                        <span>{new Date(feedback.createdDate).toLocaleDateString()}</span>
                      </div>
                      
                      {feedback.response && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                          <h5 className="font-medium text-gray-900 mb-2">Response:</h5>
                          <p className="text-gray-700">{feedback.response.content}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ChatBubbleLeftRightIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No Feedback Yet</h4>
                  <p className="text-gray-600">Feedback from colleagues and supervisors will appear here.</p>
                </div>
              )}
            </div>
          )}

          {/* Skills Tab */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Skills & Expertise</h3>
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">
                  Add Skill
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {member.skills.map((skill, index) => {
                  const level = getSkillLevel(skill)
                  const proficiency = ['Beginner', 'Intermediate', 'Advanced', 'Expert'].indexOf(level) + 1
                  
                  return (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">{skill}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          level === 'Expert' ? 'bg-purple-100 text-purple-800' :
                          level === 'Advanced' ? 'bg-blue-100 text-blue-800' :
                          level === 'Intermediate' ? 'bg-green-100 text-green-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {level}
                        </span>
                      </div>
                      
                      <div className="mb-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-indigo-600 h-2 rounded-full"
                            style={{ width: `${(proficiency / 4) * 100}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Proficiency: {proficiency}/4</span>
                        <span>Last updated: 2 weeks ago</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
