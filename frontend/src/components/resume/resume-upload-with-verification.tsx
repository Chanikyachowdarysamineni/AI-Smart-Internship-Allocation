'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { 
  CloudArrowUpIcon, 
  DocumentTextIcon, 
  CheckCircleIcon, 
  XMarkIcon, 
  ExclamationTriangleIcon, 
  ArrowPathIcon 
} from '@heroicons/react/24/outline'
import { useResumeStore, ParsedResume } from '@/lib/resume-store'
import { useAuthStore } from '@/lib/store'
import { verifyResume } from '@/lib/verification'

interface ResumeUploadWithVerificationProps {
  onResumeUploaded?: (parsedData: ParsedResume) => void
  onResumeAnalysis?: (parsedData: ParsedResume) => void
  onVerificationComplete?: (result: any) => void
}

export default function ResumeUploadWithVerification({ 
  onResumeUploaded, 
  onResumeAnalysis,
  onVerificationComplete 
}: ResumeUploadWithVerificationProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [verificationResult, setVerificationResult] = useState<any>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  
  const { addResume, updateResume, saveFileData, setLoading } = useResumeStore()
  const { user } = useAuthStore()

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      await handleFile(files[0])
    }
  }, [])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    
    await handleFile(files[0])
  }

  const handleFile = async (file: File) => {
    setSelectedFile(file)
    setVerificationResult(null)
    
    // Here you would typically parse the resume and then verify it
    // For now, we'll just verify the file directly
    await verifyResumeFile(file)
  }

  const verifyResumeFile = async (file: File) => {
    if (!file) return
    
    setIsVerifying(true)
    
    try {
      // Simulate verification (replace with actual verification)
      const result = await verifyResume(file)
      setVerificationResult(result)
      
      if (onVerificationComplete) {
        onVerificationComplete(result)
      }
    } catch (error) {
      console.error('Error verifying resume:', error)
      setVerificationResult({
        isValid: false,
        error: 'Failed to verify resume. Please try again.'
      })
    } finally {
      setIsVerifying(false)
    }
  }

  const renderUploadArea = () => (
    <div 
      className={`mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg ${
        isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="space-y-1 text-center">
        <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
        <div className="flex text-sm text-gray-600">
          <label
            htmlFor="file-upload"
            className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none"
          >
            <span>Upload a file</span>
            <input
              id="file-upload"
              name="file-upload"
              type="file"
              className="sr-only"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.txt"
            />
          </label>
          <p className="pl-1">or drag and drop</p>
        </div>
        <p className="text-xs text-gray-500">
          PDF, DOC, DOCX, or TXT (max. 10MB)
        </p>
      </div>
    </div>
  )

  const renderVerificationResult = () => {
    if (!verificationResult) return null

    if (verificationResult.error) {
      return (
        <div className="mt-4 p-4 bg-red-50 rounded-md">
          <div className="flex">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Verification Failed</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{verificationResult.error}</p>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="mt-4 p-4 bg-green-50 rounded-md">
        <div className="flex">
          <CheckCircleIcon className="h-5 w-5 text-green-400" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">Resume Verified</h3>
            <div className="mt-2 text-sm text-green-700">
              <p>Your resume has been successfully verified and analyzed.</p>
              {verificationResult.plagiarismScore !== undefined && (
                <p className="mt-1">
                  Plagiarism score: {verificationResult.plagiarismScore}%
                </p>
              )}
              {verificationResult.skills && verificationResult.skills.length > 0 && (
                <div className="mt-2">
                  <p className="font-medium">Detected Skills:</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {verificationResult.skills.map((skill: string, index: number) => (
                      <span 
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {!selectedFile ? (
        renderUploadArea()
      ) : (
        <div className="border rounded-lg p-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <DocumentTextIcon className="h-8 w-8 text-gray-400" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-gray-500">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null)
                setVerificationResult(null)
              }}
              className="text-gray-400 hover:text-gray-500"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          
          {isVerifying ? (
            <div className="mt-4 flex items-center justify-center py-4">
              <ArrowPathIcon className="h-5 w-5 animate-spin text-blue-500" />
              <span className="ml-2 text-sm text-gray-500">Verifying resume...</span>
            </div>
          ) : (
            renderVerificationResult()
          )}
        </div>
      )}
    </div>
  )
}
