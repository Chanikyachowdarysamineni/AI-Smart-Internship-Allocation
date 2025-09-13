'use client'

import { motion } from 'framer-motion'
import { DocumentCheckIcon } from '@heroicons/react/24/outline'
import ResumeVerification from '@/components/verification/resume-verification'

export default function ResumeVerificationPage() {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center space-x-4"
      >
        <div className="p-2 bg-blue-100 rounded-lg">
          <DocumentCheckIcon className="h-6 w-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resume Verification</h1>
          <p className="text-sm text-gray-500">
            Upload your resume to verify its authenticity and check for any potential issues
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mt-8"
      >
        <ResumeVerification />
      </motion.div>
    </div>
  )
}
