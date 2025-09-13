'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  UsersIcon,
  ChartBarIcon,
  StarIcon,
  TrophyIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  CalendarIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline'
import { useTeamManagementStore } from '@/lib/team-management-store'

interface TeamDashboardProps {
  teamId?: string
}

export default function TeamDashboard({ teamId }: TeamDashboardProps) {
  const { 
    teams, 
    members, 
    feedback, 
    activities,
    getTeamAnalytics,
    getFeedbackByTeam,
    getActivitiesByTeam 
  } = useTeamManagementStore()
  
  const [selectedTeam, setSelectedTeam] = useState(teamId || teams[0]?.id || '')
  const [activeTab, setActiveTab] = useState<'overview' | 'members' | 'performance' | 'activities'>('overview')

  const currentTeam = teams.find(team => team.id === selectedTeam)
  const teamMembers = members.filter(member => currentTeam?.members.includes(member.id))
  const teamAnalytics = selectedTeam ? getTeamAnalytics(selectedTeam) : null
  const teamFeedback = selectedTeam ? getFeedbackByTeam(selectedTeam) : []
  const teamActivities = selectedTeam ? getActivitiesByTeam(selectedTeam) : []

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'team_lead': return 'bg-purple-100 text-purple-800'
      case 'senior_member': return 'bg-blue-100 text-blue-800'
      case 'member': return 'bg-green-100 text-green-800'
      case 'intern': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'inactive': return 'bg-gray-100 text-gray-800'
      case 'on_leave': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPerformanceColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600'
    if (rating >= 4.0) return 'text-blue-600'
    if (rating >= 3.5) return 'text-yellow-600'
    return 'text-red-600'
  }

  if (!currentTeam) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <UsersIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Teams Found</h3>
        <p className="text-gray-600">Create a team to get started with team management.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <UsersIcon className="h-6 w-6 text-blue-600" />
            Team Dashboard
          </h2>
          <p className="text-gray-600">Manage teams, track performance, and foster collaboration</p>
        </div>
        
        {/* Team Selector */}
        <div className="flex items-center gap-3">
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {teams.map(team => (
              <option key={team.id} value={team.id}>{team.name}</option>
            ))}
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <PlusIcon className="h-4 w-4" />
            Add Member
          </button>
        </div>
      </div>

      {/* Team Info Card */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-semibold mb-2">{currentTeam.name}</h3>
            <p className="text-blue-100 mb-4">{currentTeam.description}</p>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1">
                <UsersIcon className="h-4 w-4" />
                {currentTeam.metrics.totalMembers} members
              </span>
              <span className="flex items-center gap-1">
                <BriefcaseIcon className="h-4 w-4" />
                {currentTeam.metrics.activeProjects} projects
              </span>
              <span className="flex items-center gap-1">
                <CheckCircleIcon className="h-4 w-4" />
                {currentTeam.metrics.completionRate}% completion
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{currentTeam.metrics.averageRating.toFixed(1)}</div>
            <div className="text-blue-100 text-sm">Team Rating</div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Members</p>
              <p className="text-2xl font-bold text-gray-900">
                {teamMembers.filter(m => m.status === 'active').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <UsersIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {teamMembers.filter(m => m.status === 'on_leave').length} on leave
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Performance</p>
              <p className="text-2xl font-bold text-gray-900">
                {(teamMembers.reduce((acc, m) => acc + m.performance.rating, 0) / teamMembers.length || 0).toFixed(1)}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Out of 5.0</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Feedback Count</p>
              <p className="text-2xl font-bold text-gray-900">{teamFeedback.length}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <ChatBubbleLeftRightIcon className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {teamFeedback.filter(f => f.status === 'pending').length} pending
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed Tasks</p>
              <p className="text-2xl font-bold text-gray-900">
                {teamMembers.reduce((acc, m) => acc + m.performance.completedTasks, 0)}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <TrophyIcon className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">This quarter</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', name: 'Overview', icon: ChartBarIcon },
              { id: 'members', name: 'Members', icon: UsersIcon },
              { id: 'performance', name: 'Performance', icon: StarIcon },
              { id: 'activities', name: 'Activities', icon: ClockIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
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
              {/* Team Goals */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Goals</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentTeam.goals.map((goal, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <CheckCircleIcon className="h-5 w-5 text-green-500 mt-0.5" />
                        <div>
                          <p className="font-medium text-gray-900">{goal}</p>
                          <p className="text-sm text-gray-600 mt-1">In Progress</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Feedback */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Feedback</h3>
                <div className="space-y-3">
                  {teamFeedback.slice(0, 3).map((feedback) => {
                    const fromMember = members.find(m => m.id === feedback.fromUserId)
                    const toMember = members.find(m => m.id === feedback.toUserId)
                    
                    return (
                      <div key={feedback.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium text-gray-900">{feedback.title}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                feedback.category === 'recognition' ? 'bg-green-100 text-green-800' :
                                feedback.category === 'improvements' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-blue-100 text-blue-800'
                              }`}>
                                {feedback.category}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{feedback.content}</p>
                            <p className="text-xs text-gray-500">
                              From {fromMember?.name} to {toMember?.name} • {new Date(feedback.createdDate).toLocaleDateString()}
                            </p>
                          </div>
                          {feedback.rating && (
                            <div className="flex items-center gap-1">
                              <StarIcon className="h-4 w-4 text-yellow-500" />
                              <span className="text-sm font-medium">{feedback.rating}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Members Tab */}
          {activeTab === 'members' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
                <button className="flex items-center gap-2 px-3 py-2 text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors">
                  <PlusIcon className="h-4 w-4" />
                  Add Member
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teamMembers.map((member) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{member.name}</h4>
                        <p className="text-sm text-gray-600">{member.email}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                          {member.role.replace('_', ' ')}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(member.status)}`}>
                          {member.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Performance</span>
                        <div className="flex items-center gap-1">
                          <StarIcon className="h-4 w-4 text-yellow-500" />
                          <span className={`font-medium ${getPerformanceColor(member.performance.rating)}`}>
                            {member.performance.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Tasks</span>
                        <span className="text-gray-900">
                          {member.performance.completedTasks} completed, {member.performance.ongoingTasks} ongoing
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mt-3">
                        {member.skills.slice(0, 3).map((skill, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            {skill}
                          </span>
                        ))}
                        {member.skills.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                            +{member.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mt-4">
                      <button className="flex-1 px-3 py-2 text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors text-sm">
                        View Profile
                      </button>
                      <button className="px-3 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                        <ChatBubbleLeftRightIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Performance Tab */}
          {activeTab === 'performance' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Performance Overview</h3>
              
              {/* Performance Chart Placeholder */}
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <ChartBarIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">Performance Analytics</h4>
                <p className="text-gray-600">Detailed performance charts and analytics will be displayed here.</p>
              </div>
              
              {/* Top Performers */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-4">Top Performers</h4>
                <div className="space-y-3">
                  {teamMembers
                    .sort((a, b) => b.performance.rating - a.performance.rating)
                    .slice(0, 3)
                    .map((member, index) => (
                      <div key={member.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-400'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">{member.name}</h5>
                          <p className="text-sm text-gray-600">{member.role.replace('_', ' ')}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1">
                            <StarIcon className="h-4 w-4 text-yellow-500" />
                            <span className="font-medium">{member.performance.rating.toFixed(1)}</span>
                          </div>
                          <p className="text-sm text-gray-600">{member.performance.completedTasks} tasks</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Activities Tab */}
          {activeTab === 'activities' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
              
              <div className="space-y-3">
                {teamActivities.slice(0, 10).map((activity) => {
                  const member = members.find(m => m.id === activity.userId)
                  
                  return (
                    <div key={activity.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        {activity.type === 'feedback_given' && <ChatBubbleLeftRightIcon className="h-5 w-5 text-blue-600" />}
                        {activity.type === 'member_joined' && <UsersIcon className="h-5 w-5 text-green-600" />}
                        {activity.type === 'member_left' && <UsersIcon className="h-5 w-5 text-red-600" />}
                        {activity.type === 'goal_completed' && <CheckCircleIcon className="h-5 w-5 text-green-600" />}
                        {activity.type === 'meeting_scheduled' && <CalendarIcon className="h-5 w-5 text-purple-600" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{activity.title}</h4>
                        <p className="text-sm text-gray-600">{activity.description}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                          <span>{member?.name}</span>
                          <span>•</span>
                          <span>{new Date(activity.timestamp).toLocaleString()}</span>
                        </div>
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
