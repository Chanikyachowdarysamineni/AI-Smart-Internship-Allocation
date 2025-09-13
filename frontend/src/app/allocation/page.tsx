'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  CogIcon, 
  PlayIcon, 
  DocumentTextIcon, 
  ChartBarIcon,
  AdjustmentsHorizontalIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline'
import DryRunManager from '@/components/allocation/dry-run-manager'
import ConfigurationPanel from '@/components/allocation/configuration-panel'
import ProjectManagement from '@/components/admin/project-management'
import AuditLogs from '@/components/audit/audit-logs'

export default function AllocationPage() {
  const [activeTab, setActiveTab] = useState('dry-run')

  const tabs = [
    { id: 'dry-run', name: 'Dry Run', icon: PlayIcon, component: DryRunManager },
    { id: 'configuration', name: 'Configuration', icon: AdjustmentsHorizontalIcon, component: ConfigurationPanel },
    { id: 'projects', name: 'Projects', icon: DocumentTextIcon, component: ProjectManagement },
    { id: 'audit', name: 'Audit Logs', icon: ClipboardDocumentListIcon, component: AuditLogs }
  ]

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || DryRunManager

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ChartBarIcon className="h-6 w-6 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Allocation Management</h1>
          </div>
          <p className="text-gray-600">
            Manage allocation rules, run dry runs, and oversee project assignments with full transparency and control.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.name}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <ActiveComponent />
        </motion.div>
      </div>
    </div>
  )
}
