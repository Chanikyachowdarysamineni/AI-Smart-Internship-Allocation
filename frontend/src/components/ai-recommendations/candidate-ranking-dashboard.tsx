'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  SparklesIcon,
  UserIcon,
  StarIcon,
  ChartBarIcon,
  EyeIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  AdjustmentsHorizontalIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline'
import { useAIRecommendationStore } from '@/lib/ai-recommendation-engine'
import { useOpportunityStore } from '@/lib/opportunity-store'

interface CandidateRankingDashboardProps {
  opportunityId: string
}

export default function CandidateRankingDashboard({ opportunityId }: CandidateRankingDashboardProps) {
  const { 
    generateRecommendations, 
    getRecommendationsForOpportunity,
    updateRecommendationFeedback,
    candidates,
    isGenerating 
  } = useAIRecommendationStore()
  
  const { opportunities } = useOpportunityStore()
  
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    minScore: 0.6,
    maxCandidates: 10,
    skillWeights: {} as Record<string, number>
  })

  const opportunity = opportunities.find(opp => opp.id === opportunityId)
  const recommendations = getRecommendationsForOpportunity(opportunityId)
  const selectedRecommendation = recommendations.find(rec => rec.candidateId === selectedCandidate)
  const selectedCandidateProfile = candidates.find(c => c.id === selectedCandidate)

  useEffect(() => {
    if (recommendations.length === 0 && !isGenerating) {
      generateRecommendations(opportunityId, filters)
    }
  }, [opportunityId])

  const handleGenerateRecommendations = () => {
    generateRecommendations(opportunityId, filters)
  }

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600 bg-green-100'
    if (score >= 0.6) return 'text-yellow-600 bg-yellow-100'
    if (score >= 0.4) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    if (rank <= 3) return 'bg-blue-100 text-blue-800 border-blue-200'
    return 'bg-gray-100 text-gray-800 border-gray-200'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <SparklesIcon className="h-6 w-6 text-purple-600" />
            AI Candidate Rankings
          </h2>
          <p className="text-gray-600">
            {opportunity?.title} at {opportunity?.company}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
              showFilters ? 'bg-blue-100 text-blue-700' : 'border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <AdjustmentsHorizontalIcon className="h-4 w-4" />
            Filters
          </button>
          <button
            onClick={handleGenerateRecommendations}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            <SparklesIcon className="h-4 w-4" />
            {isGenerating ? 'Generating...' : 'Refresh Rankings'}
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-lg border border-gray-200 p-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Ranking Filters</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Match Score
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={filters.minScore}
                  onChange={(e) => setFilters(prev => ({ ...prev, minScore: parseFloat(e.target.value) }))}
                  className="w-full"
                />
                <span className="text-sm text-gray-600">{(filters.minScore * 100).toFixed(0)}%</span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Candidates
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={filters.maxCandidates}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxCandidates: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
              
              <div>
                <button
                  onClick={handleGenerateRecommendations}
                  className="mt-6 w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading State */}
      {isGenerating && (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">AI is analyzing candidates...</h3>
          <p className="text-gray-600">This may take a few moments while we calculate match scores and generate insights.</p>
        </div>
      )}

      {/* Recommendations Grid */}
      {!isGenerating && recommendations.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Candidates List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Ranked Candidates ({recommendations.length})
            </h3>
            
            {recommendations.map((recommendation) => {
              const candidate = candidates.find(c => c.id === recommendation.candidateId)
              if (!candidate) return null
              
              return (
                <motion.div
                  key={recommendation.candidateId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-lg border-2 p-4 cursor-pointer transition-all hover:shadow-md ${
                    selectedCandidate === candidate.id ? 'border-purple-200 bg-purple-50' : 'border-gray-200'
                  }`}
                  onClick={() => setSelectedCandidate(candidate.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`px-2 py-1 rounded-full text-xs font-bold border ${getRankBadgeColor(recommendation.rank)}`}>
                        #{recommendation.rank}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{candidate.name}</h4>
                        <p className="text-sm text-gray-600">{candidate.email}</p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(recommendation.matchScore.overall)}`}>
                      {(recommendation.matchScore.overall * 100).toFixed(0)}%
                    </div>
                  </div>

                  {/* Skills Preview */}
                  <div className="mb-3">
                    <div className="flex flex-wrap gap-1">
                      {candidate.skills.slice(0, 4).map((skill, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          {skill}
                        </span>
                      ))}
                      {candidate.skills.length > 4 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          +{candidate.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Match Breakdown */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-medium text-gray-900">Skills</div>
                      <div className={`font-bold ${getScoreColor(recommendation.matchScore.breakdown.skills).split(' ')[0]}`}>
                        {(recommendation.matchScore.breakdown.skills * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-gray-900">Experience</div>
                      <div className={`font-bold ${getScoreColor(recommendation.matchScore.breakdown.experience).split(' ')[0]}`}>
                        {(recommendation.matchScore.breakdown.experience * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-gray-900">Preferences</div>
                      <div className={`font-bold ${getScoreColor(recommendation.matchScore.breakdown.preferences).split(' ')[0]}`}>
                        {(recommendation.matchScore.breakdown.preferences * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateRecommendationFeedback(recommendation.candidateId, 'helpful')
                        }}
                        className="p-1 text-green-600 hover:bg-green-100 rounded"
                        title="Helpful recommendation"
                      >
                        <HandThumbUpIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateRecommendationFeedback(recommendation.candidateId, 'not_helpful')
                        }}
                        className="p-1 text-red-600 hover:bg-red-100 rounded"
                        title="Not helpful"
                      >
                        <HandThumbDownIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <StarIcon className="h-3 w-3" />
                      {(recommendation.matchScore.confidence * 100).toFixed(0)}% confidence
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Detailed View */}
          <div className="bg-white rounded-lg border border-gray-200">
            {selectedCandidateProfile && selectedRecommendation ? (
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">{selectedCandidateProfile.name}</h3>
                    <p className="text-gray-600">{selectedCandidateProfile.email}</p>
                  </div>
                  <div className="text-right">
                    <div className={`px-3 py-1 rounded-full text-lg font-bold ${getScoreColor(selectedRecommendation.matchScore.overall)}`}>
                      {(selectedRecommendation.matchScore.overall * 100).toFixed(0)}%
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Overall Match</p>
                  </div>
                </div>

                {/* Detailed Score Breakdown */}
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <ChartBarIcon className="h-4 w-4" />
                    Score Breakdown
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(selectedRecommendation.matchScore.breakdown).map(([category, score]) => (
                      <div key={category} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {category.replace('_', ' ')}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-purple-600 h-2 rounded-full"
                              style={{ width: `${score * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900 w-12">
                            {(score * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Insights */}
                <div className="space-y-4">
                  {/* Strengths */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <CheckCircleIcon className="h-4 w-4 text-green-600" />
                      Strengths
                    </h4>
                    <ul className="space-y-1">
                      {selectedRecommendation.aiInsights.strengths.map((strength, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                          <span className="text-green-600 mt-1">•</span>
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Concerns */}
                  {selectedRecommendation.aiInsights.concerns.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <ExclamationTriangleIcon className="h-4 w-4 text-yellow-600" />
                        Areas of Concern
                      </h4>
                      <ul className="space-y-1">
                        {selectedRecommendation.aiInsights.concerns.map((concern, index) => (
                          <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-yellow-600 mt-1">•</span>
                            {concern}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recommendations */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <LightBulbIcon className="h-4 w-4 text-blue-600" />
                      AI Recommendations
                    </h4>
                    <ul className="space-y-1">
                      {selectedRecommendation.aiInsights.recommendations.map((rec, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Interview Questions */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <ChatBubbleLeftRightIcon className="h-4 w-4 text-purple-600" />
                      Suggested Interview Questions
                    </h4>
                    <ul className="space-y-2">
                      {selectedRecommendation.aiInsights.interviewQuestions.map((question, index) => (
                        <li key={index} className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                          {question}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Candidate Details */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-3">Candidate Profile</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Experience:</span>
                      <span className="ml-2 text-gray-900">{selectedCandidateProfile.experience.years} years</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Education:</span>
                      <span className="ml-2 text-gray-900">{selectedCandidateProfile.education.degree}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">University:</span>
                      <span className="ml-2 text-gray-900">{selectedCandidateProfile.education.university}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Available:</span>
                      <span className="ml-2 text-gray-900">{new Date(selectedCandidateProfile.availability.startDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center">
                <UserIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Candidate</h3>
                <p className="text-gray-600">Choose a candidate from the list to view detailed AI analysis and recommendations.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isGenerating && recommendations.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <SparklesIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Recommendations Yet</h3>
          <p className="text-gray-600 mb-4">Generate AI-powered candidate recommendations for this opportunity.</p>
          <button
            onClick={handleGenerateRecommendations}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            <SparklesIcon className="h-4 w-4" />
            Generate Recommendations
          </button>
        </div>
      )}
    </div>
  )
}
