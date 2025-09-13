'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  XCircleIcon,
  ServerIcon,
  CloudIcon,
  CpuChipIcon,
  CircleStackIcon
} from '@heroicons/react/24/outline'

interface SystemComponent {
  name: string
  status: 'healthy' | 'warning' | 'critical'
  uptime: number
  lastCheck: string
  details: string
}

export default function SystemHealth() {
  const [components, setComponents] = useState<SystemComponent[]>([
    {
      name: 'API Server',
      status: 'healthy',
      uptime: 99.9,
      lastCheck: new Date().toISOString(),
      details: 'All endpoints responding normally'
    },
    {
      name: 'Database',
      status: 'healthy',
      uptime: 99.8,
      lastCheck: new Date().toISOString(),
      details: 'Query performance optimal'
    },
    {
      name: 'AI Matching Service',
      status: 'warning',
      uptime: 98.5,
      lastCheck: new Date().toISOString(),
      details: 'Slightly elevated response times'
    },
    {
      name: 'File Storage',
      status: 'healthy',
      uptime: 100,
      lastCheck: new Date().toISOString(),
      details: 'All files accessible'
    }
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setComponents(prev => prev.map(component => ({
        ...component,
        lastCheck: new Date().toISOString(),
        uptime: Math.max(95, component.uptime + (Math.random() - 0.5) * 0.1)
      })))
    }, 10000) // Update every 10 seconds

    return () => clearInterval(interval)
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'warning':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
      case 'critical':
        return <XCircleIcon className="h-5 w-5 text-red-500" />
      default:
        return <CheckCircleIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getComponentIcon = (name: string) => {
    if (name.includes('API')) return ServerIcon
    if (name.includes('Database')) return CircleStackIcon
    if (name.includes('AI')) return CpuChipIcon
    if (name.includes('Storage')) return CloudIcon
    return ServerIcon
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'border-green-200 bg-green-50'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50'
      case 'critical':
        return 'border-red-200 bg-red-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }

  const overallHealth = components.every(c => c.status === 'healthy') ? 'healthy' :
                       components.some(c => c.status === 'critical') ? 'critical' : 'warning'

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">System Health</h3>
        <div className="flex items-center gap-2">
          {getStatusIcon(overallHealth)}
          <span className={`text-sm font-medium ${
            overallHealth === 'healthy' ? 'text-green-600' :
            overallHealth === 'warning' ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {overallHealth === 'healthy' ? 'All Systems Operational' :
             overallHealth === 'warning' ? 'Minor Issues Detected' : 'Critical Issues'}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {components.map((component, index) => {
          const Icon = getComponentIcon(component.name)
          
          return (
            <motion.div
              key={component.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border-2 ${getStatusColor(component.status)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className="h-6 w-6 text-gray-600" />
                  <div>
                    <h4 className="font-medium text-gray-900">{component.name}</h4>
                    <p className="text-sm text-gray-600">{component.details}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {component.uptime.toFixed(1)}% uptime
                    </p>
                    <p className="text-xs text-gray-500">
                      Last check: {new Date(component.lastCheck).toLocaleTimeString()}
                    </p>
                  </div>
                  {getStatusIcon(component.status)}
                </div>
              </div>
              
              {/* Uptime bar */}
              <div className="mt-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div 
                    className={`h-2 rounded-full ${
                      component.status === 'healthy' ? 'bg-green-500' :
                      component.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${component.uptime}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex gap-3">
          <button className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors">
            Run Health Check
          </button>
          <button className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 transition-colors">
            View Logs
          </button>
          <button className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 transition-colors">
            System Settings
          </button>
        </div>
      </div>
    </div>
  )
}
