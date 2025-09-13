'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  MagnifyingGlassIcon,
  UserGroupIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  MapPinIcon,
  ClockIcon,
  StarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FunnelIcon
} from '@heroicons/react/24/outline'
import { useAIRecommendationStore } from '@/lib/ai-recommendation-engine'

interface CandidateProfileMatcherProps {
  opportunityId?: string
  onCandidateSelect?: (candidateId: string) => void
}

export default function CandidateProfileMatcher({ opportunityId, onCandidateSelect }: CandidateProfileMatcherProps) {
  const { candidates, calculateMatchScore } = useAIRecommendationStore()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    skills: [] as string[],
    experience: { min: 0, max: 10 },
    education: [] as string[],
    location: [] as string[],
    availability: 'any' as 'any' | 'immediate' | 'flexible'
  })
  const [sortBy, setSortBy] = useState<'name' | 'experience' | 'match_score'>('match_score')
  const [showFilters, setShowFilters] = useState(false)
  const [expandedProfiles, setExpandedProfiles] = useState<Set<string>>(new Set())

  // Mock opportunity for matching when no specific opportunity is provided
  const mockOpportunity = {
    id: opportunityId || 'default',
    title: 'Software Developer Intern',
    requirements: [
      { type: 'skill', title: 'React', required: true },
      { type: 'skill', title: 'JavaScript', required: true },
      { type: 'experience', minYears: 1 }
    ],
    location: 'San Francisco, CA',
    type: 'hybrid',
    startDate: '2024-06-01'
  }

  // Get all unique values for filter options
  const allSkills = Array.from(new Set(candidates.flatMap(c => c.skills)))
  const allEducationLevels = Array.from(new Set(candidates.map(c => c.education.degree)))
  const allLocations = Array.from(new Set(candidates.flatMap(c => c.preferences.locations)))

  // Filter and sort candidates
  const filteredCandidates = candidates
    .filter(candidate => {
      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase()
        const matchesSearch = 
          candidate.name.toLowerCase().includes(searchLower) ||
          candidate.email.toLowerCase().includes(searchLower) ||
          candidate.skills.some(skill => skill.toLowerCase().includes(searchLower)) ||
          candidate.education.field.toLowerCase().includes(searchLower)
        
        if (!matchesSearch) return false
      }

      // Skills filter
      if (filters.skills.length > 0) {
        const hasRequiredSkills = filters.skills.some(skill => 
          candidate.skills.some(candidateSkill => 
            candidateSkill.toLowerCase().includes(skill.toLowerCase())
          )
        )
        if (!hasRequiredSkills) return false
      }

      // Experience filter
      if (candidate.experience.years < filters.experience.min || 
          candidate.experience.years > filters.experience.max) {
        return false
      }

      // Education filter
      if (filters.education.length > 0) {
        if (!filters.education.includes(candidate.education.degree)) return false
      }

      // Location filter
      if (filters.location.length > 0) {
        const hasMatchingLocation = filters.location.some(location =>
          candidate.preferences.locations.some(candidateLocation =>
            candidateLocation.toLowerCase().includes(location.toLowerCase())
          )
        )
        if (!hasMatchingLocation) return false
      }

      // Availability filter
      if (filters.availability === 'immediate') {
        const startDate = new Date(candidate.availability.startDate)
        const now = new Date()
        const daysDiff = (startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        if (daysDiff > 30) return false
      }

      return true
    })
    .map(candidate => ({
      ...candidate,
      matchScore: calculateMatchScore(candidate, mockOpportunity)
    }))
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'experience':
          return b.experience.years - a.experience.years
        case 'match_score':
        default:
          return b.matchScore.overall - a.matchScore.overall
      }
    })

  const toggleProfileExpansion = (candidateId: string) => {
    const newExpanded = new Set(expandedProfiles)
    if (newExpanded.has(candidateId)) {
      newExpanded.delete(candidateId)
    } else {
      newExpanded.add(candidateId)
    }
    setExpandedProfiles(newExpanded)
  }

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600 bg-green-100'
    if (score >= 0.6) return 'text-yellow-600 bg-yellow-100'
    if (score >= 0.4) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <UserGroupIcon className="h-6 w-6 text-blue-600" />
            Candidate Profile Matcher
          </h2>
          <p className="text-gray-600">
            Find and match candidates based on skills, experience, and preferences
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {filteredCandidates.length} of {candidates.length} candidates
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search candidates by name, skills, or education..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              showFilters ? 'bg-blue-100 text-blue-700' : 'border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <FunnelIcon className="h-4 w-4" />
            Filters
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="match_score">Sort by Match Score</option>
            <option value="name">Sort by Name</option>
            <option value="experience">Sort by Experience</option>
          </select>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-gray-200 pt-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Skills Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Skills</label>
                <select
                  multiple
                  value={filters.skills}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    skills: Array.from(e.target.selectedOptions, option => option.value)
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  size={3}
                >
                  {allSkills.map(skill => (
                    <option key={skill} value={skill}>{skill}</option>
                  ))}
                </select>
              </div>

              {/* Experience Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Experience (Years)</label>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={filters.experience.min}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      experience: { ...prev.experience, min: parseInt(e.target.value) }
                    }))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Min: {filters.experience.min}</span>
                    <span>Max: {filters.experience.max}</span>
                  </div>
                </div>
              </div>

              {/* Education Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Education</label>
                <select
                  multiple
                  value={filters.education}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    education: Array.from(e.target.selectedOptions, option => option.value)
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  size={3}
                >
                  {allEducationLevels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>

              {/* Availability Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Availability</label>
                <select
                  value={filters.availability}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    availability: e.target.value as any
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="any">Any</option>
                  <option value="immediate">Available within 30 days</option>
                  <option value="flexible">Flexible</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button
                onClick={() => setFilters({
                  skills: [],
                  experience: { min: 0, max: 10 },
                  education: [],
                  location: [],
                  availability: 'any'
                })}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Candidates List */}
      <div className="space-y-4">
        {filteredCandidates.map((candidate) => (
          <motion.div
            key={candidate.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {candidate.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{candidate.name}</h3>
                    <p className="text-gray-600">{candidate.email}</p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <BriefcaseIcon className="h-4 w-4" />
                        {candidate.experience.years} years
                      </span>
                      <span className="flex items-center gap-1">
                        <AcademicCapIcon className="h-4 w-4" />
                        {candidate.education.degree}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPinIcon className="h-4 w-4" />
                        {candidate.preferences.locations[0] || 'Flexible'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(candidate.matchScore.overall)}`}>
                    {(candidate.matchScore.overall * 100).toFixed(0)}% Match
                  </div>
                  <button
                    onClick={() => toggleProfileExpansion(candidate.id)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {expandedProfiles.has(candidate.id) ? (
                      <ChevronUpIcon className="h-5 w-5" />
                    ) : (
                      <ChevronDownIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Skills Preview */}
              <div className="mb-3">
                <div className="flex flex-wrap gap-1">
                  {candidate.skills.slice(0, 6).map((skill, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {skill}
                    </span>
                  ))}
                  {candidate.skills.length > 6 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      +{candidate.skills.length - 6} more
                    </span>
                  )}
                </div>
              </div>

              {/* Match Score Breakdown */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="text-center">
                  <div className="font-medium text-gray-900">Skills</div>
                  <div className={`font-bold ${getScoreColor(candidate.matchScore.breakdown.skills).split(' ')[0]}`}>
                    {(candidate.matchScore.breakdown.skills * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-gray-900">Experience</div>
                  <div className={`font-bold ${getScoreColor(candidate.matchScore.breakdown.experience).split(' ')[0]}`}>
                    {(candidate.matchScore.breakdown.experience * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-gray-900">Education</div>
                  <div className={`font-bold ${getScoreColor(candidate.matchScore.breakdown.education).split(' ')[0]}`}>
                    {(candidate.matchScore.breakdown.education * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-gray-900">Preferences</div>
                  <div className={`font-bold ${getScoreColor(candidate.matchScore.breakdown.preferences).split(' ')[0]}`}>
                    {(candidate.matchScore.breakdown.preferences * 100).toFixed(0)}%
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedProfiles.has(candidate.id) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-gray-200"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Experience & Projects</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Domains:</span>
                          <span className="ml-2 text-gray-900">{candidate.experience.domains.join(', ')}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Projects:</span>
                          <ul className="ml-2 mt-1 space-y-1">
                            {candidate.experience.projects.map((project, index) => (
                              <li key={index} className="text-gray-900">• {project}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Education & Achievements</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">University:</span>
                          <span className="ml-2 text-gray-900">{candidate.education.university}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Field:</span>
                          <span className="ml-2 text-gray-900">{candidate.education.field}</span>
                        </div>
                        {candidate.education.gpa && (
                          <div>
                            <span className="font-medium text-gray-700">GPA:</span>
                            <span className="ml-2 text-gray-900">{candidate.education.gpa}</span>
                          </div>
                        )}
                        <div>
                          <span className="font-medium text-gray-700">Achievements:</span>
                          <ul className="ml-2 mt-1 space-y-1">
                            {candidate.achievements.map((achievement, index) => (
                              <li key={index} className="text-gray-900">• {achievement}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3 mt-4">
                    {candidate.portfolio?.linkedin && (
                      <a
                        href={candidate.portfolio.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
                      >
                        View LinkedIn
                      </a>
                    )}
                    {candidate.portfolio?.github && (
                      <a
                        href={candidate.portfolio.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 text-gray-600 border border-gray-600 rounded-md hover:bg-gray-50 transition-colors"
                      >
                        View GitHub
                      </a>
                    )}
                    {onCandidateSelect && (
                      <button
                        onClick={() => onCandidateSelect(candidate.id)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Select Candidate
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredCandidates.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <UserGroupIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Candidates Found</h3>
          <p className="text-gray-600">Try adjusting your search criteria or filters to find matching candidates.</p>
        </div>
      )}
    </div>
  )
}
