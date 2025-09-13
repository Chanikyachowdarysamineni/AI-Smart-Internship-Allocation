import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

// Audit Log Types
interface AuditLog {
  id: string
  timestamp: string
  userId: string
  userName: string
  action: string
  resource: string
  resourceId: string
  details: Record<string, any>
  ipAddress?: string
  userAgent?: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  category: 'allocation' | 'user_management' | 'configuration' | 'system' | 'security'
}

interface AuditFilter {
  category?: string
  severity?: string
  userId?: string
  dateFrom?: string
  dateTo?: string
  searchQuery?: string
}

interface AuditState {
  logs: AuditLog[]
  filters: AuditFilter
  isLoading: boolean
  
  // Log management
  addLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void
  getLogs: (filter?: AuditFilter) => AuditLog[]
  setFilters: (filters: Partial<AuditFilter>) => void
  clearLogs: () => void
  exportLogs: (format: 'json' | 'csv') => void
  
  // Transparency helpers
  getSystemChanges: () => AuditLog[]
  getAllocationHistory: (allocationId?: string) => AuditLog[]
  getUserActivity: (userId: string) => AuditLog[]
}

export const useAuditStore = create<AuditState>()(
  devtools(
    persist(
      (set, get) => ({
        logs: [
          {
            id: '1',
            timestamp: '2024-01-15T10:30:00Z',
            userId: 'admin1',
            userName: 'Admin User',
            action: 'CREATE_ALLOCATION_RULE',
            resource: 'allocation_rule',
            resourceId: 'rule_1',
            details: { ruleName: 'Skill Matching', weight: 0.4 },
            severity: 'medium',
            category: 'configuration'
          },
          {
            id: '2',
            timestamp: '2024-01-15T11:15:00Z',
            userId: 'admin1',
            userName: 'Admin User',
            action: 'RUN_DRY_RUN',
            resource: 'allocation',
            resourceId: 'dryrun_1',
            details: { studentsCount: 50, internshipsCount: 45, matchScore: 88.5 },
            severity: 'low',
            category: 'allocation'
          },
          {
            id: '3',
            timestamp: '2024-01-15T12:00:00Z',
            userId: 'admin1',
            userName: 'Admin User',
            action: 'EXECUTE_ALLOCATION',
            resource: 'allocation',
            resourceId: 'alloc_1',
            details: { allocationsCount: 42, unallocatedCount: 8 },
            severity: 'high',
            category: 'allocation'
          },
          {
            id: '4',
            timestamp: '2024-01-15T09:45:00Z',
            userId: 'user1',
            userName: 'John Doe',
            action: 'UPDATE_PROFILE',
            resource: 'user_profile',
            resourceId: 'user1',
            details: { fieldsChanged: ['skills', 'preferences'] },
            severity: 'low',
            category: 'user_management'
          },
          {
            id: '5',
            timestamp: '2024-01-15T14:20:00Z',
            userId: 'admin1',
            userName: 'Admin User',
            action: 'MODIFY_ALLOCATION_WEIGHTS',
            resource: 'system_config',
            resourceId: 'config_1',
            details: { 
              oldWeights: { skill: 0.4, experience: 0.3, preference: 0.3 },
              newWeights: { skill: 0.5, experience: 0.25, preference: 0.25 }
            },
            severity: 'medium',
            category: 'configuration'
          }
        ],
        filters: {},
        isLoading: false,
        
        addLog: (logData) => {
          const newLog: AuditLog = {
            id: Math.random().toString(36).substring(7),
            timestamp: new Date().toISOString(),
            ...logData
          }
          set(state => ({
            logs: [newLog, ...state.logs]
          }))
        },
        
        getLogs: (filter) => {
          const { logs } = get()
          let filteredLogs = [...logs]
          
          const activeFilter = filter || get().filters
          
          if (activeFilter.category) {
            filteredLogs = filteredLogs.filter(log => log.category === activeFilter.category)
          }
          
          if (activeFilter.severity) {
            filteredLogs = filteredLogs.filter(log => log.severity === activeFilter.severity)
          }
          
          if (activeFilter.userId) {
            filteredLogs = filteredLogs.filter(log => log.userId === activeFilter.userId)
          }
          
          if (activeFilter.dateFrom) {
            filteredLogs = filteredLogs.filter(log => 
              new Date(log.timestamp) >= new Date(activeFilter.dateFrom!)
            )
          }
          
          if (activeFilter.dateTo) {
            filteredLogs = filteredLogs.filter(log => 
              new Date(log.timestamp) <= new Date(activeFilter.dateTo!)
            )
          }
          
          if (activeFilter.searchQuery) {
            const query = activeFilter.searchQuery.toLowerCase()
            filteredLogs = filteredLogs.filter(log => 
              log.action.toLowerCase().includes(query) ||
              log.resource.toLowerCase().includes(query) ||
              log.userName.toLowerCase().includes(query) ||
              JSON.stringify(log.details).toLowerCase().includes(query)
            )
          }
          
          return filteredLogs.sort((a, b) => 
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          )
        },
        
        setFilters: (newFilters) => {
          set(state => ({
            filters: { ...state.filters, ...newFilters }
          }))
        },
        
        clearLogs: () => {
          set({ logs: [] })
        },
        
        exportLogs: (format) => {
          const logs = get().getLogs()
          
          if (format === 'json') {
            const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.json`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
          } else if (format === 'csv') {
            const headers = ['Timestamp', 'User', 'Action', 'Resource', 'Severity', 'Details']
            const csvContent = [
              headers.join(','),
              ...logs.map(log => [
                log.timestamp,
                log.userName,
                log.action,
                log.resource,
                log.severity,
                JSON.stringify(log.details).replace(/"/g, '""')
              ].map(field => `"${field}"`).join(','))
            ].join('\n')
            
            const blob = new Blob([csvContent], { type: 'text/csv' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
          }
        },
        
        getSystemChanges: () => {
          return get().getLogs({ category: 'configuration' })
        },
        
        getAllocationHistory: (allocationId) => {
          const logs = get().getLogs({ category: 'allocation' })
          if (allocationId) {
            return logs.filter(log => log.resourceId === allocationId)
          }
          return logs
        },
        
        getUserActivity: (userId) => {
          return get().getLogs({ userId })
        }
      }),
      {
        name: 'audit-storage',
      }
    )
  )
)
