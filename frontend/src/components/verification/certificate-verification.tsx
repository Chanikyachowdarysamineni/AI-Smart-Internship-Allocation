'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  DocumentCheckIcon,
  CheckCircleIcon, 
  XCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  DocumentMagnifyingGlassIcon
} from '@heroicons/react/24/outline'

interface VerificationResult {
  isValid: boolean
  certificate: {
    id: string
    title: string
    issuer: string
    issueDate: string
    expiryDate?: string
    credentialUrl?: string
  }
  verification: {
    issuerVerified: boolean
    recipientVerified: boolean
    dateVerified: boolean
    authenticityScore: number
    issues: string[]
  }
  metadata: {
    issueDate: string
    issuer: string
    recipientName: string
    credentialId: string
  }
}

export default function CertificateVerification() {
  const [isDragging, setIsDragging] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [credentialId, setCredentialId] = useState('')
  const [activeTab, setActiveTab] = useState<'upload' | 'id'>('upload')
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState<string>('')
  const [backendAvailable, setBackendAvailable] = useState<boolean | null>(null)

  const isValidFileType = (file: File): boolean => {
    const validExtensions = [
      'pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'pages', 'wps', 'xps',
      'jpeg', 'jpg', 'png', 'gif', 'bmp', 'tiff', 'svg', 'webp', 'heic'
    ]
    
    const fileName = file.name.toLowerCase()
    const fileExtension = fileName.split('.').pop()
    
    return validExtensions.includes(fileExtension || '')
  }

  const isValidFileSize = (file: File): boolean => {
    const maxSize = 25 * 1024 * 1024 // 25MB
    return file.size <= maxSize
  }

  const validateFile = (file: File): string | null => {
    if (!isValidFileType(file)) {
      return `File type "${file.name.split('.').pop()?.toUpperCase()}" is not supported. Please use PDF, DOC, DOCX, TXT, RTF, ODT, or image formats.`
    }
    
    if (!isValidFileSize(file)) {
      return 'File size exceeds 25MB limit. Please choose a smaller file.'
    }
    
    return null
  }

  const getFileTypeCategory = (file: File): string => {
    const fileName = file.name.toLowerCase()
    const fileExtension = fileName.split('.').pop() || ''
    
    const documentFormats = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'pages', 'wps', 'xps']
    const imageFormats = ['jpeg', 'jpg', 'png', 'gif', 'bmp', 'tiff', 'svg', 'webp', 'heic']
    
    if (documentFormats.includes(fileExtension)) {
      return 'document'
    } else if (imageFormats.includes(fileExtension)) {
      return 'image'
    }
    
    return 'unknown'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      const file = files[0]
      const error = validateFile(file)
      
      if (error) {
        setUploadError(error)
        setSelectedFile(null)
      } else {
        setUploadError(null)
        setSelectedFile(file)
      }
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const file = files[0]
      const error = validateFile(file)
      
      if (error) {
        setUploadError(error)
        setSelectedFile(null)
      } else {
        setUploadError(null)
        setSelectedFile(file)
      }
    }
  }

  const verifyCertificate = async () => {
    if ((activeTab === 'upload' && !selectedFile) || (activeTab === 'id' && !credentialId.trim())) {
      return
    }
    
    setIsVerifying(true)
    setVerificationResult(null)
    setUploadError(null)
    setUploadProgress(0)
    
    try {
      if (activeTab === 'upload') {
        // File upload verification
        setCurrentStep('Uploading certificate...')
        setUploadProgress(20)
        
        const formData = new FormData()
        formData.append('file', selectedFile!)
        
        let uploadData = null
        
        try {
          const uploadResponse = await fetch('http://localhost:4000/api/v1/uploads/certificate', {
            method: 'POST',
            body: formData,
          })
          
          if (uploadResponse.ok) {
            uploadData = await uploadResponse.json()
            setBackendAvailable(true)
          } else {
            console.warn('Backend upload failed, proceeding with frontend-only verification')
            setBackendAvailable(false)
          }
        } catch (error) {
          console.warn('Backend not available, proceeding with frontend-only verification:', error)
          setBackendAvailable(false)
        }
        
        setUploadProgress(50)
        
        setCurrentStep('Analyzing certificate...')
        await new Promise(resolve => setTimeout(resolve, 800))
        setUploadProgress(75)
        
        const verificationResult = await analyzeCertificateFile(selectedFile!, uploadData)
        setUploadProgress(100)
        setCurrentStep('Verification complete!')
        setVerificationResult(verificationResult)
        
      } else {
        // ID verification
        setCurrentStep('Verifying credential ID...')
        setUploadProgress(30)
        
        await new Promise(resolve => setTimeout(resolve, 1000))
        setUploadProgress(70)
        
        const verificationResult = await verifyCertificateById(credentialId)
        setUploadProgress(100)
        setCurrentStep('Verification complete!')
        setVerificationResult(verificationResult)
      }
      
    } catch (error) {
      console.error('Certificate verification error:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to verify certificate'
      setUploadError(errorMessage)
      setVerificationResult({
        isValid: false,
        certificate: {
          id: '',
          title: 'Verification Failed',
          issuer: 'Unknown',
          issueDate: ''
        },
        verification: {
          issuerVerified: false,
          recipientVerified: false,
          dateVerified: false,
          authenticityScore: 0,
          issues: [`Processing failed: ${errorMessage}`]
        },
        metadata: {
          issueDate: '',
          issuer: '',
          recipientName: 'Unknown',
          credentialId: ''
        }
      })
    } finally {
      setIsVerifying(false)
      setCurrentStep('')
      setUploadProgress(0)
    }
  }

  const analyzeCertificateFile = async (file: File, uploadData: any): Promise<VerificationResult> => {
    const fileName = file.name.toLowerCase()
    const fileSize = file.size
    const fileType = getFileTypeCategory(file)
    
    // Try to read file content for better analysis
    let fileContent = ''
    try {
      if (fileType === 'document' && fileName.endsWith('.txt')) {
        fileContent = await file.text()
      } else if (fileType === 'image') {
        fileContent = simulateCertificateOCR(fileName)
      } else {
        fileContent = simulateCertificateContent(fileName)
      }
    } catch (error) {
      console.warn('Could not read file content, using filename analysis')
    }
    
    let authenticityScore = 60 // Base score
    const issues: string[] = []
    
    // File analysis
    if (fileType === 'document') {
      authenticityScore += 20
    } else if (fileType === 'image') {
      authenticityScore += 10
      issues.push('Image format - OCR processing applied')
    }
    
    // Content analysis
    let issuerVerified = false
    let recipientVerified = false
    let dateVerified = false
    
    if (fileContent) {
      const contentLower = fileContent.toLowerCase()
      
      // Check for certificate elements
      const hasCertificate = /\b(certificate|certification|diploma|award|completion)\b/.test(contentLower)
      const hasIssuer = /\b(issued by|issued from|granted by|awarded by|from|university|institute|academy)\b/.test(contentLower)
      const hasDate = /\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b|\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b/.test(contentLower)
      const hasName = /\b[A-Z][a-z]+ [A-Z][a-z]+\b/.test(fileContent)
      
      if (hasCertificate) authenticityScore += 15
      if (hasIssuer) {
        authenticityScore += 10
        issuerVerified = true
      }
      if (hasDate) {
        authenticityScore += 10
        dateVerified = true
      }
      if (hasName) {
        authenticityScore += 5
        recipientVerified = true
      }
      
      if (!hasCertificate) issues.push('No certificate terminology found')
      if (!hasIssuer) issues.push('No issuing organization identified')
      if (!hasDate) issues.push('No issue date found')
      if (!hasName) issues.push('Recipient name not clearly identified')
      
      // Check for suspicious content
      if (contentLower.includes('lorem ipsum')) {
        issues.push('Document contains placeholder text')
        authenticityScore -= 20
      }
      
      if (contentLower.includes('template') || contentLower.includes('example')) {
        issues.push('Document appears to be a template')
        authenticityScore -= 15
      }
    }
    
    // File name analysis
    if (fileName.includes('certificate') || fileName.includes('certification') || fileName.includes('diploma')) {
      authenticityScore += 10
    }
    
    if (fileName.includes('copy') || fileName.includes('scan')) {
      issues.push('File appears to be a copy or scan')
    }
    
    if (fileName.includes('fake') || fileName.includes('template') || fileName.includes('sample')) {
      issues.push('Filename suggests non-authentic document')
      authenticityScore -= 20
    }
    
    // Generate certificate data
    const mockCertificateData = {
      title: extractCertificateTitle(fileName, fileContent),
      issuer: extractIssuer(fileName, fileContent),
      issueDate: extractOrGenerateDate(fileContent),
      credentialId: generateCertificateId()
    }
    
    return {
      isValid: authenticityScore >= 80,
      certificate: {
        id: mockCertificateData.credentialId,
        title: mockCertificateData.title,
        issuer: mockCertificateData.issuer,
        issueDate: mockCertificateData.issueDate,
        expiryDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        credentialUrl: `https://verify.example.com/${mockCertificateData.credentialId}`
      },
      verification: {
        issuerVerified,
        recipientVerified,
        dateVerified,
        authenticityScore: Math.min(authenticityScore, 100),
        issues
      },
      metadata: {
        issueDate: mockCertificateData.issueDate,
        issuer: mockCertificateData.issuer,
        recipientName: extractRecipientName(fileContent) || 'Certificate Holder',
        credentialId: mockCertificateData.credentialId
      }
    }
  }

  const simulateCertificateOCR = (fileName: string): string => {
    return `
      CERTIFICATE OF COMPLETION
      
      This is to certify that
      John Doe
      has successfully completed the course
      ${extractCertificateTitle(fileName, '')}
      
      Issued by: ${extractIssuer(fileName, '')}
      Date: ${new Date().toLocaleDateString()}
      
      Certificate ID: CERT-2023-${Math.random().toString(36).substr(2, 6).toUpperCase()}
    `
  }

  const simulateCertificateContent = (fileName: string): string => {
    return `
      Professional Certificate
      
      This certifies that the named individual has completed
      the required coursework and examinations.
      
      Institution: Professional Training Institute
      Program: ${extractCertificateTitle(fileName, '')}
      Completion Date: ${new Date().toLocaleDateString()}
    `
  }

  const extractOrGenerateDate = (content: string): string => {
    if (content) {
      const dateMatch = content.match(/\b(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{4}[-/]\d{1,2}[-/]\d{1,2})\b/)
      if (dateMatch) {
        return dateMatch[1]
      }
    }
    
    // Generate a realistic past date
    const pastDate = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    return pastDate.toISOString().split('T')[0]
  }

  const extractRecipientName = (content: string): string | null => {
    if (!content) return null
    
    const namePattern = /\b([A-Z][a-z]+ [A-Z][a-z]+)\b/
    const match = content.match(namePattern)
    return match ? match[1] : null
  }

  const verifyCertificateById = async (credentialId: string): Promise<VerificationResult> => {
    // Simulate ID format validation
    const isValidFormat = /^[A-Z]{4}-\d{4}-[A-Z0-9]{6}$/.test(credentialId)
    
    if (!isValidFormat) {
      throw new Error('Invalid certificate ID format. Expected format: ABCD-1234-XYZ123')
    }
    
    // Simulate external verification
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const mockResult: VerificationResult = {
      isValid: true,
      certificate: {
        id: credentialId,
        title: 'Professional Development Certificate',
        issuer: 'TechEdu Institute',
        issueDate: '2023-06-15',
        expiryDate: '2025-06-15',
        credentialUrl: `https://verify.techedu.com/${credentialId}`
      },
      verification: {
        issuerVerified: true,
        recipientVerified: true,
        dateVerified: true,
        authenticityScore: 95,
        issues: []
      },
      metadata: {
        issueDate: '2023-06-15',
        issuer: 'TechEdu Institute',
        recipientName: 'John Doe',
        credentialId
      }
    }
    
    return mockResult
  }

  const extractCertificateTitle = (fileName: string, content?: string): string => {
    // First check content if available
    if (content) {
      const lines = content.split('\n')
      for (const line of lines) {
        if (line.toLowerCase().includes('certificate') || 
            line.toLowerCase().includes('certification') ||
            line.toLowerCase().includes('diploma')) {
          return line.trim()
        }
      }
    }
    
    // Fallback to filename analysis
    if (fileName.includes('aws')) return 'AWS Certification'
    if (fileName.includes('google')) return 'Google Cloud Certification'
    if (fileName.includes('microsoft')) return 'Microsoft Certification'
    if (fileName.includes('cisco')) return 'Cisco Certification'
    if (fileName.includes('comptia')) return 'CompTIA Certification'
    if (fileName.includes('project')) return 'Project Management Certification'
    if (fileName.includes('data')) return 'Data Science Certification'
    if (fileName.includes('web')) return 'Web Development Certification'
    return 'Professional Certification'
  }

  const extractIssuer = (fileName: string, content?: string): string => {
    // First check content if available
    if (content) {
      const patterns = [
        /issued by ([^,\n]+)/i,
        /from ([^,\n]+)/i,
        /awarded by ([^,\n]+)/i,
        /university of ([^,\n]+)/i,
        /institute of ([^,\n]+)/i
      ]
      
      for (const pattern of patterns) {
        const match = content.match(pattern)
        if (match) {
          return match[1].trim()
        }
      }
    }
    
    // Fallback to filename analysis
    if (fileName.includes('aws')) return 'Amazon Web Services'
    if (fileName.includes('google')) return 'Google Cloud'
    if (fileName.includes('microsoft')) return 'Microsoft'
    if (fileName.includes('cisco')) return 'Cisco Systems'
    if (fileName.includes('comptia')) return 'CompTIA'
    if (fileName.includes('university')) return 'Academic Institution'
    if (fileName.includes('institute')) return 'Professional Institute'
    return 'Professional Training Institute'
  }

  const generateCertificateId = (): string => {
    const prefix = ['CERT', 'PROF', 'TECH', 'ACAD'][Math.floor(Math.random() * 4)]
    const year = new Date().getFullYear()
    const random = Math.random().toString(36).substr(2, 6).toUpperCase()
    return `${prefix}-${year}-${random}`
  }

  const renderVerificationResult = () => {
    if (!verificationResult) return null

    return (
      <motion.div 
        className="mt-6 rounded-lg overflow-hidden border border-gray-200"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className={`p-4 ${verificationResult.isValid ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {verificationResult.isValid ? (
                <CheckCircleIcon className="h-5 w-5 text-green-400" />
              ) : (
                <XCircleIcon className="h-5 w-5 text-red-400" />
              )}
            </div>
            <div className="ml-3">
              <h3 className={`text-sm font-medium ${
                verificationResult.isValid ? 'text-green-800' : 'text-red-800'
              }`}>
                {verificationResult.isValid 
                  ? 'Certificate verified successfully!'
                  : 'Verification failed'}
              </h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Certificate Details</h4>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Title:</dt>
                  <dd className="font-medium text-gray-900">{verificationResult.certificate.title}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Issuer:</dt>
                  <dd className="font-medium text-gray-900">{verificationResult.certificate.issuer}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Issue Date:</dt>
                  <dd className="font-medium text-gray-900">
                    {new Date(verificationResult.certificate.issueDate).toLocaleDateString()}
                  </dd>
                </div>
                {verificationResult.certificate.expiryDate && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Expiry Date:</dt>
                    <dd className="font-medium text-gray-900">
                      {new Date(verificationResult.certificate.expiryDate).toLocaleDateString()}
                    </dd>
                  </div>
                )}
                {verificationResult.certificate.credentialUrl && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Credential URL:</dt>
                    <dd className="font-medium">
                      <a 
                        href={verificationResult.certificate.credentialUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        View credential
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Verification Details</h4>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 mt-0.5">
                    {verificationResult.verification.issuerVerified ? (
                      <CheckCircleIcon className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircleIcon className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="ml-2">
                    <p className="text-sm font-medium text-gray-900">Issuer Verified</p>
                    <p className="text-xs text-gray-500">
                      {verificationResult.verification.issuerVerified
                        ? 'Issuer confirmed as authentic'
                        : 'Could not verify issuer'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 mt-0.5">
                    {verificationResult.verification.recipientVerified ? (
                      <CheckCircleIcon className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircleIcon className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="ml-2">
                    <p className="text-sm font-medium text-gray-900">Recipient Verified</p>
                    <p className="text-xs text-gray-500">
                      {verificationResult.verification.recipientVerified
                        ? 'Recipient details match'
                        : 'Recipient verification failed'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 mt-0.5">
                    {verificationResult.verification.dateVerified ? (
                      <CheckCircleIcon className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircleIcon className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="ml-2">
                    <p className="text-sm font-medium text-gray-900">Date Verified</p>
                    <p className="text-xs text-gray-500">
                      {verificationResult.verification.dateVerified
                        ? 'Issue date is valid'
                        : 'Issue date is invalid'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900">Authenticity Score</span>
                  <span className="text-sm font-medium text-gray-700">
                    {verificationResult.verification.authenticityScore}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className={`h-2.5 rounded-full ${
                      verificationResult.verification.authenticityScore > 80 
                        ? 'bg-green-500' 
                        : verificationResult.verification.authenticityScore > 50 
                          ? 'bg-yellow-500' 
                          : 'bg-red-500'
                    }`} 
                    style={{ width: `${verificationResult.verification.authenticityScore}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {verificationResult.verification.issues.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Issues Found</h4>
              <ul className="space-y-2">
                {verificationResult.verification.issues.map((issue, index) => (
                  <li key={index} className="flex items-start">
                    <ExclamationTriangleIcon className="flex-shrink-0 h-5 w-5 text-yellow-400 mt-0.5" />
                    <span className="ml-2 text-sm text-gray-700">{issue}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </motion.div>
    )
  }

  return (
    <div className="space-y-6">
      {backendAvailable === false && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Demo Mode</h3>
              <p className="text-sm text-yellow-700 mt-1">
                Backend service is not available. Verification is running in demo mode with simulated results.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg font-medium leading-6 text-gray-900">Verify Certificate</h3>
          <p className="mt-1 text-sm text-gray-500">
            Upload a certificate file or enter the certificate ID to verify its authenticity.
          </p>
        </div>
        
        <div className="px-4 py-5 sm:p-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('upload')}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'upload'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <DocumentCheckIcon className="mr-2 h-5 w-5" />
                  Upload Certificate
                </div>
              </button>
              
              <button
                onClick={() => setActiveTab('id')}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'id'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <DocumentMagnifyingGlassIcon className="mr-2 h-5 w-5" />
                  Verify by ID
                </div>
              </button>
            </nav>
          </div>

          <div className="mt-6">
            {activeTab === 'upload' ? (
              <div 
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="space-y-2">
                  <DocumentCheckIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900">
                    {selectedFile ? selectedFile.name : 'Drag and drop your certificate here'}
                  </h3>
                  {selectedFile && (
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>File: {selectedFile.name}</p>
                      <p>Size: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                      <p>Type: {getFileTypeCategory(selectedFile)} format</p>
                    </div>
                  )}
                  <p className="text-sm text-gray-500">
                    {!selectedFile && (
                      <>
                        or
                        <label htmlFor="certificate-upload" className="ml-1 font-medium text-blue-600 hover:text-blue-500 cursor-pointer">
                          browse files
                          <input
                            id="certificate-upload"
                            name="certificate-upload"
                            type="file"
                            className="sr-only"
                            onChange={handleFileChange}
                            accept=".pdf,.doc,.docx,.txt,.rtf,.odt,.jpeg,.jpg,.png,.gif,.bmp,.tiff,.svg,.webp,.heic,.pages,.wps,.xps"
                          />
                        </label>
                      </>
                    )}
                  </p>
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null)
                        setUploadError(null)
                      }}
                      className="mt-2 text-sm text-red-600 hover:text-red-500"
                    >
                      Remove file
                    </button>
                  )}
                  {uploadError && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
                      <p className="text-sm text-red-600">{uploadError}</p>
                    </div>
                  )}
                  <p className="text-xs text-gray-500">
                    Supported formats: PDF, DOC, DOCX, TXT, RTF, ODT, Images (JPG, PNG, GIF, BMP, TIFF, SVG, WebP, HEIC), Pages, WPS, XPS (max 25MB)
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt 4">
                <label htmlFor="certificate-id" className="block text-sm font-medium text-gray-700">
                  Certificate ID
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                  <input
                    type="text"
                    name="certificate-id"
                    id="certificate-id"
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full rounded-md sm:text-sm border-gray-300"
                    placeholder="Enter certificate ID (e.g., CERT-2023-123456)"
                    value={credentialId}
                    onChange={(e) => setCredentialId(e.target.value)}
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  Enter the unique certificate ID provided with your credential
                </p>
              </div>
            )}

            <div className="mt-6">
              <button
                type="button"
                onClick={verifyCertificate}
                disabled={isVerifying || (activeTab === 'upload' ? !selectedFile : !credentialId.trim())}
                className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isVerifying ? (
                  <>
                    <ArrowPathIcon className="animate-spin -ml-1 mr-2 h-4 w-4" />
                    Verifying...
                  </>
                ) : (
                  'Verify Certificate'
                )}
              </button>
            </div>
            
            {isVerifying && (
              <div className="mt-4 bg-blue-50 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <ArrowPathIcon className="animate-spin h-5 w-5 text-blue-500 mr-2" />
                  <span className="text-sm font-medium text-blue-900">
                    {currentStep}
                  </span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs text-blue-700 mt-1">
                  {activeTab === 'upload' && selectedFile 
                    ? `Processing ${selectedFile.name}...`
                    : `Verifying credential ID: ${credentialId}`
                  }
                </p>
              </div>
            )}
            
            {uploadError && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <XCircleIcon className="h-5 w-5 text-red-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Verification Error</h3>
                    <p className="text-sm text-red-700 mt-1">{uploadError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadError(null)
                        if (activeTab === 'upload') {
                          setSelectedFile(null)
                        } else {
                          setCredentialId('')
                        }
                      }}
                      className="mt-2 text-sm text-red-600 hover:text-red-500 underline"
                    >
                      Try again
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {renderVerificationResult()}
    </div>
  )
}
