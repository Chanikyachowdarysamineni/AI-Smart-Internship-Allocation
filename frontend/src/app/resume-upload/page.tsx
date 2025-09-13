'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { 
  DocumentArrowUpIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  InformationCircleIcon,
  SparklesIcon,
  UserIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  CodeBracketIcon,
  TrashIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import ResumeUpload from '@/components/resume/resume-upload'
import { useAuthStore } from '@/lib/store'
import { useRouter } from 'next/navigation'
import { useResumeStore, ResumeUpload as ResumeUploadType } from '@/lib/resume-store'
import { InternshipRecommendationEngine, RecommendationScore, InternshipData } from '@/lib/recommendation-engine'
import { ParsedResume } from '@/lib/resume-store'
import { useRecommendationStore } from '@/lib/recommendation-store'

const benefits = [
  {
    icon: SparklesIcon,
    title: 'AI-Powered Analysis',
    description: 'Our advanced AI extracts and analyzes your skills, experience, and qualifications automatically.'
  },
  {
    icon: UserIcon,
    title: 'Enhanced Profile',
    description: 'Automatically populate your profile with extracted information for better job matching.'
  },
  {
    icon: BriefcaseIcon,
    title: 'Better Matches',
    description: 'Improve internship recommendations by providing comprehensive career information.'
  },
  {
    icon: AcademicCapIcon,
    title: 'Skills Recognition',
    description: 'Identify and categorize technical and soft skills from your experience and projects.'
  }
]

const supportedFormats = [
  { format: 'PDF', description: 'Preferred format for best parsing accuracy', supported: true },
  { format: 'DOC/DOCX', description: 'Microsoft Word documents', supported: true },
  { format: 'TXT', description: 'Plain text files', supported: true }
]

const requirements = [
  'File size should be under 10MB',
  'Resume should be in English',
  'Include contact information, skills, and experience',
  'Use standard resume format for best results',
  'Ensure text is readable (not scanned images)'
]

// Import internships data from the internships page
const allInternships: InternshipData[] = [
  {
    id: 1,
    title: 'Software Engineer',
    company: 'Google',
    location: 'Bangalore',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 50,000',
    description: 'Work on cutting-edge technology and scalable systems.',
    requirements: ['Python', 'Java', 'Data Structures', 'Algorithms'],
    posted: '2 days ago',
    domain: 'Machine Learning',
    minQualification: 'B.Tech',
    minCGPA: 8.5,
    companyType: 'Private',
    website: 'https://www.google.com',
    email: 'careers@google.com'
  },
  {
    id: 2,
    title: 'Data Scientist',
    company: 'Microsoft',
    location: 'Hyderabad',
    type: 'Remote',
    duration: '5 months',
    stipend: 'INR 45,000',
    description: 'Develop AI and machine learning solutions.',
    requirements: ['Python', 'Machine Learning', 'TensorFlow', 'Statistics'],
    posted: '1 day ago',
    domain: 'Machine Learning',
    minQualification: 'M.Tech',
    minCGPA: 8.0,
    companyType: 'Private',
    website: 'https://www.microsoft.com',
    email: 'careers@microsoft.com'
  },
  {
    id: 3,
    title: 'Full Stack Developer',
    company: 'Amazon',
    location: 'Chennai',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Build scalable web applications and services.',
    requirements: ['JavaScript', 'React', 'Node.js', 'AWS'],
    posted: '3 days ago',
    domain: 'Web Development',
    minQualification: 'B.Tech',
    minCGPA: 7.5,
    companyType: 'Private',
    website: 'https://www.amazon.com',
    email: 'careers@amazon.com'
  },
  {
    id: 4,
    title: 'Cybersecurity Analyst',
    company: 'TCS',
    location: 'Mumbai',
    type: 'Hybrid',
    duration: '4 months',
    stipend: 'INR 30,000',
    description: 'Protect systems and networks from security threats.',
    requirements: ['Network Security', 'Ethical Hacking', 'Python', 'Linux'],
    posted: '1 week ago',
    domain: 'Cybersecurity',
    minQualification: 'B.Tech',
    minCGPA: 7.0,
    companyType: 'Private',
    website: 'https://www.tcs.com',
    email: 'careers@tcs.com'
  },
  {
    id: 5,
    title: 'Space Technology Intern',
    company: 'ISRO',
    location: 'Bangalore',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on satellite technology and space missions.',
    requirements: ['Aerospace Engineering', 'MATLAB', 'Simulink', 'C++'],
    posted: '5 days ago',
    domain: 'Aerospace',
    minQualification: 'M.Tech',
    minCGPA: 8.5,
    companyType: 'Government',
    website: 'https://www.isro.gov.in',
    email: 'careers@isro.gov.in'
  }
]

export default function ResumeUploadPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedResume, setSelectedResume] = useState<ResumeUploadType | null>(null)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const { user } = useAuthStore()
  const router = useRouter()
  const { 
    getResumesByUserId, 
    deleteResume, 
    getFileData, 
    analytics, 
    searchResumes,
    exportResumes,
    clearUserData,
    setActiveResume 
  } = useResumeStore()

  const userResumes = user ? getResumesByUserId(user.id) : []
  const filteredResumes = searchQuery 
    ? searchResumes(searchQuery, user?.id || '') 
    : userResumes

  const [recommendations, setRecommendations] = useState<RecommendationScore[]>([])
  const [showRecommendations, setShowRecommendations] = useState(false)
  const { 
    saveRecommendations, 
    getRecommendationsByUserId, 
    currentRecommendation,
    setCurrentRecommendation 
  } = useRecommendationStore()

  useEffect(() => {
    if (!user) {
      router.push('/auth')
      return
    }
    
    // Load existing recommendations for the user
    const existingRecommendations = getRecommendationsByUserId(user.id)
    if (existingRecommendations.length > 0) {
      const latest = existingRecommendations[existingRecommendations.length - 1]
      setCurrentRecommendation(latest.id)
      
      // Convert stored recommendations back to RecommendationScore format
      const convertedRecommendations: RecommendationScore[] = latest.recommendations.map(rec => ({
        internship: allInternships.find(i => i.id === rec.internshipId)!,
        score: rec.score,
        matchingFactors: rec.matchingFactors,
        reasons: rec.reasons,
        skillMatch: rec.skillMatch,
        qualificationMatch: rec.qualificationMatch,
        domainMatch: rec.domainMatch
      })).filter(rec => rec.internship) // Filter out any missing internships
      
      setRecommendations(convertedRecommendations)
      setShowRecommendations(true)
    }
  }, [user, router, getRecommendationsByUserId, setCurrentRecommendation])

  const handleResumeAnalysis = (parsedResume: ParsedResume) => {
    if (!user) return
    
    // Generate recommendations using the AI engine
    const aiRecommendations = InternshipRecommendationEngine.generateRecommendations(
      parsedResume,
      allInternships,
      10
    )
    
    // Save recommendations to persistent store
    const activeResume = getResumesByUserId(user.id).find(r => r.isActive)
    if (activeResume) {
      saveRecommendations(user.id, activeResume.id, aiRecommendations)
    }
    
    setRecommendations(aiRecommendations)
    setShowRecommendations(true)
  }

  const handleViewInternship = (internshipId: number) => {
    // Navigate to internships page with specific company filter
    const internship = allInternships.find(i => i.id === internshipId)
    if (internship) {
      router.push(`/internships?company=${encodeURIComponent(internship.company)}`)
    }
  }

  const handleFileSelected = (file: File) => {
    setResumeFile(file)
  }

  const handleResumeUploaded = (parsedData: ParsedResume) => {
    // Handle parsed resume data if needed
    if (handleResumeAnalysis) {
      handleResumeAnalysis(parsedData)
    }
  }

  const handleDeleteResume = (id: string) => {
    if (confirm('Are you sure you want to delete this resume? This action cannot be undone.')) {
      deleteResume(id)
    }
  }

  const handleDownloadResume = (resume: ResumeUploadType) => {
    const fileData = getFileData(resume.id)
    if (fileData) {
      const link = document.createElement('a')
      link.href = fileData
      link.download = resume.fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleExportData = () => {
    if (user) {
      const exportData = exportResumes(user.id)
      const blob = new Blob([exportData], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `resume-data-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  const handleSetActive = (id: string) => {
    if (user) {
      setActiveResume(id, user.id)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-6"
        >
          <DocumentArrowUpIcon className="h-8 w-8 text-white" />
        </motion.div>
        <h1 className="text-3xl font-bold text-foreground mb-4">Resume Upload & Analysis</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Upload your resume and let our AI extract valuable information to enhance your profile and improve internship matching.
        </p>
      </div>

      {/* Benefits Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {benefits.map((benefit, index) => (
          <motion.div
            key={benefit.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="h-full text-center">
              <CardContent className="p-6">
                <benefit.icon className="h-8 w-8 text-blue-500 mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DocumentArrowUpIcon className="h-6 w-6 text-blue-600" />
              Upload Resume
              <span className="ml-auto text-sm font-normal text-gray-500">
                Total: {userResumes.length} resume{userResumes.length !== 1 ? 's' : ''}
              </span>
            </CardTitle>
            <CardDescription>
              Upload your resume to automatically extract and analyze your professional information from PDF, DOCX, or TXT files
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResumeUpload 
              onResumeUploaded={handleResumeUploaded}
              onResumeAnalysis={handleResumeAnalysis}
            />
          </CardContent>
        </Card>

        {/* Space for future components */}
        <div className="hidden lg:block"></div>
      </div>

      {/* AI-Powered Internship Recommendations */}
      {showRecommendations && recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SparklesIcon className="h-6 w-6 text-purple-600" />
                AI-Powered Internship Recommendations
                <span className="ml-auto text-sm font-normal text-gray-500">
                  {recommendations.length} matches found
                </span>
              </CardTitle>
              <CardDescription>
                Based on your resume analysis, here are the top internship opportunities that match your skills and experience
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {recommendations.map((recommendation, index) => (
                  <motion.div
                    key={recommendation.internship.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-foreground">
                            {recommendation.internship.company}
                          </h3>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            recommendation.internship.companyType === 'Government' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {recommendation.internship.companyType}
                          </span>
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm text-green-600 font-medium">
                              {Math.round(recommendation.score * 100)}% Match
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-2">
                          {recommendation.internship.title} • {recommendation.internship.location} • {recommendation.internship.duration}
                        </p>
                        
                        <div className="flex flex-wrap gap-2 mb-3">
                          {recommendation.matchingFactors.map((factor, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800"
                            >
                              {factor}
                            </span>
                          ))}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <span>💰 {recommendation.internship.stipend}</span>
                          <span>📍 {recommendation.internship.type}</span>
                          <span>🎯 {recommendation.internship.domain}</span>
                        </div>
                        
                        <div className="text-sm text-muted-foreground">
                          <strong>Why this matches:</strong>
                          <ul className="list-disc list-inside mt-1">
                            {recommendation.reasons.slice(0, 3).map((reason, idx) => (
                              <li key={idx}>{reason}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          onClick={() => handleViewInternship(recommendation.internship.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {recommendations.length === 0 && (
                <div className="text-center py-8">
                  <MagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No matching internships found. Try updating your resume with more relevant skills and experience.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
