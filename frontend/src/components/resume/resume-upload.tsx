'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { 
  CloudArrowUpIcon, 
  CheckCircleIcon, 
  XCircleIcon
} from '@heroicons/react/24/outline'

interface Experience {
  title: string
  company: string
  startDate: string
  endDate: string
  description: string
}

interface Education {
  degree: string
  institution: string
  year: string
}

interface PersonalInfo {
  name: string
  email: string
  phone: string
  location?: string
}

export interface ParsedResume {
  personalInfo: PersonalInfo
  skills: string[]
  experience: Experience[]
  education: Education[]
}

interface ResumeUploadProps {
  onResumeUploaded?: (parsedData: ParsedResume) => void
  onResumeAnalysis?: (parsedData: ParsedResume) => void
  onFileSelected?: (file: File) => void
}

export default function ResumeUpload({ 
  onResumeUploaded, 
  onResumeAnalysis, 
  onFileSelected 
}: ResumeUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [parsedData, setParsedData] = useState<ParsedResume | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleFile = async (file: File) => {
    if (!file) return
    
    if (onFileSelected) {
      onFileSelected(file)
    }
    
    setIsUploading(true)
    setUploadStatus('idle')
    
    try {
      // Simulate file processing
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Create mock parsed data
      const mockParsedData: ParsedResume = {
        personalInfo: {
          name: 'John Doe',
          email: 'john.doe@example.com',
          phone: '(123) 456-7890',
          location: 'San Francisco, CA' // Adding location to match the recommendation engine's expectation
        },
        skills: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'HTML', 'CSS', 'Git'],
        experience: [
          {
            title: 'Senior Software Engineer',
            company: 'Tech Corp',
            startDate: '2020-01',
            endDate: 'Present',
            description: 'Developed and maintained web applications using React and Node.js'
          },
          {
            title: 'Frontend Developer',
            company: 'Web Solutions Inc',
            startDate: '2018-01',
            endDate: '2019-12',
            description: 'Built responsive user interfaces and collaborated with design team'
          }
        ],
        education: [
          {
            degree: 'B.Sc. in Computer Science',
            institution: 'University of Technology',
            year: '2020'
          }
        ]
      }
      
      setParsedData(mockParsedData)
      setUploadStatus('success')
      
      if (onResumeUploaded) {
        onResumeUploaded(mockParsedData)
      }
      
      if (onResumeAnalysis) {
        onResumeAnalysis(mockParsedData)
      }
    } catch (error) {
      console.error('Error processing resume:', error)
      setUploadStatus('error')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div 
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="space-y-2">
          <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="text-lg font-medium text-gray-900">Drag and drop your resume here</h3>
          <p className="text-sm text-gray-500">
            or
            <label htmlFor="file-upload" className="ml-1 font-medium text-blue-600 hover:text-blue-500 cursor-pointer">
              browse files
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                className="sr-only"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.txt"
              />
            </label>
          </p>
          <p className="text-xs text-gray-500">
            Supported formats: PDF, DOC, DOCX, TXT (max 10MB)
          </p>
        </div>
      </div>

      {isUploading && (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2 text-sm text-gray-600">Processing your resume...</span>
        </div>
      )}

      {uploadStatus === 'success' && parsedData && (
        <motion.div 
          className="rounded-md bg-green-50 p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-5 w-5 text-green-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">Resume uploaded successfully!</h3>
              <div className="mt-2 text-sm text-green-700">
                <p>We've extracted your information and updated your profile.</p>
                <div className="mt-3 space-y-2">
                  <div>
                    <p className="font-medium">Name:</p>
                    <p className="text-gray-900">{parsedData.personalInfo.name}</p>
                  </div>
                  <div>
                    <p className="font-medium">Email:</p>
                    <p className="text-gray-900">{parsedData.personalInfo.email}</p>
                  </div>
                  <div>
                    <p className="font-medium">Phone:</p>
                    <p className="text-gray-900">{parsedData.personalInfo.phone}</p>
                  </div>
                  {parsedData.personalInfo.location && (
                    <div>
                      <p className="font-medium">Location:</p>
                      <p className="text-gray-900">{parsedData.personalInfo.location}</p>
                    </div>
                  )}
                  <div>
                    <p className="font-medium">Skills:</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {parsedData.skills.map((skill, index) => (
                        <span 
                          key={index} 
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {uploadStatus === 'error' && (
        <motion.div 
          className="rounded-md bg-red-50 p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex">
            <div className="flex-shrink-0">
              <XCircleIcon className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error processing resume</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>There was a problem processing your resume. Please try again or upload a different file.</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
