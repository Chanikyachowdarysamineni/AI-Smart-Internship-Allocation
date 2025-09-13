'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  UserIcon,
  EnvelopeIcon,
  DocumentTextIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  CalendarIcon
} from '@heroicons/react/24/outline'
import { useOpportunityStore } from '@/lib/opportunity-store'

interface ApplicationReviewSystemProps {
  opportunityId: string
  onClose: () => void
}

export default function ApplicationReviewSystem({ opportunityId, onClose }: ApplicationReviewSystemProps) {
  const { 
    getApplicationsForOpportunity, 
    updateApplicationStatus, 
    addApplicationNote,
    opportunities 
  } = useOpportunityStore()
  
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null)
  const [newNote, setNewNote] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const opportunity = opportunities.find(opp => opp.id === opportunityId)
  const applications = getApplicationsForOpportunity(opportunityId)
  
  const filteredApplications = statusFilter === 'all' 
    ? applications 
    : applications.filter(app => app.status === statusFilter)

  const statusConfig = {
    pending: { color: 'yellow', icon: ClockIcon, label: 'Pending Review' },
    reviewing: { color: 'blue', icon: EyeIcon, label: 'Under Review' },
    shortlisted: { color: 'purple', icon: StarIcon, label: 'Shortlisted' },
    interviewed: { color: 'indigo', icon: ChatBubbleLeftRightIcon, label: 'Interviewed' },
    accepted: { color: 'green', icon: CheckCircleIcon, label: 'Accepted' },
    rejected: { color: 'red', icon: XCircleIcon, label: 'Rejected' }
  }

  const handleStatusUpdate = (applicationId: string, newStatus: any) => {
    updateApplicationStatus(applicationId, newStatus)
  }

  const handleAddNote = (applicationId: string) => {
    if (newNote.trim()) {
      addApplicationNote(applicationId, newNote.trim())
      setNewNote('')
    }
  }

  const selectedApp = applications.find(app => app.id === selectedApplication)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden flex"
      >
        {/* Applications List */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Applications</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
            
            <div className="mb-4">
              <h3 className="font-medium text-gray-900 mb-2">{opportunity?.title}</h3>
              <p className="text-sm text-gray-600">{opportunity?.company}</p>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Applications ({applications.length})</option>
              <option value="pending">Pending ({applications.filter(a => a.status === 'pending').length})</option>
              <option value="reviewing">Under Review ({applications.filter(a => a.status === 'reviewing').length})</option>
              <option value="shortlisted">Shortlisted ({applications.filter(a => a.status === 'shortlisted').length})</option>
              <option value="interviewed">Interviewed ({applications.filter(a => a.status === 'interviewed').length})</option>
              <option value="accepted">Accepted ({applications.filter(a => a.status === 'accepted').length})</option>
              <option value="rejected">Rejected ({applications.filter(a => a.status === 'rejected').length})</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredApplications.map((application) => {
              const statusInfo = statusConfig[application.status]
              const StatusIcon = statusInfo.icon
              
              return (
                <motion.div
                  key={application.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 ${
                    selectedApplication === application.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => setSelectedApplication(application.id)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900">{application.studentName}</h4>
                      <p className="text-sm text-gray-600">{application.studentEmail}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <StarIcon className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm font-medium">{application.matchScore}%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-${statusInfo.color}-100 text-${statusInfo.color}-700`}>
                      <StatusIcon className="h-3 w-3" />
                      {statusInfo.label}
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(application.appliedAt).toLocaleDateString()}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Application Details */}
        <div className="flex-1 flex flex-col">
          {selectedApp ? (
            <>
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">{selectedApp.studentName}</h3>
                    <p className="text-gray-600">{selectedApp.studentEmail}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StarIcon className="h-5 w-5 text-yellow-500" />
                    <span className="text-lg font-semibold">{selectedApp.matchScore}% Match</span>
                  </div>
                </div>

                {/* Status Update */}
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium text-gray-700">Status:</label>
                  <select
                    value={selectedApp.status}
                    onChange={(e) => handleStatusUpdate(selectedApp.id, e.target.value)}
                    className="px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="pending">Pending Review</option>
                    <option value="reviewing">Under Review</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interviewed">Interviewed</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
                  {/* Application Details */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Application Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Applied:</span>
                        <span className="ml-2 text-gray-900">{new Date(selectedApp.appliedAt).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Match Score:</span>
                        <span className="ml-2 text-gray-900">{selectedApp.matchScore}%</span>
                      </div>
                      {selectedApp.reviewedAt && (
                        <div>
                          <span className="text-gray-600">Last Reviewed:</span>
                          <span className="ml-2 text-gray-900">{new Date(selectedApp.reviewedAt).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cover Letter */}
                  {selectedApp.coverLetter && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Cover Letter</h4>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedApp.coverLetter}</p>
                      </div>
                    </div>
                  )}

                  {/* Resume */}
                  {selectedApp.resumeUrl && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Resume</h4>
                      <div className="flex items-center gap-2">
                        <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                        <a
                          href={selectedApp.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          View Resume
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Notes Section */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Review Notes</h4>
                    <div className="space-y-3">
                      {selectedApp.notes.map((note, index) => (
                        <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm text-gray-700">{note}</p>
                        </div>
                      ))}
                    </div>
                    
                    {/* Add Note */}
                    <div className="mt-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          placeholder="Add a review note..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          onKeyPress={(e) => e.key === 'Enter' && handleAddNote(selectedApp.id)}
                        />
                        <button
                          onClick={() => handleAddNote(selectedApp.id)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                          Add Note
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="font-medium text-gray-900 mb-3">Quick Actions</h4>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStatusUpdate(selectedApp.id, 'shortlisted')}
                        className="px-3 py-2 bg-purple-600 text-white text-sm rounded-md hover:bg-purple-700 transition-colors"
                      >
                        Shortlist
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(selectedApp.id, 'interviewed')}
                        className="px-3 py-2 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 transition-colors"
                      >
                        Mark Interviewed
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(selectedApp.id, 'accepted')}
                        className="px-3 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(selectedApp.id, 'rejected')}
                        className="px-3 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <UserIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Application</h3>
                <p className="text-gray-600">Choose an application from the list to review details</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
