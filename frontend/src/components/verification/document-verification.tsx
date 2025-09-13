'use client'

import { useState, useRef } from 'react'
import { Upload, FileCheck, AlertTriangle, CheckCircle, XCircle, Eye, Download, RefreshCw } from 'lucide-react'
import { DocumentVerificationEngine, DocumentAnalysis, AUTHENTIC_PATTERNS } from '@/lib/document-verification'
import { useCategoryStore } from '@/lib/category-store'

interface DocumentVerificationProps {
  userId: string
  onVerificationComplete?: (result: DocumentAnalysis) => void
}

export default function DocumentVerification({ userId, onVerificationComplete }: DocumentVerificationProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [documentType, setDocumentType] = useState<keyof typeof AUTHENTIC_PATTERNS>('caste_certificate')
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<DocumentAnalysis | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const { uploadCertificate, verifyCertificate } = useCategoryStore()

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (file: File) => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload only JPEG, PNG, or PDF files')
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB')
      return
    }

    setSelectedFile(file)
    
    // Create preview for images
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    } else {
      setPreviewUrl(null)
    }

    // Reset previous results
    setVerificationResult(null)
  }

  const performVerification = async () => {
    if (!selectedFile) return

    setIsVerifying(true)
    
    try {
      // Get verification engine
      const verificationEngine = DocumentVerificationEngine.getInstance()
      
      // Perform comprehensive verification
      const analysis = await verificationEngine.verifyDocument(selectedFile, documentType, 'General')
      
      setVerificationResult(analysis)
      
      // Upload certificate to store
      if (analysis.isAuthentic) {
        await uploadCertificate(userId, selectedFile)
      }
      
      // Notify parent component
      onVerificationComplete?.(analysis)
      
    } catch (error) {
      console.error('Verification failed:', error)
      alert('Verification failed. Please try again.')
    } finally {
      setIsVerifying(false)
    }
  }

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'critical': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-600'
    if (confidence >= 70) return 'text-yellow-600'
    if (confidence >= 50) return 'text-orange-600'
    return 'text-red-600'
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-lg">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Advanced Document Verification</h2>
        <p className="text-gray-600">
          Upload your document for comprehensive authenticity verification using AI-powered analysis
        </p>
      </div>

      {/* Document Type Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Document Type
        </label>
        <select
          value={documentType}
          onChange={(e) => setDocumentType(e.target.value as keyof typeof AUTHENTIC_PATTERNS)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="caste_certificate">Caste Certificate</option>
          <option value="10th_cbse">10th CBSE Certificate</option>
          <option value="12th_cbse">12th CBSE Certificate</option>
          <option value="degree">Degree Certificate</option>
        </select>
      </div>

      {/* File Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          accept="image/*,.pdf"
          className="hidden"
        />

        {selectedFile ? (
          <div className="flex items-center justify-center space-x-4">
            <FileCheck className="w-8 h-8 text-green-600" />
            <div className="text-left">
              <p className="font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-sm text-gray-500">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Change File
            </button>
          </div>
        ) : (
          <div>
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              Drop your document here or click to browse
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Supports JPEG, PNG, and PDF files up to 10MB
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Select File
            </button>
          </div>
        )}
      </div>

      {/* File Preview */}
      {previewUrl && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Document Preview</h3>
          <div className="border rounded-lg p-4 bg-gray-50">
            <img
              src={previewUrl}
              alt="Document preview"
              className="max-w-full h-auto max-h-96 mx-auto rounded-lg shadow-md"
            />
          </div>
        </div>
      )}

      {/* Verification Button */}
      {selectedFile && (
        <div className="mt-6 text-center">
          <button
            onClick={performVerification}
            disabled={isVerifying}
            className={`px-8 py-3 rounded-lg font-medium transition-colors ${
              isVerifying
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isVerifying ? (
              <div className="flex items-center space-x-2">
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Verifying Document...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5" />
                <span>Start Verification</span>
              </div>
            )}
          </button>
        </div>
      )}

      {/* Verification Results */}
      {verificationResult && (
        <div className="mt-8 border-t pt-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Verification Results</h3>
          
          {/* Overall Result */}
          <div className={`p-6 rounded-xl mb-6 ${
            verificationResult.isAuthentic ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center space-x-3 mb-4">
              {verificationResult.isAuthentic ? (
                <CheckCircle className="w-8 h-8 text-green-600" />
              ) : (
                <XCircle className="w-8 h-8 text-red-600" />
              )}
              <div>
                <h4 className={`text-lg font-bold ${
                  verificationResult.isAuthentic ? 'text-green-900' : 'text-red-900'
                }`}>
                  {verificationResult.isAuthentic ? 'Document Verified' : 'Document Not Verified'}
                </h4>
                <p className={`text-sm ${
                  verificationResult.isAuthentic ? 'text-green-700' : 'text-red-700'
                }`}>
                  Confidence Score: <span className={`font-bold ${getConfidenceColor(verificationResult.confidence)}`}>
                    {verificationResult.confidence}%
                  </span>
                </p>
              </div>
            </div>
            
            {/* Risk Level */}
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-sm font-medium text-gray-700">Risk Level:</span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase ${getRiskColor(verificationResult.riskLevel)}`}>
                {verificationResult.riskLevel}
              </span>
            </div>

            {/* Recommendations */}
            <div>
              <h5 className="font-medium text-gray-900 mb-2">Recommendations:</h5>
              <ul className="space-y-1">
                {verificationResult.recommendations.map((rec, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start space-x-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Detailed Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Metadata Analysis */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h5 className="font-bold text-gray-900 mb-3">Metadata Analysis</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">File Size:</span>
                  <span className="font-medium">{(verificationResult.analysisDetails.metadata.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Compression:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.metadata.compression}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Device Info:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.metadata.deviceInfo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Score:</span>
                  <span className={`font-bold ${getConfidenceColor(verificationResult.analysisDetails.metadata.score)}`}>
                    {verificationResult.analysisDetails.metadata.score}%
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Analysis */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h5 className="font-bold text-gray-900 mb-3">Visual Analysis</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Image Quality:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.visual.imageQuality.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Layout Match:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.visual.layoutAnalysis.templateMatch.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Font Consistency:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.visual.fontAnalysis.fontConsistency.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Score:</span>
                  <span className={`font-bold ${getConfidenceColor(verificationResult.analysisDetails.visual.score)}`}>
                    {verificationResult.analysisDetails.visual.score.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Content Analysis */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h5 className="font-bold text-gray-900 mb-3">Content Analysis</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Language Consistency:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.content.languageConsistency}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Grammar Check:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.content.grammarCheck}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Database Verification:</span>
                  <span className={`font-medium ${
                    verificationResult.analysisDetails.content.crossReference.governmentDatabase 
                      ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {verificationResult.analysisDetails.content.crossReference.governmentDatabase ? 'Passed' : 'Failed'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Score:</span>
                  <span className={`font-bold ${getConfidenceColor(verificationResult.analysisDetails.content.score)}`}>
                    {verificationResult.analysisDetails.content.score}%
                  </span>
                </div>
              </div>
            </div>

            {/* Forensic Analysis */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h5 className="font-bold text-gray-900 mb-3">Forensic Analysis</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Compression Artifacts:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.forensics.compressionArtifacts.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Color Consistency:</span>
                  <span className="font-medium">{verificationResult.analysisDetails.forensics.colorConsistency.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Manipulation Detection:</span>
                  <span className={`font-medium ${
                    verificationResult.analysisDetails.forensics.manipulationDetection.length === 0 
                      ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {verificationResult.analysisDetails.forensics.manipulationDetection.length === 0 ? 'None' : 'Detected'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Score:</span>
                  <span className={`font-bold ${getConfidenceColor(verificationResult.analysisDetails.forensics.score)}`}>
                    {verificationResult.analysisDetails.forensics.score.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex justify-center space-x-4">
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
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Report</span>
            </button>
            
            {!verificationResult.isAuthentic && (
              <button
                onClick={() => {
                  setSelectedFile(null)
                  setVerificationResult(null)
                  setPreviewUrl(null)
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}