'use client'

import { useState, useCallback } from 'react'
import { useAuthStore } from '@/lib/store'
import { 
  AcademicCapIcon, 
  CloudArrowUpIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ShieldCheckIcon,
  TrashIcon,
  DocumentTextIcon,
  TrophyIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline'
import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export type CertificateType = 'academic' | 'professional' | 'technical' | 'achievement' | 'course' | 'language' | 'compliance' | 'membership' | 'other'

export type VerificationStatus = 'pending' | 'verifying' | 'verified' | 'rejected' | 'expired' | 'warning' | 'processing'

interface BaseCertificateData {
  certificateName: string
  recipientName: string
  issuerName: string
  issueDate: string
  expiryDate?: string
  certificateId?: string
  verificationUrl?: string
  issuerLogo?: string
  issuerUrl?: string
}

interface AcademicCertificate extends BaseCertificateData {
  type: 'academic'
  institution: string
  fieldOfStudy: string
  degreeLevel: string
  grade?: string
  credits?: number
  gpa?: number
}

interface ProfessionalCertificate extends BaseCertificateData {
  type: 'professional'
  skills: string[]
  industry: string
  accreditation?: string
  hours?: number
}

interface TechnicalCertificate extends BaseCertificateData {
  type: 'technical'
  technology: string
  version?: string
  level?: string
  skills: string[]
  projectUrl?: string
}

interface AchievementCertificate extends BaseCertificateData {
  type: 'achievement'
  category: string
  description: string
  awardLevel?: string
  competitionName?: string
}

interface CourseCertificate extends BaseCertificateData {
  type: 'course'
  provider: string
  courseCode?: string
  duration: string
  skills: string[]
  instructor?: string
}

type CertificateData = AcademicCertificate | ProfessionalCertificate | TechnicalCertificate | AchievementCertificate | CourseCertificate

export interface CertificateVerificationResult {
  id: string
  fileName: string
  fileType: string
  fileSize: number
  uploadDate: string
  lastVerified?: string
  status: VerificationStatus
  verificationScore: number
  confidence: 'high' | 'medium' | 'low'
  issues: string[]
  warnings: string[]
  suggestions: string[]
  certificateType: CertificateType
  extractedData?: CertificateData
  metadata: {
    isExpired: boolean
    isRevoked: boolean
    isTampered: boolean
    verificationMethod: 'ocr' | 'api' | 'manual' | 'blockchain'
  }
}

// Helper functions for certificate type detection and data extraction
const getCertificateType = (fileName: string): CertificateType => {
  const name = fileName.toLowerCase()
  
  // Check for academic certificates
  if (name.includes('degree') || name.includes('diploma') || name.includes('graduation') || 
      name.includes('transcript') || name.includes('academic')) {
    return 'academic'
  }
  
  // Check for professional certifications
  if (name.match(/certification|certificate|certified|^aws-?|^azure|^gcp|^ccna|^ccnp|^pmp|^cissp|^comptia/i)) {
    return 'professional'
  }
  
  // Check for technical certificates
  if (name.includes('technical') || name.includes('programming') || name.includes('coding') || 
      name.includes('developer') || name.includes('engineering') || name.includes('bootcamp')) {
    return 'technical'
  }
  
  // Check for language certificates
  if (name.includes('language') || name.includes('ielts') || name.includes('toefl') || 
      name.includes('english') || name.includes('spanish') || name.includes('french')) {
    return 'language'
  }
  
  // Check for compliance certificates
  if (name.includes('compliance') || name.includes('gdpr') || name.includes('hipaa') || 
      name.includes('iso') || name.includes('soc')) {
    return 'compliance'
  }
  
  // Check for membership certificates
  if (name.includes('membership') || name.includes('association') || 
      name.includes('institute') || name.includes('society')) {
    return 'membership'
  }
  
  // Check for course completion certificates
  if (name.includes('course') || name.includes('training') || name.includes('workshop') || 
      name.includes('seminar') || name.includes('webinar')) {
    return 'course'
  }
  
  // Check for achievement/award certificates
  if (name.includes('award') || name.includes('achievement') || name.includes('competition') || 
      name.includes('recognition') || name.includes('honor')) {
    return 'achievement'
  }
  
  return 'other'
}

const getCertificateName = (type: CertificateType, fileName: string = ''): string => {
  // Try to extract name from filename if it looks meaningful
  const cleanName = fileName
    .replace(/[-_]/g, ' ')  // Replace underscores and hyphens with spaces
    .replace(/\.[^/.]+$/, '')  // Remove file extension
    .replace(/([a-z])([A-Z])/g, '$1 $2')  // Add space before capital letters
    .trim()
    
  if (cleanName.split(' ').length > 2) {
    return cleanName
  }

  const names: Record<CertificateType, string> = {
    academic: 'Academic Degree Certificate',
    professional: 'Professional Certification',
    technical: 'Technical Certification',
    language: 'Language Proficiency Certificate',
    compliance: 'Compliance Certificate',
    membership: 'Professional Membership',
    achievement: 'Achievement Award',
    course: 'Course Completion Certificate',
    other: 'Certificate of Completion'
  }
  
  return names[type] || 'Certificate'
}

const getIssuerName = (type: CertificateType): string => {
  const issuers: Record<CertificateType, string> = {
    academic: 'University',
    professional: 'Certification Authority',
    technical: 'Technology Institute',
    language: 'Language Testing Organization',
    compliance: 'Compliance Organization',
    membership: 'Professional Association',
    achievement: 'Awarding Body',
    course: 'Educational Institution',
    other: 'Issuing Organization'
  }
  return issuers[type] || 'Issuing Organization'
}

const getSkillsForCertificate = (type: CertificateType): string[] => {
  const skills: Record<CertificateType, string[]> = {
    academic: ['Academic Excellence', 'Research', 'Critical Thinking'],
    professional: ['Professional Skills', 'Industry Knowledge', 'Leadership'],
    technical: ['Technical Skills', 'Programming', 'System Design'],
    language: ['Language Proficiency', 'Communication', 'Writing'],
    compliance: ['Regulatory Knowledge', 'Compliance', 'Risk Management'],
    membership: ['Professional Development', 'Networking', 'Industry Standards'],
    achievement: ['Excellence', 'Innovation', 'Teamwork'],
    course: ['Coursework', 'Practical Skills', 'Theoretical Knowledge'],
    other: ['General Skills', 'Professional Development']
  }
  return skills[type] || ['General Skills']
}

const getCertificateIcon = (type: CertificateType): React.ReactElement => {
  const iconClass = 'h-5 w-5'
  
  const icons: Record<CertificateType, React.ReactElement> = {
    academic: <AcademicCapIcon className={`${iconClass} text-blue-500`} />,
    professional: <BuildingOfficeIcon className={`${iconClass} text-purple-500`} />,
    technical: <DocumentTextIcon className={`${iconClass} text-green-500`} />,
    language: <DocumentTextIcon className={`${iconClass} text-teal-500`} />,
    compliance: <ShieldCheckIcon className={`${iconClass} text-amber-500`} />,
    membership: <DocumentTextIcon className={`${iconClass} text-rose-500`} />,
    achievement: <TrophyIcon className={`${iconClass} text-yellow-500`} />,
    course: <AcademicCapIcon className={`${iconClass} text-indigo-500`} />,
    other: <DocumentTextIcon className={`${iconClass} text-gray-500`} />
  }
  
  return icons[type] || <ShieldCheckIcon className={`${iconClass} text-gray-400`} />
}

// Helper function to generate mock certificate data based on type
const generateMockCertificateData = (type: CertificateType, fileName: string): CertificateData => {
  const baseData = {
    certificateName: getCertificateName(type, fileName),
    recipientName: 'John Doe', // In a real app, this would come from user profile
    issuerName: getIssuerName(type),
    issueDate: new Date().toISOString().split('T')[0],
    certificateId: `CERT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
  }

  switch (type) {
    case 'academic':
      return {
        ...baseData,
        type: 'academic',
        institution: 'University of Technology',
        fieldOfStudy: 'Computer Science',
        degreeLevel: 'Bachelor',
        grade: 'A',
        credits: 120,
        gpa: 3.8
      }
    case 'professional':
      return {
        ...baseData,
        type: 'professional',
        skills: ['Cloud Computing', 'System Architecture', 'Security'],
        industry: 'Information Technology',
        accreditation: 'ISO/IEC 17024',
        hours: 40
      }
    case 'technical':
      return {
        ...baseData,
        type: 'technical',
        technology: 'React',
        version: '18',
        level: 'Advanced',
        skills: ['JavaScript', 'React', 'TypeScript'],
        projectUrl: 'https://example.com/project'
      }
    case 'achievement':
      return {
        ...baseData,
        type: 'achievement',
        category: 'Hackathon',
        description: 'First place in annual coding competition',
        awardLevel: 'Gold',
        competitionName: 'Global Hackathon 2023'
      }
    case 'course':
      return {
        ...baseData,
        type: 'course',
        provider: 'Online Learning Platform',
        courseCode: 'CS101',
        duration: '8 weeks',
        skills: ['Web Development', 'Frontend'],
        instructor: 'Jane Smith'
      }
    default:
      return {
        ...baseData,
        type: 'course', // Default to course type for other cases
        provider: 'Issuing Organization',
        duration: 'Self-paced',
        skills: ['General Skills']
      }
  }
}

export default function CertificateVerificationPage() {
  const { user, isAuthenticated } = useAuthStore()
  const [certificates, setCertificates] = useState<CertificateVerificationResult[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  // Redirect if not authenticated or not a student
  if (!isAuthenticated || user?.role !== 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Access Denied</h3>
          <p className="mt-1 text-sm text-gray-500">
            Certificate verification is only available for students.
          </p>
        </div>
      </div>
    )
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }, [])

  const handleFiles = async (files: FileList) => {
    setIsUploading(true)
    
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        // Validate file type - certificates are typically images or PDFs
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'image/webp']
        if (!allowedTypes.includes(file.type)) {
          alert(`File type ${file.type} is not supported. Please upload PDF, JPG, PNG, or WEBP files.`)
          continue
        }
        
        const certificateType = getCertificateType(file.name)
        const newCertificate: CertificateVerificationResult = {
          id: `cert-${Date.now()}-${i}`,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          uploadDate: new Date().toISOString(),
          status: 'pending',
          verificationScore: 0,
          issues: [],
          warnings: [],
          suggestions: [],
          certificateType,
          confidence: 'medium',
          metadata: {
            isExpired: false,
            isRevoked: false,
            isTampered: false,
            verificationMethod: 'manual'
          }
        }
        
        setCertificates(prev => [...prev, newCertificate])
      }
    } catch (error) {
      console.error('Error processing files:', error)
      alert('An error occurred while processing the files. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleVerifyCertificate = async (certificateId: string) => {
    setCertificates(prev => 
      prev.map(cert => 
        cert.id === certificateId 
          ? { 
              ...cert, 
              status: 'processing',
              metadata: {
                ...cert.metadata,
                verificationMethod: 'ocr'
              }
            }
          : cert
      )
    )

    // Simulate verification delay
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Random verification result (in a real app, this would be an API call)
    const isVerified = Math.random() > 0.3
    const score = Math.floor(Math.random() * 40) + 60 // Random score between 60-100
    
    if (isVerified) {
      setCertificates(prev => 
        prev.map(cert => {
          if (cert.id === certificateId) {
            const certificateType = cert.certificateType
            const extractedData = generateMockCertificateData(certificateType, cert.fileName)
            
            return {
              ...cert,
              status: 'verified',
              verificationScore: score,
              extractedData,
              lastVerified: new Date().toISOString(),
              confidence: score > 85 ? 'high' : score > 70 ? 'medium' : 'low',
              issues: [],
              warnings: score < 80 ? ['Low confidence verification'] : [],
              suggestions: score < 90 ? ['Consider re-uploading a clearer image for better verification'] : [],
              metadata: {
                isExpired: false,
                isRevoked: false,
                isTampered: false,
                verificationMethod: 'ocr' as const
              }
            }
          }
          return cert
        })
      )
    } else {
      setCertificates(prev => 
        prev.map(cert => 
          cert.id === certificateId 
            ? { 
                ...cert, 
                status: 'rejected',
                verificationScore: score,
                issues: ['Unable to verify certificate authenticity'],
                suggestions: ['Ensure the certificate is not expired', 'Check for any tampering', 'Contact the issuing authority'],
                lastVerified: new Date().toISOString(),
                confidence: 'low',
                metadata: {
                  ...cert.metadata,
                  isExpired: Math.random() > 0.5,
                  isRevoked: Math.random() > 0.7,
                  isTampered: Math.random() > 0.8,
                  verificationMethod: 'ocr' as const
                }
              }
            : cert
        )
      )
    }
  }

  const removeCertificate = (id: string) => {
    setCertificates(prev => prev.filter(cert => cert.id !== id))
  }

  const getStatusIcon = (status: CertificateVerificationResult['status']) => {
    switch (status) {
      case 'verified':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'rejected':
        return <XCircleIcon className="h-5 w-5 text-red-500" />
      case 'processing':
        return <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      default:
        return <ShieldCheckIcon className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusColor = (status: CertificateVerificationResult['status']) => {
    switch (status) {
      case 'verified':
        return 'bg-green-50 text-green-700 ring-green-600/20'
      case 'rejected':
        return 'bg-red-50 text-red-700 ring-red-600/20'
      case 'processing':
        return 'bg-blue-50 text-blue-700 ring-blue-600/20'
      default:
        return 'bg-gray-50 text-gray-700 ring-gray-600/20'
    }
  }

  // Render certificate details based on type
  const renderCertificateDetails = (cert: CertificateVerificationResult) => {
    if (!cert.extractedData) return null
    
    const { extractedData } = cert
    
    // Type guard to check if the certificate has skills
    const hasSkills = (data: any): data is { skills: string[] } => {
      return data && 'skills' in data && Array.isArray(data.skills)
    }
    
    return (
      <div className="mt-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-gray-500">Certificate Name</h4>
            <p className="mt-1 text-sm text-gray-900">{extractedData.certificateName}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Issued By</h4>
            <p className="mt-1 text-sm text-gray-900">{extractedData.issuerName}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500">Issue Date</h4>
            <p className="mt-1 text-sm text-gray-900">
              {new Date(extractedData.issueDate).toLocaleDateString()}
            </p>
          </div>
          {extractedData.expiryDate && (
            <div>
              <h4 className="text-sm font-medium text-gray-500">Expiry Date</h4>
              <p className="mt-1 text-sm text-gray-900">
                {new Date(extractedData.expiryDate).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
        
        {hasSkills(extractedData) && extractedData.skills.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-500">Skills</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {extractedData.skills.map((skill, idx) => (
                <span 
                  key={idx}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Certificate Verification</h1>
          <p className="mt-2 text-gray-600">
            Upload your certificates for AI-powered verification and authenticity checks. Supports all types of certificates including academic, professional, technical, and achievement certificates.
          </p>
        </div>

        {/* Upload Area */}
        <div className="mb-8">
          <div
            className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
              dragActive 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="text-center">
              <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4">
                <label htmlFor="file-upload" className="cursor-pointer">
                  <span className="mt-2 block text-sm font-medium text-gray-900">
                    Drop certificate files here or click to upload
                  </span>
                  <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    className="sr-only"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={(e) => e.target.files && handleFiles(e.target.files)}
                  />
                </label>
                <p className="mt-1 text-xs text-gray-500">
                  PDF, JPG, PNG, WEBP up to 10MB each
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Certificates List */}
        <div className="space-y-4">
          <AnimatePresence>
            {certificates.map((cert) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 flex items-center space-x-2">
                      {getStatusIcon(cert.status)}
                      {getCertificateIcon(cert.certificateType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {cert.fileName}
                        </h3>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                          {cert.certificateType}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {(cert.fileSize / 1024 / 1024).toFixed(2)} MB • {new Date(cert.uploadDate).toLocaleDateString()}
                      </p>
                      
                      {/* Status Badge */}
                      <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset mt-2 ${getStatusColor(cert.status)}`}>
                        {cert.status.charAt(0).toUpperCase() + cert.status.slice(1)}
                        {cert.status === 'verified' && ` (${cert.verificationScore}% confidence)`}
                      </span>

                      {/* Verification Details */}
                      {cert.status !== 'pending' && cert.status !== 'processing' && (
                        <div className="mt-4 space-y-3">
                          {/* Issues */}
                          {cert.issues.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-red-800 mb-2">Issues Found:</h4>
                              <ul className="text-sm text-red-600 space-y-1">
                                {cert.issues.map((issue: string, index: number) => (
                                  <li key={index} className="flex items-start">
                                    <span className="mr-2">•</span>
                                    {issue}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Suggestions */}
                          {cert.suggestions.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-green-800 mb-2">
                                {cert.status === 'verified' ? 'Verification Results:' : 'Suggestions:'}
                              </h4>
                              <ul className="text-sm text-green-600 space-y-1">
                                {cert.suggestions.map((suggestion: string, index: number) => (
                                  <li key={index} className="flex items-start">
                                    <span className="mr-2">•</span>
                                    {suggestion}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Extracted Data */}
                          {cert.extractedData && (
                            <div className="mt-4">
                              <h4 className="text-sm font-medium text-gray-900 mb-2">Extracted Information:</h4>
                              {renderCertificateDetails(cert)}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="ml-4 flex-shrink-0 flex space-x-2">
                    {cert.status === 'pending' && (
                      <button
                        onClick={() => handleVerifyCertificate(cert.id)}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        Verify
                      </button>
                    )}
                    <button
                      onClick={() => removeCertificate(cert.id)}
                      className="inline-flex items-center p-1.5 border border-gray-300 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Empty State */}
          {certificates.length === 0 && (
            <div className="text-center py-12">
              <ShieldCheckIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No certificates uploaded</h3>
              <p className="mt-1 text-sm text-gray-500">
                Upload your first certificate to get started with AI verification
              </p>
            </div>
          )}

          {/* Loading State */}
          {isUploading && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
                <div className="flex items-center space-x-3">
                  <div className="h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm font-medium text-gray-900">Uploading certificates...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
