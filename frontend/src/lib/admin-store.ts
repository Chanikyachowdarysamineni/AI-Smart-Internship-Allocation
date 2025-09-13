import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

// Admin Store Types
interface SystemMetrics {
  totalUsers: number
  activeUsers: number
  totalApplications: number
  successfulPlacements: number
  averageMatchScore: number
  systemUptime: number
  responseTime: number
  errorRate: number
}

interface UserActivity {
  id: string
  userId: string
  userName: string
  action: string
  timestamp: string
  details: string
}

interface AdminState {
  metrics: SystemMetrics
  userActivities: UserActivity[]
  isLoading: boolean
  updateMetrics: () => void
  addUserActivity: (activity: Omit<UserActivity, 'id' | 'timestamp'>) => void
  simulateLiveData: () => void
}

export const useAdminStore = create<AdminState>()(
  devtools(
    persist(
      (set, get) => ({
        metrics: {
          totalUsers: 1247,
          activeUsers: 892,
          totalApplications: 3456,
          successfulPlacements: 1234,
          averageMatchScore: 87.5,
          systemUptime: 99.8,
          responseTime: 145,
          errorRate: 0.02
        },
        userActivities: [],
        isLoading: false,
        updateMetrics: () => {
          set({ isLoading: true })
          // Simulate API call
          setTimeout(() => {
            const { metrics } = get()
            set({
              metrics: {
                ...metrics,
                activeUsers: metrics.activeUsers + Math.floor(Math.random() * 10) - 5,
                totalApplications: metrics.totalApplications + Math.floor(Math.random() * 5),
                responseTime: metrics.responseTime + Math.floor(Math.random() * 20) - 10,
                errorRate: Math.max(0, metrics.errorRate + (Math.random() - 0.5) * 0.01)
              },
              isLoading: false
            })
          }, 1000)
        },
        addUserActivity: (activity) => {
          const newActivity: UserActivity = {
            id: Math.random().toString(36).substring(7),
            timestamp: new Date().toISOString(),
            ...activity
          }
          set(state => ({
            userActivities: [newActivity, ...state.userActivities.slice(0, 49)] // Keep last 50
          }))
        },
        simulateLiveData: () => {
          const activities = [
            { userId: 'user1', userName: 'John Doe', action: 'Applied to internship', details: 'Google PM Internship' },
            { userId: 'user2', userName: 'Jane Smith', action: 'Updated profile', details: 'Added new skills' },
            { userId: 'user3', userName: 'Mike Johnson', action: 'Viewed recommendations', details: '5 new matches found' },
            { userId: 'user4', userName: 'Sarah Wilson', action: 'Uploaded resume', details: 'Resume parsed successfully' },
            { userId: 'user5', userName: 'Alex Brown', action: 'Interview scheduled', details: 'Microsoft PM role' }
          ]
          
          const randomActivity = activities[Math.floor(Math.random() * activities.length)]
          get().addUserActivity(randomActivity)
          get().updateMetrics()
        }
      }),
      {
        name: 'admin-storage',
      }
    )
  )
)
