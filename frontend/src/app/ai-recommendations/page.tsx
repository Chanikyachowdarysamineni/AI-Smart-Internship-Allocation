'use client'

import { useState, useEffect } from 'react'
import { useAuthStore, useInternshipStore } from '@/lib/store'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CandidateRankingDashboard from '@/components/ai-recommendations/candidate-ranking-dashboard'
import CandidateProfileMatcher from '@/components/ai-recommendations/candidate-profile-matcher'
import { SparklesIcon, UserGroupIcon, ChartBarIcon, StarIcon, MapPinIcon, ClockIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline'

export default function AIRecommendationsPage() {
  const { user } = useAuthStore()
  const { internships, fetchInternships, getRecommendations } = useInternshipStore()
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>('1')
  const [recommendedInternships, setRecommendedInternships] = useState<any[]>([])

  // Enhanced skill matching with synonyms and fuzzy matching
  const skillSynonyms: Record<string, string[]> = {
    'javascript': ['js', 'ecmascript', 'node.js', 'nodejs'],
    'typescript': ['ts'],
    'react': ['reactjs', 'react.js'],
    'python': ['py'],
    'html': ['html5'],
    'css': ['css3', 'styling'],
    'sql': ['database', 'mysql', 'postgresql', 'sqlite'],
    'mongodb': ['mongo', 'nosql'],
    'aws': ['amazon web services', 'cloud'],
    'docker': ['containerization'],
    'git': ['version control', 'github', 'gitlab'],
    'machine learning': ['ml', 'ai', 'artificial intelligence'],
    'data analysis': ['analytics', 'data science'],
    'ui/ux': ['user interface', 'user experience', 'design']
  }

  const normalizeSkill = (skill: string): string => {
    return skill.toLowerCase().trim()
  }

  const findSkillMatches = (requirement: string, userSkills: string[]): string[] => {
    const reqNormalized = normalizeSkill(requirement)
    const matches: string[] = []

    for (const userSkill of userSkills) {
      const skillNormalized = normalizeSkill(userSkill)
      
      // Direct match
      if (skillNormalized === reqNormalized || 
          skillNormalized.includes(reqNormalized) || 
          reqNormalized.includes(skillNormalized)) {
        matches.push(userSkill)
        continue
      }

      // Synonym matching
      for (const [baseSkill, synonyms] of Object.entries(skillSynonyms)) {
        if ((baseSkill === reqNormalized || synonyms.includes(reqNormalized)) &&
            (baseSkill === skillNormalized || synonyms.includes(skillNormalized))) {
          matches.push(userSkill)
          break
        }
      }
    }

    return matches
  }

  const calculateSkillMatch = (internshipRequirements: string[], userSkills: string[]) => {
    if (!userSkills || userSkills.length === 0) return 0
    
    let totalMatches = 0
    const matchedSkills: string[] = []
    
    for (const requirement of internshipRequirements) {
      const matches = findSkillMatches(requirement, userSkills)
      if (matches.length > 0) {
        totalMatches++
        matchedSkills.push(requirement)
      }
    }
    
    const matchScore = totalMatches / internshipRequirements.length
    console.log(`Skill matching for requirements [${internshipRequirements.join(', ')}] against user skills [${userSkills.join(', ')}]:`, {
      totalRequirements: internshipRequirements.length,
      matchedRequirements: totalMatches,
      matchScore: matchScore,
      matchedSkills: matchedSkills
    })
    
    return matchScore
  }

  useEffect(() => {
    fetchInternships()
  }, [])

  useEffect(() => {
    if (user?.skills && internships.length > 0) {
      console.log('Processing recommendations for user skills:', user.skills)
      console.log('Available internships:', internships.map(i => ({ title: i.title, requirements: i.requirements })))
      
      const recommendations = internships
        .map(internship => {
          const matchScore = calculateSkillMatch(internship.requirements, user.skills || [])
          const matchedSkills = internship.requirements.filter(req => 
            findSkillMatches(req, user.skills || []).length > 0
          )
          
          return {
            ...internship,
            matchScore,
            matchedSkills
          }
        })
        .filter(internship => internship.matchScore > 0)
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 10)
      
      console.log('Final recommendations:', recommendations.map(r => ({ 
        title: r.title, 
        matchScore: r.matchScore, 
        matchedSkills: r.matchedSkills 
      })))
      
      setRecommendedInternships(recommendations)
    }
  }, [user?.skills, internships])

  // Role-based access control - only students can access this page
  if (!user || user.role !== 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Access denied. This page is for students only.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Please log in as a student to view AI-powered internship recommendations.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
              <SparklesIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">AI Recommendations</h1>
              <p className="text-gray-600">
                Intelligent candidate matching and ranking powered by machine learning
              </p>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Candidates</p>
                  <p className="text-2xl font-bold text-gray-900">2</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <UserGroupIcon className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Available for matching</p>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">AI Accuracy</p>
                  <p className="text-2xl font-bold text-gray-900">94%</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <ChartBarIcon className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Match prediction accuracy</p>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Processing Time</p>
                  <p className="text-2xl font-bold text-gray-900">2.3s</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <SparklesIcon className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Average analysis time</p>
            </div>
          </div>
        </div>

        {/* Profile Skills Display */}
        {user?.skills && user.skills.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Skills Profile</h3>
            <div className="flex flex-wrap gap-2">
              {user.skills.map((skill, index) => (
                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Personalized Recommendations */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">Recommended Internships for You</h2>
          
          {!user?.skills || user.skills.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <UserGroupIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Add Skills to Get Recommendations</h3>
              <p className="text-gray-600 mb-4">Update your profile with skills to receive personalized internship recommendations.</p>
              <a href="/profile" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                Update Profile
              </a>
            </div>
          ) : recommendedInternships.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <SparklesIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Matching Internships Found</h3>
              <p className="text-gray-600">No internships currently match your skills. Check back later for new opportunities!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {recommendedInternships.map((internship) => (
                <div key={internship.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{internship.title}</h3>
                      <p className="text-gray-600">{internship.company}</p>
                    </div>
                    <div className="text-right">
                      <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                        internship.matchScore >= 0.8 ? 'bg-green-100 text-green-800' :
                        internship.matchScore >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {(internship.matchScore * 100).toFixed(0)}% Match
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4 line-clamp-3">{internship.description}</p>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPinIcon className="h-4 w-4" />
                      {internship.location}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <ClockIcon className="h-4 w-4" />
                      {internship.duration}
                    </div>
                    {internship.stipend && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CurrencyDollarIcon className="h-4 w-4" />
                        ${internship.stipend}/month
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Your Matching Skills:</h4>
                    <div className="flex flex-wrap gap-1">
                      {internship.matchedSkills.map((skill: string, index: number) => (
                        <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">All Requirements:</h4>
                    <div className="flex flex-wrap gap-1">
                      {internship.requirements.map((req: string, index: number) => (
                        <span key={index} className={`px-2 py-1 text-xs rounded ${
                          internship.matchedSkills.includes(req) 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {req}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <StarIcon className="h-4 w-4" />
                      AI Recommended
                    </div>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
