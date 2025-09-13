'use client'

import { useState, useRef, useEffect } from 'react'
import { Upload, FileText, CheckCircle, AlertTriangle, XCircle, Shield, Award, TrendingUp, Eye, Download } from 'lucide-react'
import { useCategoryStore, type CasteCategory } from '@/lib/category-store'
import { useAuthStore } from '@/lib/store'
import { useNotificationStore } from '@/lib/notification-store'
import DocumentVerification from '@/components/verification/document-verification'
import { DocumentAnalysis } from '@/lib/document-verification'

const CATEGORY_OPTIONS: { value: CasteCategory; label: string; description: string; priority: number }[] = [
  { value: 'ST', label: 'Scheduled Tribe (ST)', description: 'Highest priority in reservation', priority: 1 },
  { value: 'SC', label: 'Scheduled Caste (SC)', description: 'Second highest priority', priority: 2 },
  { value: 'PwD', label: 'Person with Disability', description: 'Special category with high priority', priority: 3 },
  { value: 'OBC', label: 'Other Backward Class (OBC)', description: 'Reserved category', priority: 4 },
  { value: 'EWS', label: 'Economically Weaker Section (EWS)', description: 'Economic reservation', priority: 5 },
  { value: 'Ex-Serviceman', label: 'Ex-Serviceman', description: 'Defense personnel category', priority: 6 },
  { value: 'Kashmiri Migrant', label: 'Kashmiri Migrant', description: 'Special migrant category', priority: 7 },
  { value: 'General', label: 'General Category', description: 'No reservation benefits', priority: 8 }
]

export default function EnhancedCategoryPage() {
  const [selectedCategory, setSelectedCategory] = useState<CasteCategory>('General')
  const [cgpa, setCgpa] = useState<string>('')
  const [skills, setSkills] = useState<string>('')
  const [showAdvancedVerification, setShowAdvancedVerification] = useState(false)
  const [verificationResult, setVerificationResult] = useState<DocumentAnalysis | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { user } = useAuthStore()
  const { createProfile, getProfileByUserId, calculatePriorityScore } = useCategoryStore()
  const { createVerificationNotification } = useNotificationStore()

  const existingProfile = user ? getProfileByUserId(user.id) : undefined

  useEffect(() => {
    if (existingProfile) {
      setSelectedCategory(existingProfile.category)
      setCgpa(existingProfile.cgpa.toString())
      setSkills(existingProfile.skills.join(', '))
    }
  }, [existingProfile])

  const handleSubmit = async () => {
    if (!user) {
      alert('Please login to submit your profile')
      return
    }

    if (!cgpa || parseFloat(cgpa) < 0 || parseFloat(cgpa) > 10) {
      alert('Please enter a valid CGPA between 0 and 10')
      return
    }

    if (!skills.trim()) {
      alert('Please enter your skills')
      return
    }

    if (selectedCategory !== 'General' && !verificationResult?.isAuthentic) {
      alert('Please complete document verification before submitting')
      return
    }

    setIsSubmitting(true)

    try {
      const skillsArray = skills.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0)
      
      createProfile(user.id, selectedCategory, parseFloat(cgpa), skillsArray)
      
      // Create verification notification
      createVerificationNotification(
        user.id,
        `Profile ${existingProfile ? 'updated' : 'created'} successfully with ${selectedCategory} category.`,
        'verified'
      )

      alert(`Profile ${existingProfile ? 'updated' : 'submitted'} successfully!`)
    } catch (error) {
      console.error('Error submitting profile:', error)
      alert('Error submitting profile. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerificationComplete = (result: DocumentAnalysis) => {
    setVerificationResult(result)
    setShowAdvancedVerification(false)
    
    if (user) {
      createVerificationNotification(
        user.id,
        `Advanced document verification completed. Confidence: ${result.confidence}%. Status: ${result.isAuthentic ? 'Authentic' : 'Not Authentic'}`,
        result.isAuthentic ? 'verified' : 'rejected'
      )
    }
  }

  const priorityScore = calculatePriorityScore(
    selectedCategory, 
    parseFloat(cgpa) || 0, 
    skills.split(',').map(s => s.trim()).filter(s => s.length > 0)
  )

  const selectedCategoryInfo = CATEGORY_OPTIONS.find(cat => cat.value === selectedCategory)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Advanced Verification Modal */}
        {showAdvancedVerification && user && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">Advanced Document Verification</h2>
                  <button
                    onClick={() => setShowAdvancedVerification(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <XCircle className="w-6 h-6 text-gray-600" />
                  </button>
                </div>
                <DocumentVerification
                  userId={user.id}
                  onVerificationComplete={handleVerificationComplete}
                />
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                <Shield className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Enhanced Category Selection & AI Verification</h1>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Select your category and verify your documents using our advanced AI-powered verification system. 
              Our technology analyzes metadata, visuals, content, and forensics to ensure authentic documents.
            </p>
          </div>

          {/* Existing Profile Notice */}
          {existingProfile && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-900">
                  Existing profile found. You can update your information below.
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="xl:col-span-2 space-y-6">
              {/* Category Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Select Your Category
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {CATEGORY_OPTIONS.map((category) => (
                    <label
                      key={category.value}
                      className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-blue-300 ${
                        selectedCategory === category.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="category"
                        value={category.value}
                        checked={selectedCategory === category.value}
                        onChange={(e) => setSelectedCategory(e.target.value as CasteCategory)}
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <div className="ml-3 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900">{category.label}</span>
                          <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                            P{category.priority}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Advanced Verification Section */}
              {selectedCategory !== 'General' && (
                <div className="border-2 border-dashed border-blue-300 rounded-xl p-6 bg-gradient-to-r from-blue-50 to-purple-50">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-4">
                      <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                        <Eye className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">AI-Powered Document Verification</h3>
                    <p className="text-gray-600 mb-4">
                      Our advanced system analyzes multiple aspects of your document to ensure authenticity
                    </p>
                    
                    {verificationResult ? (
                      <div className={`p-4 rounded-lg mb-4 ${
                        verificationResult.isAuthentic ? 'bg-green-100 border border-green-300' : 'bg-red-100 border border-red-300'
                      }`}>
                        <div className="flex items-center justify-center space-x-2 mb-2">
                          {verificationResult.isAuthentic ? (
                            <CheckCircle className="w-6 h-6 text-green-600" />
                          ) : (
                            <XCircle className="w-6 h-6 text-red-600" />
                          )}
                          <span className={`font-bold ${verificationResult.isAuthentic ? 'text-green-900' : 'text-red-900'}`}>
                            {verificationResult.isAuthentic ? 'Document Verified' : 'Verification Failed'}
                          </span>
                        </div>
                        <p className={`text-sm ${verificationResult.isAuthentic ? 'text-green-700' : 'text-red-700'}`}>
                          Confidence Score: {verificationResult.confidence}% | Risk Level: {verificationResult.riskLevel.toUpperCase()}
                        </p>
                        <div className="mt-3 flex justify-center space-x-2">
                          <button
                            onClick={() => {
                              const report = JSON.stringify(verificationResult, null, 2)
                              const blob = new Blob([report], { type: 'application/json' })
                              const url = URL.createObjectURL(blob)
                              const a = document.createElement('a')
                              a.href = url
                              a.download = `verification-report-${Date.now()}.json`
                              document.body.appendChild(a)
                              a.click()
                              document.body.removeChild(a)
                              URL.revokeObjectURL(url)
                            }}
                            className="px-3 py-1 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-1"
                          >
                            <Download className="w-3 h-3" />
                            <span>Report</span>
                          </button>
                          <button
                            onClick={() => setShowAdvancedVerification(true)}
                            className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Re-verify
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          <div className="bg-white p-2 rounded-lg">
                            <span className="font-medium text-gray-700">Metadata</span>
                          </div>
                          <div className="bg-white p-2 rounded-lg">
                            <span className="font-medium text-gray-700">Visual Analysis</span>
                          </div>
                          <div className="bg-white p-2 rounded-lg">
                            <span className="font-medium text-gray-700">Content Check</span>
                          </div>
                          <div className="bg-white p-2 rounded-lg">
                            <span className="font-medium text-gray-700">Forensics</span>
                          </div>
                        </div>
                        <button
                          onClick={() => setShowAdvancedVerification(true)}
                          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 font-medium"
                        >
                          Start Advanced Verification
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* CGPA and Skills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CGPA / Percentage
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    placeholder="Enter CGPA (0-10)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Skills & Expertise
                  </label>
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="e.g., React, Python, ML"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !cgpa || !skills.trim() || (selectedCategory !== 'General' && !verificationResult?.isAuthentic)}
                className={`w-full py-3 px-6 rounded-xl font-medium transition-colors ${
                  isSubmitting || !cgpa || !skills.trim() || (selectedCategory !== 'General' && !verificationResult?.isAuthentic)
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                }`}
              >
                {isSubmitting ? 'Processing...' : existingProfile ? 'Update Profile' : 'Submit Profile'}
              </button>
            </div>

            {/* Info Section */}
            <div className="space-y-6">
              {/* Priority Score */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-xl border border-green-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Priority Score</h3>
                  <Award className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {priorityScore.toFixed(1)}
                </div>
                <p className="text-sm text-gray-600">
                  Lower = Higher Priority
                </p>
                {selectedCategoryInfo && (
                  <div className="mt-3 text-sm">
                    <span className="font-medium text-gray-700">Rank: </span>
                    <span className="text-blue-600">#{selectedCategoryInfo.priority}</span>
                  </div>
                )}
              </div>

              {/* AI Verification Features */}
              <div className="bg-purple-50 p-6 rounded-xl border border-purple-200">
                <div className="flex items-center space-x-2 mb-3">
                  <Eye className="w-5 h-5 text-purple-600" />
                  <h3 className="font-bold text-purple-900">AI Verification Features</h3>
                </div>
                <ul className="text-sm text-purple-700 space-y-2">
                  <li>• Metadata analysis & tampering detection</li>
                  <li>• Visual consistency & layout verification</li>
                  <li>• Content validation & cross-referencing</li>
                  <li>• Forensic analysis for authenticity</li>
                  <li>• Government database verification</li>
                  <li>• Blacklist & fraud detection</li>
                </ul>
              </div>

              {/* Benefits */}
              <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                <div className="flex items-center space-x-2 mb-3">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-blue-900">Benefits</h3>
                </div>
                <ul className="text-sm text-blue-700 space-y-2">
                  <li>• Priority-based allocation</li>
                  <li>• AI-powered matching</li>
                  <li>• Enhanced credibility</li>
                  <li>• Reserved positions access</li>
                  <li>• Personalized recommendations</li>
                </ul>
              </div>

              {/* Security */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <div className="flex items-center space-x-2 mb-3">
                  <Shield className="w-5 h-5 text-gray-600" />
                  <h3 className="font-bold text-gray-900">Security & Privacy</h3>
                </div>
                <p className="text-sm text-gray-600">
                  Advanced encryption, secure storage, and GDPR compliance ensure your data protection.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}