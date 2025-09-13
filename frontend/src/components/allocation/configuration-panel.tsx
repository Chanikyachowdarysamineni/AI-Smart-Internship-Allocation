'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  CogIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  EyeIcon,
  EyeSlashIcon,
  AdjustmentsHorizontalIcon,
  ScaleIcon
} from '@heroicons/react/24/outline'
import { useAllocationStore } from '@/lib/allocation-store'

export default function ConfigurationPanel() {
  const { 
    rules, 
    parameters, 
    addRule, 
    updateRule, 
    deleteRule, 
    toggleRule, 
    updateParameters 
  } = useAllocationStore()
  
  const [editingRule, setEditingRule] = useState<string | null>(null)
  const [showAddRule, setShowAddRule] = useState(false)
  const [newRule, setNewRule] = useState({
    name: '',
    type: 'skill_match' as const,
    weight: 0.1,
    enabled: true,
    parameters: {}
  })

  const ruleTypes = [
    { value: 'skill_match', label: 'Skill Matching', description: 'Match based on technical skills' },
    { value: 'experience', label: 'Experience Level', description: 'Consider years of experience' },
    { value: 'preference', label: 'Student Preferences', description: 'Account for student preferences' },
    { value: 'availability', label: 'Availability', description: 'Match based on time availability' },
    { value: 'diversity', label: 'Diversity & Inclusion', description: 'Promote diverse allocations' }
  ]

  const handleAddRule = () => {
    if (newRule.name.trim()) {
      addRule(newRule)
      setNewRule({
        name: '',
        type: 'skill_match',
        weight: 0.1,
        enabled: true,
        parameters: {}
      })
      setShowAddRule(false)
    }
  }

  const handleUpdateWeight = (id: string, weight: number) => {
    updateRule(id, { weight })
  }

  const getTotalWeight = () => {
    return rules.filter(r => r.enabled).reduce((sum, rule) => sum + rule.weight, 0)
  }

  const normalizeWeights = () => {
    const totalWeight = getTotalWeight()
    if (totalWeight !== 1.0) {
      rules.forEach(rule => {
        if (rule.enabled) {
          updateRule(rule.id, { weight: rule.weight / totalWeight })
        }
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Global Parameters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <AdjustmentsHorizontalIcon className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Global Parameters</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Allocations per Student
            </label>
            <input
              type="number"
              min="1"
              max="5"
              value={parameters.maxAllocationsPerStudent}
              onChange={(e) => updateParameters({ maxAllocationsPerStudent: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Match Score (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={parameters.minMatchScore}
              onChange={(e) => updateParameters({ minMatchScore: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Diversity Weight
            </label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={parameters.diversityWeight}
              onChange={(e) => updateParameters({ diversityWeight: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Allocation Rules */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ScaleIcon className="h-5 w-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Allocation Rules</h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-600">
                Total Weight: <span className={`font-medium ${getTotalWeight() === 1.0 ? 'text-green-600' : 'text-red-600'}`}>
                  {getTotalWeight().toFixed(2)}
                </span>
              </div>
              {getTotalWeight() !== 1.0 && (
                <button
                  onClick={normalizeWeights}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Normalize
                </button>
              )}
              <button
                onClick={() => setShowAddRule(true)}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                <PlusIcon className="h-4 w-4" />
                Add Rule
              </button>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {rules.map((rule) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-6 ${!rule.enabled ? 'opacity-60 bg-gray-50' : ''}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => toggleRule(rule.id)}
                    className={`p-2 rounded-full ${rule.enabled ? 'text-green-600 bg-green-100' : 'text-gray-400 bg-gray-100'}`}
                  >
                    {rule.enabled ? <EyeIcon className="h-4 w-4" /> : <EyeSlashIcon className="h-4 w-4" />}
                  </button>
                  
                  <div>
                    <h4 className="font-medium text-gray-900">{rule.name}</h4>
                    <p className="text-sm text-gray-600">
                      {ruleTypes.find(t => t.value === rule.type)?.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-600">Weight:</label>
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      value={rule.weight}
                      onChange={(e) => handleUpdateWeight(rule.id, parseFloat(e.target.value))}
                      className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      disabled={!rule.enabled}
                    />
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingRule(rule.id)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteRule(rule.id)}
                      className="p-1 text-red-400 hover:text-red-600"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Weight Visualization */}
              <div className="mt-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-gray-500">Weight Distribution:</span>
                  <span className="text-xs font-medium text-gray-700">{(rule.weight * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div 
                    className={`h-2 rounded-full ${rule.enabled ? 'bg-blue-600' : 'bg-gray-400'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${rule.weight * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add New Rule Modal */}
      {showAddRule && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg max-w-md w-full p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Rule</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rule Name</label>
                <input
                  type="text"
                  value={newRule.name}
                  onChange={(e) => setNewRule(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter rule name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rule Type</label>
                <select
                  value={newRule.type}
                  onChange={(e) => setNewRule(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {ruleTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Weight</label>
                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  value={newRule.weight}
                  onChange={(e) => setNewRule(prev => ({ ...prev, weight: parseFloat(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleAddRule}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Rule
              </button>
              <button
                onClick={() => setShowAddRule(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Configuration Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 p-6">
        <h4 className="text-md font-semibold text-gray-900 mb-3">Configuration Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-700">
              <span className="font-medium">Active Rules:</span> {rules.filter(r => r.enabled).length}
            </p>
            <p className="text-gray-700">
              <span className="font-medium">Total Weight:</span> {getTotalWeight().toFixed(2)}
            </p>
            <p className="text-gray-700">
              <span className="font-medium">Min Score:</span> {parameters.minMatchScore}%
            </p>
          </div>
          <div>
            <p className="text-gray-700">
              <span className="font-medium">Max Allocations:</span> {parameters.maxAllocationsPerStudent}
            </p>
            <p className="text-gray-700">
              <span className="font-medium">Diversity Weight:</span> {parameters.diversityWeight}
            </p>
            <p className={`text-sm mt-2 ${getTotalWeight() === 1.0 ? 'text-green-600' : 'text-red-600'}`}>
              {getTotalWeight() === 1.0 ? '✓ Configuration is valid' : '⚠ Weights should sum to 1.0'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
