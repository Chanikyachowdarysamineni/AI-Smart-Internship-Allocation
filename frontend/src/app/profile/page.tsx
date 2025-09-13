'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  UserIcon,
  PencilIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  CodeBracketIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  CheckCircleIcon,
  XMarkIcon,
  PlusIcon,
  TrashIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore, type User, type AcademicQualification, type EntranceTest } from '@/lib/store'
import ProfileSections from './profile-sections'

export default function ProfilePage() {
  const { user, updateProfile } = useAuthStore()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  
  const [formData, setFormData] = useState<Partial<User>>({})

  useEffect(() => {
    if (!user) {
      router.push('/auth')
      return
    }
    
    // Initialize form data with user data
    setFormData({
      ...user,
      academicQualifications: user.academicQualifications || [],
      preferredLocations: user.preferredLocations || ['', '', '', ''],
      entranceTests: user.entranceTests || [],
      languagesKnown: user.languagesKnown || [],
      extraCurricularActivities: user.extraCurricularActivities || [],
      certifications: user.certifications || [],
      technicalEvents: user.technicalEvents || [],
      eventsAttended: user.eventsAttended || [],
      socialMedia: user.socialMedia || {}
    })
  }, [user, router])

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleArrayFieldChange = (field: string, index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field as keyof User] as string[] || []).map((item, i) => i === index ? value : item)
    }))
  }

  const addArrayField = (field: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field as keyof User] as string[] || []), '']
    }))
  }

  const removeArrayField = (field: string, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field as keyof User] as string[] || []).filter((_, i) => i !== index)
    }))
  }

  const handleAcademicQualificationChange = (index: number, field: keyof AcademicQualification, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      academicQualifications: (prev.academicQualifications || []).map((qual, i) => 
        i === index ? { ...qual, [field]: value } : qual
      )
    }))
  }

  const addAcademicQualification = () => {
    setFormData(prev => ({
      ...prev,
      academicQualifications: [
        ...(prev.academicQualifications || []),
        { qualification: '', institute: '', percentage: 0, yearOfResult: '', status: 'In Progress' as const }
      ]
    }))
  }

  const removeAcademicQualification = (index: number) => {
    setFormData(prev => ({
      ...prev,
      academicQualifications: (prev.academicQualifications || []).filter((_, i) => i !== index)
    }))
  }

  const handleEntranceTestChange = (index: number, field: keyof EntranceTest, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      entranceTests: (prev.entranceTests || []).map((test, i) => 
        i === index ? { ...test, [field]: value } : test
      )
    }))
  }

  const addEntranceTest = () => {
    setFormData(prev => ({
      ...prev,
      entranceTests: [
        ...(prev.entranceTests || []),
        { testName: '', year: '', marksScored: 0 }
      ]
    }))
  }

  const removeEntranceTest = (index: number) => {
    setFormData(prev => ({
      ...prev,
      entranceTests: (prev.entranceTests || []).filter((_, i) => i !== index)
    }))
  }

  const handleSocialMediaChange = (platform: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [platform]: value
      }
    }))
  }

  const handleSave = () => {
    updateProfile(formData)
    setIsEditing(false)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string
        setProfileImage(imageUrl)
        handleInputChange('avatar', imageUrl)
      }
      reader.readAsDataURL(file)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-6">Please sign in to view your profile.</p>
          <Button onClick={() => router.push('/auth')}>
            Go to Login
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Profile of {formData.name || user.name}
            </h1>
            <p className="text-muted-foreground mt-1">
              {user.role === 'student' ? 'Student Profile' : 'Company Profile'}
            </p>
          </div>
          <Button
            onClick={() => setIsEditing(!isEditing)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <PencilIcon className="h-4 w-4 mr-2" />
            {isEditing ? 'Cancel' : 'Edit'}
          </Button>
        </div>

        {/* Main Profile Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Left Side - Basic Info */}
              <div className="flex-1 space-y-4">
                {/* Profile Image and Basic Details */}
                <div className="flex items-start gap-6">
                  <div className="relative">
                    <div className="w-32 h-32 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center overflow-hidden">
                      {profileImage || user.avatar ? (
                        <img 
                          src={profileImage || user.avatar} 
                          alt="Profile" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UserIcon className="h-16 w-16 text-white" />
                      )}
                    </div>
                    {isEditing && (
                      <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-1 rounded-full cursor-pointer hover:bg-blue-700">
                        <PencilIcon className="h-3 w-3" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  <div className="flex-1 space-y-3">
                    {/* Student ID */}
                    {user.role === 'student' && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Student ID (Enrollment number)</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.studentId || ''}
                            onChange={(e) => handleInputChange('studentId', e.target.value)}
                            className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                            placeholder="Enter student ID"
                          />
                        ) : (
                          <p className="text-gray-900">{formData.studentId || 'Not provided'}</p>
                        )}
                      </div>
                    )}

                    {/* Category */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Category</label>
                      {isEditing ? (
                        <select
                          value={formData.category || 'GENERAL'}
                          onChange={(e) => handleInputChange('category', e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                        >
                          <option value="GENERAL">GENERAL</option>
                          <option value="OBC">OBC</option>
                          <option value="SC">SC</option>
                          <option value="ST">ST</option>
                          <option value="EWS">EWS</option>
                        </select>
                      ) : (
                        <p className="text-gray-900">{formData.category || 'GENERAL'}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Email</label>
                      <p className="text-gray-900 flex items-center gap-2">
                        <EnvelopeIcon className="h-4 w-4" />
                        {user.email}
                      </p>
                    </div>

                    {/* Contact Info */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Contact Info</label>
                      {isEditing ? (
                        <input
                          type="tel"
                          value={formData.phone || ''}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="Enter phone number"
                        />
                      ) : (
                        <p className="text-gray-900 flex items-center gap-2">
                          <PhoneIcon className="h-4 w-4" />
                          {formData.phone || 'Not provided'}
                        </p>
                      )}
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Gender</label>
                      {isEditing ? (
                        <select
                          value={formData.gender || 'MALE'}
                          onChange={(e) => handleInputChange('gender', e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                        >
                          <option value="MALE">MALE</option>
                          <option value="FEMALE">FEMALE</option>
                          <option value="OTHER">OTHER</option>
                        </select>
                      ) : (
                        <p className="text-gray-900">{formData.gender || 'Not specified'}</p>
                      )}
                    </div>

                    {/* Area of Interest */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Area of Interest</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.areaOfInterest || ''}
                          onChange={(e) => handleInputChange('areaOfInterest', e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="e.g., Web development"
                        />
                      ) : (
                        <p className="text-gray-900">{formData.areaOfInterest || 'Not specified'}</p>
                      )}
                    </div>

                    {/* Nationality */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Nationality</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.nationality || 'Indian'}
                          onChange={(e) => handleInputChange('nationality', e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                        />
                      ) : (
                        <p className="text-gray-900">{formData.nationality || 'Indian'}</p>
                      )}
                    </div>

                    {/* Physically Handicapped */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Physically Handicapped</label>
                      {isEditing ? (
                        <select
                          value={formData.physicallyHandicapped ? 'YES' : 'NO'}
                          onChange={(e) => handleInputChange('physicallyHandicapped', e.target.value === 'YES')}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                        >
                          <option value="NO">NO</option>
                          <option value="YES">YES</option>
                        </select>
                      ) : (
                        <p className="text-gray-900">{formData.physicallyHandicapped ? 'YES' : 'NO'}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Documents Section */}
                <div className="border-t pt-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Documents:</h3>
                  <div className="flex gap-2 flex-wrap">
                    <Button variant="outline" size="sm" className="bg-blue-600 text-white">
                      <DocumentTextIcon className="h-4 w-4 mr-1" />
                      Resume
                    </Button>
                    <Button variant="outline" size="sm" className="bg-blue-600 text-white">
                      <DocumentTextIcon className="h-4 w-4 mr-1" />
                      Transcript
                    </Button>
                    <Button variant="outline" size="sm" className="bg-blue-600 text-white">
                      <DocumentTextIcon className="h-4 w-4 mr-1" />
                      Government ID
                    </Button>
                    <Button variant="outline" size="sm" className="bg-blue-600 text-white">
                      <DocumentTextIcon className="h-4 w-4 mr-1" />
                      Other Documents
                    </Button>
                  </div>
                </div>
              </div>

              {/* Right Side - Social Media */}
              <div className="lg:w-80">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Social Media:</h3>
                  <div className="space-y-3">
                    {/* GitHub */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">GitHub</label>
                      {isEditing ? (
                        <input
                          type="url"
                          value={formData.socialMedia?.github || ''}
                          onChange={(e) => handleSocialMediaChange('github', e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="GitHub profile URL"
                        />
                      ) : (
                        <p className="text-blue-600 hover:underline cursor-pointer">
                          {formData.socialMedia?.github || 'Not provided'}
                        </p>
                      )}
                    </div>

                    {/* LinkedIn */}
                    <div>
                      <label className="text-sm font-medium text-gray-600">LinkedIn</label>
                      {isEditing ? (
                        <input
                          type="url"
                          value={formData.socialMedia?.linkedin || ''}
                          onChange={(e) => handleSocialMediaChange('linkedin', e.target.value)}
                          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="LinkedIn profile URL"
                        />
                      ) : (
                        <p className="text-blue-600 hover:underline cursor-pointer">
                          {formData.socialMedia?.linkedin || 'Not provided'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About Me Section */}
        <Card>
          <CardHeader>
            <CardTitle>About Me</CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <textarea
                value={formData.aboutMe || ''}
                onChange={(e) => handleInputChange('aboutMe', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                rows={4}
                placeholder="Tell us about yourself, your interests, and goals..."
              />
            ) : (
              <p className="text-gray-900">
                {formData.aboutMe || 'No description provided yet.'}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Additional Profile Sections */}
        <ProfileSections
          formData={formData}
          isEditing={isEditing}
          handleInputChange={handleInputChange}
          handleArrayFieldChange={handleArrayFieldChange}
          addArrayField={addArrayField}
          removeArrayField={removeArrayField}
          handleAcademicQualificationChange={handleAcademicQualificationChange}
          addAcademicQualification={addAcademicQualification}
          removeAcademicQualification={removeAcademicQualification}
          handleEntranceTestChange={handleEntranceTestChange}
          addEntranceTest={addEntranceTest}
          removeEntranceTest={removeEntranceTest}
        />

        {isEditing && (
          <div className="flex gap-4">
            <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
              <CheckCircleIcon className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
            <Button onClick={() => setIsEditing(false)} variant="outline">
              <XMarkIcon className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
