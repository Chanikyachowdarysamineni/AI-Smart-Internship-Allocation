'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { 
  SparklesIcon, 
  BriefcaseIcon, 
  UserGroupIcon, 
  ChartBarIcon,
  TrophyIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore, useInternshipStore } from '@/lib/store'

const stats = [
  { name: 'Total Internships', value: '2,847', change: '+12%', icon: BriefcaseIcon },
  { name: 'Active Students', value: '1,234', change: '+8%', icon: UserGroupIcon },
  { name: 'Successful Matches', value: '856', change: '+23%', icon: TrophyIcon },
  { name: 'AI Accuracy', value: '94.2%', change: '+2.1%', icon: SparklesIcon },
]

const recentActivity = [
  {
    id: 1,
    type: 'match',
    message: 'AI matched Sarah Chen with Google PM Internship',
    time: '2 minutes ago',
    score: 96
  },
  {
    id: 2,
    type: 'application',
    message: 'John Doe applied to Microsoft Product Manager role',
    time: '5 minutes ago'
  },
  {
    id: 3,
    type: 'match',
    message: 'AI matched Alex Kumar with Meta PM Internship',
    time: '8 minutes ago',
    score: 92
  },
  {
    id: 4,
    type: 'new_internship',
    message: 'New internship posted: Apple Product Management',
    time: '12 minutes ago'
  }
]

export default function Dashboard() {
  const { user, isAuthenticated } = useAuthStore()
  const { fetchInternships, getRecommendations } = useInternshipStore()
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchInternships()
      getRecommendations(user.id)
    }
  }, [isAuthenticated, user, fetchInternships, getRecommendations])

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'browse-jobs':
        router.push('/internships')
        break
      case 'ai-match':
        router.push('/resume-upload')
        break
      case 'analytics':
        router.push('/analytics')
        break
      case 'profile':
        router.push('/profile')
        break
      default:
        break
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl p-8 text-white"
      >
        <div className="max-w-4xl">
          <h1 className="text-4xl font-bold mb-4">
            Welcome back, {user?.name || 'Student'}!
          </h1>
          <p className="text-xl opacity-90 mb-6">
            Your AI-powered internship matching dashboard is ready. 
            Discover new opportunities and track your applications.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button 
              variant="secondary" 
              size="lg" 
              className="bg-white text-purple-600 hover:bg-gray-100"
              onClick={() => handleQuickAction('ai-match')}
            >
              <SparklesIcon className="w-5 h-5 mr-2" />
              Get AI Recommendations
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="border-white text-white hover:bg-white hover:text-purple-600"
              onClick={() => handleQuickAction('browse-jobs')}
            >
              <BriefcaseIcon className="w-5 h-5 mr-2" />
              Browse Internships
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.name}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-green-600 font-medium">
                  {stat.change} from last month
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* AI Recommendations */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SparklesIcon className="h-5 w-5 text-purple-500" />
                AI Recommendations
              </CardTitle>
              <CardDescription>
                Personalized internship matches based on your profile and preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  company: 'Google',
                  role: 'Product Manager Intern',
                  match: 96,
                  location: 'Mountain View, CA',
                  type: 'Onsite'
                },
                {
                  company: 'Microsoft',
                  role: 'PM Intern - Azure',
                  match: 94,
                  location: 'Seattle, WA',
                  type: 'Hybrid'
                },
                {
                  company: 'Meta',
                  role: 'Product Management Intern',
                  match: 92,
                  location: 'Menlo Park, CA',
                  type: 'Onsite'
                }
              ].map((rec, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex-1">
                    <h4 className="font-semibold">{rec.company}</h4>
                    <p className="text-sm text-muted-foreground">{rec.role}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span>{rec.location}</span>
                      <span>•</span>
                      <span>{rec.type}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">{rec.match}%</div>
                    <div className="text-xs text-muted-foreground">Match</div>
                  </div>
                </div>
              ))}
              <Button 
                className="w-full" 
                variant="outline"
                onClick={() => handleQuickAction('ai-match')}
              >
                View All Recommendations
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClockIcon className="h-5 w-5 text-blue-500" />
                Recent Activity
              </CardTitle>
              <CardDescription>
                Latest updates and matches
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'match' ? 'bg-green-500' :
                    activity.type === 'application' ? 'bg-blue-500' :
                    'bg-purple-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-5">
                      {activity.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-muted-foreground">
                        {activity.time}
                      </p>
                      {activity.score && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                          {activity.score}% match
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                onClick={() => handleQuickAction('browse-jobs')}
              >
                <BriefcaseIcon className="h-6 w-6" />
                <span>Browse Jobs</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 hover:bg-purple-50 hover:border-purple-300 transition-colors"
                onClick={() => handleQuickAction('ai-match')}
              >
                <SparklesIcon className="h-6 w-6" />
                <span>AI Match</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 hover:bg-green-50 hover:border-green-300 transition-colors"
                onClick={() => handleQuickAction('analytics')}
              >
                <ChartBarIcon className="h-6 w-6" />
                <span>Analytics</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col gap-2 hover:bg-orange-50 hover:border-orange-300 transition-colors"
                onClick={() => handleQuickAction('profile')}
              >
                <UserGroupIcon className="h-6 w-6" />
                <span>Profile</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
