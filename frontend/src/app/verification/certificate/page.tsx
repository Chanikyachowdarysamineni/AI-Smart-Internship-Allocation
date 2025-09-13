'use client'

import { motion } from 'framer-motion'
import { AcademicCapIcon } from '@heroicons/react/24/outline'
import CertificateVerification from '@/components/verification/certificate-verification'

export default function CertificateVerificationPage() {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center space-x-4"
      >
        <div className="p-2 bg-green-100 rounded-lg">
          <AcademicCapIcon className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Certificate Verification</h1>
          <p className="text-sm text-gray-500">
            Verify your educational and professional certificates for authenticity
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mt-8"
      >
        <CertificateVerification />
      </motion.div>
    </div>
  )
}
