'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { SparklesIcon, BriefcaseIcon, MapPinIcon, CalendarIcon, CurrencyDollarIcon, StarIcon, LightBulbIcon, DocumentArrowUpIcon, TrophyIcon } from '@heroicons/react/24/outline'
import { useAuthStore } from '@/lib/store'

interface AIRecommendation {
  id: number
  title: string
  company: string
  location: string
  type: string
  duration: string
  stipend: string
  matchScore: number
  aiInsight: string
  requirements: string[]
  posted: string
  whyMatch: string[]
  skillsNeeded: string[]
  careerImpact: string
}

const generateAIRecommendations = (userSkills: string[], userPreferences: string[]): AIRecommendation[] => {
  const baseRecommendations = [
    {
      id: 1,
      title: 'Senior Product Manager Intern',
      company: 'Google',
      location: 'Mountain View, CA',
      type: 'Hybrid',
      duration: '6 months',
      stipend: '$8000/month',
      requirements: ['Product Strategy', 'React', 'Data Analysis', 'User Research'],
      posted: '2 days ago'
    },
    {
      id: 2,
      title: 'Product Management Intern',
      company: 'Microsoft',
      location: 'Seattle, WA',
      type: 'Remote',
      duration: '4 months',
      stipend: '$7500/month',
      requirements: ['Technical Background', 'Leadership', 'Cloud Computing', 'Agile'],
      posted: '1 week ago'
    },
    {
      id: 3,
      title: 'Associate PM Intern',
      company: 'Meta',
      location: 'Menlo Park, CA',
      type: 'On-site',
      duration: '3 months',
      stipend: '$7000/month',
      requirements: ['Mobile Products', 'Social Media', 'Analytics', 'A/B Testing'],
      posted: '3 days ago'
    },
    {
      id: 4,
      title: 'Growth Product Intern',
      company: 'Spotify',
      location: 'New York, NY',
      type: 'Hybrid',
      duration: '4 months',
      stipend: '$6500/month',
      requirements: ['Growth Hacking', 'Analytics', 'User Acquisition', 'Experimentation'],
      posted: '5 days ago'
    }
  ]

  return baseRecommendations.map(rec => {
    const skillMatches = rec.requirements.filter(req => 
      userSkills.some(skill => skill.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(skill.toLowerCase()))
    )
    
    const matchScore = Math.min(95, 60 + (skillMatches.length * 8) + Math.random() * 15)
    
    const whyMatch = [
      `${skillMatches.length} of your skills directly match their requirements`,
      `Your experience in ${userSkills[0] || 'technology'} aligns with their tech stack`,
      `Strong cultural fit based on your preferences for ${userPreferences[0] || 'innovation'}`
    ]

    const skillsNeeded = rec.requirements.filter(req => !skillMatches.includes(req)).slice(0, 2)
    
    const aiInsight = `${Math.round(matchScore)}% match! Your background in ${userSkills.slice(0, 2).join(' and ')} makes you a strong candidate. ${skillsNeeded.length > 0 ? `Consider developing ${skillsNeeded.join(' and ')} skills to strengthen your application.` : 'You meet all key requirements!'}`

    const careerImpact = `This role will advance your career in ${rec.requirements[0]} and provide exposure to ${rec.company}'s industry-leading practices.`

    return {
      ...rec,
      matchScore: Math.round(matchScore),
      aiInsight,
      whyMatch,
      skillsNeeded,
      careerImpact
    }
  }).sort((a, b) => b.matchScore - a.matchScore)
}

export default function RecommendationsPage() {
  const { user } = useAuthStore()
  const userSkills = user?.skills || []
  const userPreferences = user?.preferences || []
  const recommendations = generateAIRecommendations(userSkills, userPreferences)

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-5">
        <div className="flex items-center gap-3">
          <SparklesIcon className="h-8 w-8 text-purple-500" />
          <div>
            <h1 className="text-3xl font-bold leading-6 text-gray-900">AI Recommendations</h1>
            <p className="mt-2 max-w-4xl text-sm text-gray-500">
              Personalized internship recommendations powered by our advanced AI matching algorithm.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 border border-purple-200">
        <div className="flex items-center gap-3 mb-3">
          <TrophyIcon className="h-6 w-6 text-purple-600" />
          <h2 className="text-lg font-semibold text-gray-900">Top Matches for You</h2>
        </div>
        <p className="text-sm text-gray-600">
          Based on your profile, skills, and preferences, we've found these highly compatible opportunities.
        </p>
      </div>

      <div className="space-y-6">
        {recommendations.map((rec: AIRecommendation, index: number) => (
          <motion.div
            key={rec.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">{rec.title}</h3>
                    <div className="flex items-center gap-1">
                      <StarIcon className="h-5 w-5 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium text-gray-700">{rec.matchScore}% Match</span>
                    </div>
                  </div>
                  <p className="text-lg text-gray-600 mb-3">{rec.company}</p>
                  
                  <div className="bg-blue-50 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-2">
                      <SparklesIcon className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-blue-900 mb-1">AI Insight</h4>
                        <p className="text-sm text-blue-700">{rec.aiInsight}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="font-medium text-gray-900 mb-2">Why this matches you:</h4>
                    <div className="flex flex-wrap gap-2">
                      {rec.whyMatch.map((reason: string, idx: number) => (
                        <span
                          key={idx}
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-sm text-gray-500 mb-4">
                    <span>{rec.location}</span>
                    <span>{rec.stipend}</span>
                  </div>
                </div>

                <div className="ml-6 flex-shrink-0">
                  <div className="text-right mb-4">
                    <div className="text-2xl font-bold text-purple-600">{rec.matchScore}%</div>
                    <div className="text-xs text-gray-500">Match Score</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors">
                  Apply Now
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
                  Save for Later
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
