'use client'

import { motion } from 'framer-motion'
import { ChartBarIcon, ArrowTrendingUpIcon, UsersIcon, BriefcaseIcon } from '@heroicons/react/24/outline'

const mockAnalytics = {
  applicationStats: {
    total: 24,
    thisMonth: 8,
    successRate: 33,
    avgResponseTime: '5 days'
  },
  skillsAnalysis: [
    { skill: 'Product Strategy', proficiency: 85, demand: 92 },
    { skill: 'Data Analysis', proficiency: 78, demand: 88 },
    { skill: 'User Research', proficiency: 72, demand: 85 },
    { skill: 'Agile/Scrum', proficiency: 90, demand: 80 },
    { skill: 'Market Research', proficiency: 65, demand: 75 }
  ],
  monthlyApplications: [
    { month: 'Sep', applications: 3, interviews: 1 },
    { month: 'Oct', applications: 5, interviews: 2 },
    { month: 'Nov', applications: 8, interviews: 4 },
    { month: 'Dec', applications: 6, interviews: 3 },
    { month: 'Jan', applications: 8, interviews: 5 }
  ]
}

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-5">
        <div className="flex items-center gap-3">
          <ChartBarIcon className="h-8 w-8 text-blue-500" />
          <div>
            <h1 className="text-3xl font-bold leading-6 text-gray-900">Analytics Dashboard</h1>
            <p className="mt-2 max-w-4xl text-sm text-gray-500">
              Track your application performance and identify areas for improvement.
            </p>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white overflow-hidden shadow rounded-lg"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BriefcaseIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Applications</dt>
                  <dd className="text-lg font-medium text-gray-900">{mockAnalytics.applicationStats.total}</dd>
                </dl>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white overflow-hidden shadow rounded-lg"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ArrowTrendingUpIcon className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">This Month</dt>
                  <dd className="text-lg font-medium text-gray-900">{mockAnalytics.applicationStats.thisMonth}</dd>
                </dl>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white overflow-hidden shadow rounded-lg"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UsersIcon className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Success Rate</dt>
                  <dd className="text-lg font-medium text-gray-900">{mockAnalytics.applicationStats.successRate}%</dd>
                </dl>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white overflow-hidden shadow rounded-lg"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartBarIcon className="h-6 w-6 text-purple-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Avg Response Time</dt>
                  <dd className="text-lg font-medium text-gray-900">{mockAnalytics.applicationStats.avgResponseTime}</dd>
                </dl>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Skills Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white shadow rounded-lg"
      >
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Skills Analysis</h3>
          <div className="space-y-4">
            {mockAnalytics.skillsAnalysis.map((skill, index) => (
              <div key={skill.skill} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{skill.skill}</span>
                  <div className="flex gap-4 text-xs text-gray-500">
                    <span>Your Level: {skill.proficiency}%</span>
                    <span>Market Demand: {skill.demand}%</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${skill.proficiency}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${skill.demand}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Application Trends */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white shadow rounded-lg"
      >
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Application Trends</h3>
          <div className="space-y-4">
            {mockAnalytics.monthlyApplications.map((month, index) => (
              <div key={month.month} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <span className="font-medium text-gray-900 w-12">{month.month}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">{month.applications} Applications</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">{month.interviews} Interviews</span>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {Math.round((month.interviews / month.applications) * 100)}% conversion
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
