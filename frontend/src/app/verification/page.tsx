'use client'

import { useState } from 'react'
import { Tab } from '@headlessui/react'
import { DocumentTextIcon, AcademicCapIcon } from '@heroicons/react/24/outline'
import ResumeVerification from '@/components/verification/resume-verification'
import CertificateVerification from '@/components/verification/certificate-verification'

export default function VerificationPage() {
  const [selectedIndex, setSelectedIndex] = useState(0)

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Document Verification</h1>
          <p className="mt-2 text-lg text-gray-600">
            Upload your documents for AI-powered verification
          </p>
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Supported formats:</strong> PDF, DOC, DOCX, TXT, RTF, ODT, Images (JPG, PNG, GIF, BMP, TIFF, SVG, WebP, HEIC), Pages, WPS, XPS
            </p>
            <p className="text-sm text-blue-700 mt-1">
              Maximum file size: 25MB • Files are processed securely and not stored permanently
            </p>
            <details className="mt-3 text-left">
              <summary className="text-sm font-medium text-blue-800 cursor-pointer hover:text-blue-900">
                📋 Test Files Available
              </summary>
              <div className="mt-2 text-sm text-blue-700 space-y-1">
                <p>• <strong>Resume Test:</strong> <code>/test-files/sample-resume.txt</code></p>
                <p>• <strong>Certificate Test:</strong> <code>/test-files/sample-certificate.txt</code></p>
                <p>• <strong>Certificate ID Test:</strong> <code>TECH-2023-WD4567</code></p>
                <p className="text-xs text-blue-600 mt-2">
                  💡 Try uploading any file format to see the verification in action!
                </p>
              </div>
            </details>
          </div>
        </div>

        <Tab.Group selectedIndex={selectedIndex} onChange={setSelectedIndex}>
          <Tab.List className="flex space-x-1 rounded-xl bg-blue-900/20 p-1 max-w-md mx-auto">
            <Tab
              className={({ selected }) =>
                `w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700
                 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2
                 ${selected
                    ? 'bg-white shadow'
                    : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
                }`
              }
            >
              <div className="flex items-center justify-center space-x-2">
                <DocumentTextIcon className="w-5 h-5" />
                <span>Resume Verification</span>
              </div>
            </Tab>
            <Tab
              className={({ selected }) =>
                `w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700
                 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2
                 ${selected
                    ? 'bg-white shadow'
                    : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
                }`
              }
            >
              <div className="flex items-center justify-center space-x-2">
                <AcademicCapIcon className="w-5 h-5" />
                <span>Certificate Verification</span>
              </div>
            </Tab>
          </Tab.List>
          <Tab.Panels className="mt-6">
            <Tab.Panel className="rounded-xl bg-white p-6 shadow">
              <ResumeVerification />
            </Tab.Panel>
            <Tab.Panel className="rounded-xl bg-white p-6 shadow">
              <CertificateVerification />
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  )
}
