'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  TagIcon,
  DocumentArrowUpIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ShieldCheckIcon,
  ClockIcon,
  XCircleIcon,
  AcademicCapIcon,
  TrophyIcon,
  UsersIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore } from '@/lib/store'
import { useRouter } from 'next/navigation'
import { useCategoryStore, CasteCategory, CategoryProfile } from '@/lib/category-store'

const casteCategories: { value: CasteCategory; label: string; description: string; reservationPercentage: string }[] = [
  {
    value: 'ST',
    label: 'Scheduled Tribe (ST)',
    description: 'Indigenous tribal communities',
    reservationPercentage: '7.5%'
  },
  {
    value: 'SC',
    label: 'Scheduled Caste (SC)',
    description: 'Historically disadvantaged castes',
    reservationPercentage: '15%'
  },
  {
    value: 'OBC',
    label: 'Other Backward Classes (OBC)',
    description: 'Socially and educationally backward classes',
    reservationPercentage: '27%'
  },
  {
    value: 'EWS',
    label: 'Economically Weaker Section (EWS)',
    description: 'General category with annual income below ₹8 lakhs',
    reservationPercentage: '10%'
  },
  {
    value: 'PwD',
    label: 'Persons with Disabilities (PwD)',
    description: 'Individuals with certified disabilities',
    reservationPercentage: '4%'
  },
  {
    value: 'Ex-Serviceman',
    label: 'Ex-Serviceman',
    description: 'Former members of armed forces',
    reservationPercentage: '10%'
  },
  {
    value: 'Kashmiri Migrant',
    label: 'Kashmiri Migrant',
    description: 'Displaced persons from Kashmir',
    reservationPercentage: '2%'
  },
  {
    value: 'General',
    label: 'General Category',
    description: 'No reservation category',
    reservationPercentage: '50%'
  }
]

export default function CategoryPage() {
  const [selectedCategory, setSelectedCategory] = useState<CasteCategory>('General')
  const [cgpa, setCgpa] = useState<string>('')
  const [skills, setSkills] = useState<string>('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  
  const { user } = useAuthStore()
  const router = useRouter()
  const {
    createProfile,
    updateProfile,
    getProfileByUserId,
    uploadCertificate,
    getCertificateById,
    calculatePriorityScore,
    getRankedProfiles,
    getCategoryDistribution,
    certificates
  } = useCategoryStore()

  const [userProfile, setUserProfile] = useState<CategoryProfile | undefined>()
  const [priorityRank, setPriorityRank] = useState<number>(0)

  useEffect(() => {
    if (!user) {
      router.push('/auth')
      return
    }
    
    const profile = getProfileByUserId(user.id)
    setUserProfile(profile)
    
    if (profile) {
      setSelectedCategory(profile.category)
      setCgpa(profile.cgpa.toString())
      setSkills(profile.skills.join(', '))
      
      // Calculate current rank
      const rankedProfiles = getRankedProfiles()
      const rank = rankedProfiles.findIndex(p => p.id === profile.id) + 1
      setPriorityRank(rank)
    }
  }, [user, router, getProfileByUserId, getRankedProfiles])

  const userCertificate = user ? certificates.find(cert => cert.userId === user.id) : undefined

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedFile(file)
    }
  }

  const handleCertificateUpload = async () => {
    if (!user || !uploadedFile) return
    
    setIsUploading(true)
    setUploadStatus('idle')
    
    try {
      await uploadCertificate(user.id, uploadedFile)
      setUploadStatus('success')
      setUploadedFile(null)
    } catch (error) {
      console.error('Error uploading certificate:', error)
      setUploadStatus('error')
    } finally {
      setIsUploading(false)
    }
  }

  const handleSaveProfile = () => {
    if (!user) return
    
    const cgpaValue = parseFloat(cgpa)
    if (isNaN(cgpaValue) || cgpaValue < 0 || cgpaValue > 10) {
      alert('Please enter a valid CGPA between 0 and 10')
      return
    }
    
    const skillsList = skills.split(',').map(s => s.trim()).filter(s => s.length > 0)
    
    if (userProfile) {
      updateProfile(userProfile.id, {
        category: selectedCategory,
        cgpa: cgpaValue,
        skills: skillsList
      })
    } else {
      createProfile(user.id, selectedCategory, cgpaValue, skillsList)
    }
    
    // Refresh the profile
    const updatedProfile = getProfileByUserId(user.id)
    setUserProfile(updatedProfile)
    
    // Update rank
    const rankedProfiles = getRankedProfiles()
    const rank = rankedProfiles.findIndex(p => p.userId === user.id) + 1
    setPriorityRank(rank)
  }

  const currentPriorityScore = calculatePriorityScore(
    selectedCategory,
    parseFloat(cgpa) || 0,
    skills.split(',').map(s => s.trim()).filter(s => s.length > 0)
  )

  const requiresCertificate = selectedCategory !== 'General'
  const categoryDistribution = getCategoryDistribution()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mb-6"
        >
          <TagIcon className="h-8 w-8 text-white" />
        </motion.div>
        <h1 className="text-3xl font-bold text-foreground mb-4">Category & Priority Management</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Manage your category information, upload certificates, and check your priority ranking for internship allocation.
        </p>
      </div>

      {/* Priority Alert */}
      {userProfile && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6"
        >
          <div className="flex items-center gap-4">
            <TrophyIcon className="h-8 w-8 text-purple-600" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Your Priority Ranking</h3>
              <p className="text-gray-600">
                Current Rank: <span className="font-bold text-purple-600">#{priorityRank}</span> | 
                Priority Score: <span className="font-bold text-blue-600">{userProfile.priorityScore.toFixed(2)}</span>
              </p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Selection & Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TagIcon className="h-6 w-6 text-purple-600" />
              Category Information
            </CardTitle>
            <CardDescription>
              Select your category and enter your academic details for priority calculation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Category Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Category *
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as CasteCategory)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                {casteCategories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label} ({category.reservationPercentage})
                  </option>
                ))}
              </select>
              {selectedCategory !== 'General' && (
                <p className="text-sm text-gray-600 mt-1">
                  {casteCategories.find(c => c.value === selectedCategory)?.description}
                </p>
              )}
            </div>

            {/* CGPA Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CGPA *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                placeholder="Enter your CGPA (0.00 - 10.00)"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>

            {/* Skills Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Technical Skills *
              </label>
              <textarea
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Enter your skills separated by commas (e.g., Python, Java, React, Machine Learning)"
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>

            {/* Priority Score Preview */}
            {cgpa && skills && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Priority Score Preview</h4>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-purple-600">
                    {currentPriorityScore.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-600">(Lower is better)</span>
                </div>
              </div>
            )}

            <Button onClick={handleSaveProfile} className="w-full">
              Save Category Profile
            </Button>
          </CardContent>
        </Card>

        {/* Certificate Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheckIcon className="h-6 w-6 text-green-600" />
              Certificate Verification
              {requiresCertificate && (
                <span className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded-full">Required</span>
              )}
            </CardTitle>
            <CardDescription>
              {requiresCertificate 
                ? 'Upload your category certificate for verification to be eligible for reservations'
                : 'Certificate not required for General category'
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {requiresCertificate ? (
              <>
                {/* Certificate Status */}
                {userCertificate && (
                  <div className={`p-4 rounded-lg border ${
                    userCertificate.verificationStatus === 'verified' 
                      ? 'bg-green-50 border-green-200'
                      : userCertificate.verificationStatus === 'rejected'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-yellow-50 border-yellow-200'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      {userCertificate.verificationStatus === 'verified' && (
                        <CheckCircleIcon className="h-5 w-5 text-green-600" />
                      )}
                      {userCertificate.verificationStatus === 'rejected' && (
                        <XCircleIcon className="h-5 w-5 text-red-600" />
                      )}
                      {userCertificate.verificationStatus === 'pending' && (
                        <ClockIcon className="h-5 w-5 text-yellow-600" />
                      )}
                      <span className="font-medium">
                        Certificate {userCertificate.verificationStatus}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      File: {userCertificate.fileName}
                    </p>
                    {userCertificate.verificationDetails && (
                      <div className="mt-2 text-sm text-gray-600">
                        <p>Certificate No: {userCertificate.verificationDetails.certificateNumber}</p>
                        <p>Authenticity Score: {userCertificate.verificationDetails.authenticityScore}%</p>
                      </div>
                    )}
                  </div>
                )}

                {/* File Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Certificate
                  </label>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Supported: PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                  </p>
                </div>

                {uploadedFile && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm font-medium">Selected File:</p>
                    <p className="text-sm text-gray-600">{uploadedFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}

                <Button 
                  onClick={handleCertificateUpload}
                  disabled={!uploadedFile || isUploading}
                  className="w-full"
                >
                  {isUploading ? 'Uploading...' : 'Upload & Verify Certificate'}
                </Button>

                {uploadStatus === 'success' && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircleIcon className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-medium text-green-800">
                        Certificate uploaded successfully! Verification in progress...
                      </span>
                    </div>
                  </div>
                )}

                {uploadStatus === 'error' && (
                  <div className="bg-red-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <XCircleIcon className="h-5 w-5 text-red-600" />
                      <span className="text-sm font-medium text-red-800">
                        Upload failed. Please try again.
                      </span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <InformationCircleIcon className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                <p className="text-gray-600">
                  No certificate required for General category
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Category Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UsersIcon className="h-6 w-6 text-blue-600" />
            Category Distribution
          </CardTitle>
          <CardDescription>
            Current distribution of users across different categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(categoryDistribution).map(([category, count]) => {
              const categoryInfo = casteCategories.find(c => c.value === category)
              return (
                <div key={category} className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-sm font-medium text-gray-700">{categoryInfo?.label}</p>
                  <p className="text-xs text-gray-500">{categoryInfo?.reservationPercentage}</p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}