'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  PlayIcon, 
  StopIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  EyeIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  UserGroupIcon,
  BriefcaseIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'
import { useAllocationStore } from '@/lib/allocation-store'

export default function DryRunManager() {
  const { 
    dryRunResults, 
    isRunning, 
    runDryRun, 
    executeAllocation, 
    rules, 
    parameters 
  } = useAllocationStore()
  
  const [selectedResult, setSelectedResult] = useState<string | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const handleRunDryRun = async () => {
    await runDryRun()
  }

  const handleExecuteAllocation = async (dryRunId: string) => {
    if (confirm('Are you sure you want to execute this allocation? This action cannot be undone.')) {
      await executeAllocation(dryRunId)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100'
    if (score >= 80) return 'text-yellow-600 bg-yellow-100'
    if (score >= 70) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }

  const selectedDryRun = dryRunResults.find(r => r.id === selectedResult)

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Allocation Dry Run</h3>
          <div className="flex gap-3">
            <button
              onClick={handleRunDryRun}
              disabled={isRunning}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isRunning ? (
                <>
                  <ArrowPathIcon className="h-4 w-4 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <PlayIcon className="h-4 w-4" />
                  Run Dry Run
                </>
              )}
            </button>
          </div>
        </div>

        {/* Current Configuration Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Active Rules</h4>
            <p className="text-2xl font-bold text-blue-600">
              {rules.filter(r => r.enabled).length}/{rules.length}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Min Match Score</h4>
            <p className="text-2xl font-bold text-green-600">{parameters.minMatchScore}%</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Max Allocations</h4>
            <p className="text-2xl font-bold text-purple-600">{parameters.maxAllocationsPerStudent}</p>
          </div>
        </div>
      </div>

      {/* Dry Run Results */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Dry Run History</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {dryRunResults.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <DocumentTextIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No dry runs performed yet. Click "Run Dry Run" to start.</p>
            </div>
          ) : (
            dryRunResults.map((result) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 hover:bg-gray-50 cursor-pointer"
                onClick={() => {
                  setSelectedResult(result.id)
                  setShowDetails(true)
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(result.overallScore)}`}>
                      {result.overallScore.toFixed(1)}%
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(result.timestamp).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        {result.allocations.length} allocations, {result.unallocatedStudents.length} unallocated
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedResult(result.id)
                        setShowDetails(true)
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleExecuteAllocation(result.id)
                      }}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                    >
                      Execute
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Detailed Results Modal */}
      <AnimatePresence>
        {showDetails && selectedDryRun && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Dry Run Results - {new Date(selectedDryRun.timestamp).toLocaleString()}
                </h2>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <UserGroupIcon className="h-8 w-8 text-blue-600 mb-2" />
                    <p className="text-2xl font-bold text-blue-600">{selectedDryRun.totalStudents}</p>
                    <p className="text-sm text-gray-600">Total Students</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <BriefcaseIcon className="h-8 w-8 text-green-600 mb-2" />
                    <p className="text-2xl font-bold text-green-600">{selectedDryRun.totalInternships}</p>
                    <p className="text-sm text-gray-600">Total Internships</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <CheckCircleIcon className="h-8 w-8 text-purple-600 mb-2" />
                    <p className="text-2xl font-bold text-purple-600">{selectedDryRun.allocations.length}</p>
                    <p className="text-sm text-gray-600">Successful Matches</p>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <ChartBarIcon className="h-8 w-8 text-yellow-600 mb-2" />
                    <p className="text-2xl font-bold text-yellow-600">{selectedDryRun.overallScore.toFixed(1)}%</p>
                    <p className="text-sm text-gray-600">Overall Score</p>
                  </div>
                </div>

                {/* Allocations */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Proposed Allocations</h3>
                  <div className="space-y-3">
                    {selectedDryRun.allocations.map((allocation, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-medium text-gray-900">{allocation.studentName}</p>
                            <p className="text-sm text-gray-600">
                              {allocation.internshipTitle} at {allocation.company}
                            </p>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(allocation.matchScore)}`}>
                            {allocation.matchScore}%
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p className="font-medium mb-1">Reasoning:</p>
                          <ul className="list-disc list-inside space-y-1">
                            {allocation.reasoning.map((reason, i) => (
                              <li key={i}>{reason}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="mt-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">Confidence:</span>
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${allocation.confidence * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">{(allocation.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Unallocated */}
                {selectedDryRun.unallocatedStudents.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
                      Unallocated Students ({selectedDryRun.unallocatedStudents.length})
                    </h3>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-sm text-gray-600">
                        Students who couldn't be matched to any internship based on current criteria.
                      </p>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleExecuteAllocation(selectedDryRun.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                    Execute Allocation
                  </button>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
