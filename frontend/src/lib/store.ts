import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

// Types
export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: 'student' | 'private_company' | 'government_company'
  department?: string
  skills?: string[]
  preferences?: string[]
  avatar?: string
  companyName?: string
  companyType?: 'private' | 'government'
  // Extended student profile fields
  studentId?: string
  category?: string
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  nationality?: string
  physicallyHandicapped?: boolean
  areaOfInterest?: string
  aboutMe?: string
  academicQualifications?: AcademicQualification[]
  preferredLocations?: string[]
  entranceTests?: EntranceTest[]
  languagesKnown?: string[]
  internshipExperience?: boolean
  extraCurricularActivities?: string[]
  certifications?: string[]
  careerInterest?: string
  publishedResearch?: boolean
  technicalEvents?: string[]
  eventsAttended?: string[]
  socialMedia?: {
    github?: string
    linkedin?: string
    twitter?: string
    portfolio?: string
  }
}

export interface AcademicQualification {
  qualification: string
  institute: string
  percentage?: number
  yearOfResult: string
  status: 'Passes Out' | 'Semester Not Assigned' | 'In Progress'
}

export interface EntranceTest {
  testName: string
  year: string
  marksScored: number
}

export interface Internship {
  id: string
  title: string
  company: string
  companyType: 'private' | 'government'
  department: string
  description: string
  requirements: string[]
  skills: string[]
  location: string
  duration: string
  type?: 'remote' | 'onsite' | 'hybrid'
  stipend?: string
  applicationDeadline: string
  postedDate: string
  postedBy: string // User ID who posted
  applicants: number
  status: 'active' | 'draft' | 'closed'
}

export interface Application {
  id: string
  studentId: string
  internshipId: string
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn'
  appliedAt: string
  aiScore?: number
  matchingFactors?: string[]
  resume?: string
  coverLetter?: string
}

export interface AIRecommendation {
  internshipId: string
  score: number
  reasons: string[]
  skillMatch: number
  locationMatch: number
  preferenceMatch: number
}

export interface ResumeRecommendation {
  id: string
  userId: string
  resumeId: string
  recommendations: {
    internshipId: number
    company: string
    title: string
    score: number
    matchingFactors: string[]
    reasons: string[]
  }[]
  createdAt: string
}

// Auth Store
interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (userData: Omit<User, 'id'>, password: string) => Promise<void>
  logout: () => void
  updateProfile: (updates: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        login: async (email: string, password: string) => {
          set({ isLoading: true })
          try {
            // Mock authentication for demo purposes
            await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
            
            // Mock user based on email pattern
            let role: User['role'] = 'student'
            if (email.includes('@company.') || email.includes('@corp.')) {
              role = 'private_company'
            } else if (email.includes('@gov.') || email.includes('@government.')) {
              role = 'government_company'
            }
            
            const mockUser: User = {
              id: `user_${Date.now()}`,
              name: email.split('@')[0].replace(/[.\d]/g, '').toUpperCase(),
              email,
              role,
              avatar: `https://ui-avatars.com/api/?name=${email.split('@')[0]}&background=random`,
              skills: role === 'student' ? ['JavaScript', 'React', 'Node.js'] : undefined,
              companyName: role !== 'student' ? email.split('@')[1].split('.')[0].toUpperCase() + ' Corp' : undefined,
              companyType: role === 'government_company' ? 'government' : role === 'private_company' ? 'private' : undefined,
              preferences: role === 'student' ? ['Remote Work', 'Full Stack Development'] : undefined,
              department: role === 'student' ? 'Computer Science' : undefined
            }
            
            set({ user: mockUser, isAuthenticated: true, isLoading: false })
            
            // Create welcome notification
            if (typeof window !== 'undefined') {
              const { useNotificationStore } = await import('./notification-store')
              const { createRegistrationNotification } = useNotificationStore.getState()
              createRegistrationNotification(mockUser.id, mockUser.name)
            }
          } catch (error) {
            set({ isLoading: false })
            console.error('Login error:', error)
            throw error
          }
        },
        signup: async (userData, password: string) => {
          set({ isLoading: true })
          try {
            // Mock signup for demo purposes
            await new Promise(resolve => setTimeout(resolve, 1500)) // Simulate API call
            
            const newUser: User = {
              ...userData,
              id: `user_${Date.now()}`,
              avatar: userData.avatar || `https://ui-avatars.com/api/?name=${userData.name}&background=random`
            }
            
            set({ user: newUser, isAuthenticated: true, isLoading: false })
            
            // Create welcome notification for new user
            if (typeof window !== 'undefined') {
              const { useNotificationStore } = await import('./notification-store')
              const { createRegistrationNotification } = useNotificationStore.getState()
              createRegistrationNotification(newUser.id, newUser.name)
            }
          } catch (error) {
            set({ isLoading: false })
            throw error
          }
        },
        logout: () => {
          set({ user: null, isAuthenticated: false })
          // Clear all persisted data
          localStorage.removeItem('auth-storage')
          localStorage.removeItem('ui-storage')
          // Redirect to landing page
          if (typeof window !== 'undefined') {
            window.location.href = '/'
          }
        },
        updateProfile: (updates: Partial<User>) => {
          const { user } = get()
          if (user) {
            const updatedUser = { ...user, ...updates }
            // Update the user in local storage
            if (typeof window !== 'undefined') {
              const storedAuth = localStorage.getItem('auth-storage')
              if (storedAuth) {
                const authData = JSON.parse(storedAuth)
                localStorage.setItem('auth-storage', JSON.stringify({
                  ...authData,
                  state: {
                    ...authData.state,
                    user: updatedUser
                  }
                }))
              }
            }
            set({ user: updatedUser })
          }
        },
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
      }
    )
  )
)

// Internships Store
interface InternshipState {
  internships: Internship[]
  applications: Application[]
  recommendations: AIRecommendation[]
  isLoading: boolean
  filters: {
    location: string[]
    type: string[]
    company: string[]
    tags: string[]
  }
  searchQuery: string
  fetchInternships: () => Promise<void>
  applyToInternship: (internshipId: string, applicationData: Partial<Application>) => Promise<void>
  getRecommendations: (userId: string) => Promise<void>
  setFilters: (filters: Partial<InternshipState['filters']>) => void
  setSearchQuery: (query: string) => void
  clearSearch: () => void
  addInternship: (internship: Omit<Internship, 'id' | 'postedDate' | 'applicants'>) => Internship
  updateInternship: (id: string, updates: Partial<Internship>) => void
  deleteInternship: (id: string) => void
}

interface InternshipStore {
  internships: Internship[]
  addInternship: (internship: Omit<Internship, 'id'>) => void
  updateInternship: (id: string, updates: Partial<Internship>) => void
  deleteInternship: (id: string) => void
}

interface VerificationRecord {
  id: string
  userId: string
  documentType: 'certificate' | 'resume'
  fileName: string
  uploadDate: string
  status: 'pending' | 'verified' | 'rejected' | 'processing'
  verificationResult?: any
  reviewedBy?: string
  reviewDate?: string
  notes?: string
}

interface VerificationStore {
  verifications: VerificationRecord[]
  isProcessing: boolean
  addVerification: (verification: Omit<VerificationRecord, 'id' | 'uploadDate'>) => void
  updateVerification: (id: string, updates: Partial<VerificationRecord>) => void
  getVerificationsByUser: (userId: string) => VerificationRecord[]
  getPendingVerifications: () => VerificationRecord[]
  setProcessing: (processing: boolean) => void
}

export const useVerificationStore = create<VerificationStore>()(
  devtools((set, get) => ({
    verifications: [],
    isProcessing: false,
    addVerification: (verification) => {
      const newVerification: VerificationRecord = {
        ...verification,
        id: Math.random().toString(36).substr(2, 9),
        uploadDate: new Date().toISOString(),
      }
      set((state) => ({
        verifications: [...state.verifications, newVerification]
      }))
    },
    updateVerification: (id, updates) => {
      set((state) => ({
        verifications: state.verifications.map(v => 
          v.id === id ? { ...v, ...updates } : v
        )
      }))
    },
    getVerificationsByUser: (userId) => {
      return get().verifications.filter(v => v.userId === userId)
    },
    getPendingVerifications: () => {
      return get().verifications.filter(v => v.status === 'pending')
    },
    setProcessing: (processing) => {
      set({ isProcessing: processing })
    }
  }))
)

export const useInternshipStore = create<InternshipState>()(
  devtools((set, get) => ({
    internships: [],
    applications: [],
    recommendations: [],
    isLoading: false,
    filters: {
      location: [],
      type: [],
      company: [],
      tags: [],
    },
    searchQuery: '',
    fetchInternships: async () => {
      set({ isLoading: true })
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000))
        const mockInternships: Internship[] = [
          {
            id: '1',
            title: 'Product Management Intern',
            company: 'TechCorp',
            companyType: 'private' as const,
            department: 'Product',
            description: 'Join our product team to work on innovative solutions.',
            requirements: ['Business or related field', 'Strong analytical skills'],
            skills: ['Product Management', 'Analytics', 'Communication'],
            location: 'San Francisco, CA',
            duration: '3 months',
            type: 'hybrid',
            stipend: '$2000/month',
            applicationDeadline: '2024-02-15',
            postedDate: '2024-01-15',
            postedBy: 'company1',
            applicants: 0,
            status: 'active'
          },
          {
            id: '2',
            title: 'AI/ML Research Intern',
            company: 'DataScience Inc',
            companyType: 'private' as const,
            department: 'Research',
            description: 'Research and develop machine learning models for real-world applications.',
            requirements: ['Python', 'TensorFlow', 'Statistics'],
            skills: ['Python', 'Machine Learning', 'TensorFlow', 'Statistics'],
            location: 'Remote',
            duration: '6 months',
            stipend: '$2500/month',
            type: 'remote',
            applicationDeadline: '2024-11-30',
            postedDate: '2024-01-02',
            postedBy: 'company2',
            applicants: 0,
            status: 'active'
          }
        ]
        set({ internships: mockInternships, isLoading: false })
      } catch (error) {
        set({ isLoading: false })
        throw error
      }
    },
    addInternship: (internship) => {
      const newInternship: Internship = {
        ...internship,
        id: Math.random().toString(36).substr(2, 9),
        postedDate: new Date().toISOString().split('T')[0],
        applicants: 0
      }
      set((state) => ({
        internships: [...state.internships, newInternship]
      }))
      return newInternship
    },
    updateInternship: (id, updates) => {
      set((state) => ({
        internships: state.internships.map(internship =>
          internship.id === id ? { ...internship, ...updates } : internship
        )
      }))
    },
    deleteInternship: (id) => {
      set((state) => ({
        internships: state.internships.filter(internship => internship.id !== id)
      }))
    },
    applyToInternship: async (internshipId: string, applicationData: Partial<Application>) => {
      const { user } = useAuthStore.getState()
      if (!user) throw new Error('User not authenticated')
      
      const newApplication: Application = {
        id: Math.random().toString(36).substring(7),
        studentId: user.id,
        internshipId,
        status: 'pending',
        appliedAt: new Date().toISOString(),
        ...applicationData
      }
      
      set(state => ({
        applications: [...state.applications, newApplication]
      }))
    },
    getRecommendations: async (userId: string) => {
      set({ isLoading: true })
      try {
        // Simulate AI recommendation API call
        await new Promise(resolve => setTimeout(resolve, 1500))
        const mockRecommendations: AIRecommendation[] = [
          {
            internshipId: '1',
            score: 0.92,
            reasons: ['Strong React skills match', 'Location preference aligned', 'Previous frontend experience'],
            skillMatch: 0.95,
            locationMatch: 0.85,
            preferenceMatch: 0.90
          },
          {
            internshipId: '2',
            score: 0.78,
            reasons: ['Python experience', 'Interest in AI/ML', 'Remote work preference'],
            skillMatch: 0.80,
            locationMatch: 1.0,
            preferenceMatch: 0.75
          }
        ]
        set({ recommendations: mockRecommendations, isLoading: false })
      } catch (error) {
        set({ isLoading: false })
        throw error
      }
    },
  }),
  {
    name: 'internship-store',
  }
)
)

// Applications Store
interface StatusUpdate {
  id: string
  timestamp: string
  status: ApplicationData['status']
  message: string
  automated: boolean
}

interface ApplicationData {
  id: string
  userId: string // Add userId field
  internshipId: number
  internshipTitle: string
  company: string
  appliedDate: string
  status: 'Applied' | 'Under Review' | 'Interview Scheduled' | 'Accepted' | 'Rejected'
  progress: number
  nextStep: string
  timeline: StatusUpdate[]
  lastUpdated: string
  estimatedResponseTime?: string
  interviewDate?: string
  offerDeadline?: string
}

interface ApplicationsState {
  applications: ApplicationData[]
  addApplication: (application: Omit<ApplicationData, 'id' | 'appliedDate' | 'status' | 'progress' | 'nextStep' | 'timeline' | 'lastUpdated'>) => void
  updateApplicationStatus: (id: string, status: ApplicationData['status'], progress: number, nextStep: string, message?: string) => void
  simulateStatusUpdates: () => void
}

export const useApplicationsStore = create<ApplicationsState>()(
  devtools(
    persist(
      (set, get) => ({
        applications: [],
        addApplication: (applicationData) => {
          const now = new Date().toISOString()
          const initialUpdate: StatusUpdate = {
            id: Math.random().toString(36).substring(7),
            timestamp: now,
            status: 'Applied',
            message: 'Application submitted successfully',
            automated: true
          }
          
          const newApplication: ApplicationData = {
            id: Math.random().toString(36).substring(7),
            appliedDate: new Date().toLocaleDateString(),
            status: 'Applied',
            progress: 20,
            nextStep: 'Waiting for initial screening',
            timeline: [initialUpdate],
            lastUpdated: now,
            estimatedResponseTime: '3-5 business days',
            ...applicationData
          }
          set(state => ({
            applications: [...state.applications, newApplication]
          }))
          
          // Create application notification
          if (typeof window !== 'undefined') {
            import('./notification-store').then(({ useNotificationStore }) => {
              const { createApplicationNotification } = useNotificationStore.getState()
              createApplicationNotification(
                applicationData.userId, 
                applicationData.internshipTitle, 
                applicationData.company, 
                'submitted',
                newApplication.id
              )
            })
          }
        },
        updateApplicationStatus: (id, status, progress, nextStep, message) => {
          const now = new Date().toISOString()
          const statusUpdate: StatusUpdate = {
            id: Math.random().toString(36).substring(7),
            timestamp: now,
            status,
            message: message || `Status updated to ${status}`,
            automated: false
          }
          
          const { applications } = get()
          const application = applications.find(app => app.id === id)
          
          set(state => ({
            applications: state.applications.map(app => 
              app.id === id ? { 
                ...app, 
                status, 
                progress, 
                nextStep,
                lastUpdated: now,
                timeline: [...app.timeline, statusUpdate]
              } : app
            )
          }))
          
          // Create application status notification
          if (application && typeof window !== 'undefined') {
            import('./notification-store').then(({ useNotificationStore }) => {
              const { createApplicationNotification } = useNotificationStore.getState()
              const statusMap: Record<string, any> = {
                'Under Review': 'under_review',
                'Interview Scheduled': 'shortlisted',
                'Accepted': 'accepted',
                'Rejected': 'rejected'
              }
              createApplicationNotification(
                application.userId,
                application.internshipTitle,
                application.company,
                statusMap[status] || 'under_review',
                application.id
              )
            })
          }
        },
        simulateStatusUpdates: () => {
          const { applications } = get()
          const now = new Date()
          
          applications.forEach(app => {
            const lastUpdate = new Date(app.lastUpdated)
            const hoursSinceUpdate = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60)
            
            // Simulate random status updates for demo purposes
            if (hoursSinceUpdate > 1 && Math.random() > 0.7) {
              const updates = [
                { status: 'Under Review', progress: 40, nextStep: 'Resume screening in progress', message: 'Your application is being reviewed by our hiring team' },
                { status: 'Interview Scheduled', progress: 70, nextStep: 'Prepare for technical interview', message: 'Interview scheduled for next week' },
                { status: 'Accepted', progress: 100, nextStep: 'Onboarding process', message: 'Congratulations! You have been selected' },
              ]
              
              const randomUpdate = updates[Math.floor(Math.random() * updates.length)]
              if (randomUpdate.status !== app.status) {
                get().updateApplicationStatus(
                  app.id, 
                  randomUpdate.status as ApplicationData['status'], 
                  randomUpdate.progress, 
                  randomUpdate.nextStep,
                  randomUpdate.message
                )
              }
            }
          })
        }
      }),
      {
        name: 'applications-storage',
      }
    )
  )
)

// UI Store
interface UIState {
  sidebarOpen: boolean
  theme: 'light' | 'dark'
  notifications: Array<{
    id: string
    title: string
    message: string
    type: 'success' | 'error' | 'warning' | 'info'
    timestamp: string
  }>
  setSidebarOpen: (open: boolean) => void
  setTheme: (theme: 'light' | 'dark') => void
  addNotification: (notification: Omit<UIState['notifications'][0], 'id' | 'timestamp'>) => void
  removeNotification: (id: string) => void
}

// Admin Store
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

export const useUIStore = create<UIState>()(
  devtools(
    persist(
      (set, get) => ({
        sidebarOpen: true,
        theme: 'light',
        notifications: [],
        setSidebarOpen: (open) => set({ sidebarOpen: open }),
        setTheme: (theme) => set({ theme }),
        addNotification: (notification) => {
          const id = Math.random().toString(36).substring(7)
          const timestamp = new Date().toISOString()
          set(state => ({
            notifications: [...state.notifications, { ...notification, id, timestamp }]
          }))
          // Auto remove after 5 seconds
          setTimeout(() => {
            get().removeNotification(id)
          }, 5000)
        },
        removeNotification: (id) => {
          set(state => ({
            notifications: state.notifications.filter(n => n.id !== id)
          }))
        },
      }),
      {
        name: 'ui-storage',
        partialize: (state) => ({ theme: state.theme, sidebarOpen: state.sidebarOpen }),
      }
    )
  )
)

export const useAdminStore = create<AdminState>()(
  devtools(
    (set, get) => ({
      metrics: {
        totalUsers: 1247,
        activeUsers: 89,
        totalApplications: 3456,
        successfulPlacements: 892,
        averageMatchScore: 87.3,
        systemUptime: 99.8,
        responseTime: 245,
        errorRate: 0.02
      },
      userActivities: [],
      isLoading: false,
      updateMetrics: () => {
        // Simulate metrics updates
        set(state => ({
          metrics: {
            ...state.metrics,
            activeUsers: state.metrics.activeUsers + Math.floor(Math.random() * 10) - 5,
            responseTime: state.metrics.responseTime + Math.floor(Math.random() * 20) - 10,
          }
        }))
      },
      addUserActivity: (activity) => {
        const newActivity = {
          id: Math.random().toString(36).substring(7),
          timestamp: new Date().toISOString(),
          ...activity
        }
        set(state => ({
          userActivities: [newActivity, ...state.userActivities.slice(0, 49)]
        }))
      },
      simulateLiveData: () => {
        const activities = [
          { userId: 'user1', userName: 'John Doe', action: 'Applied to internship', details: 'Software Engineer at TechCorp' },
          { userId: 'user2', userName: 'Jane Smith', action: 'Updated profile', details: 'Added new skills' },
          { userId: 'user3', userName: 'Mike Johnson', action: 'Viewed recommendations', details: 'AI-powered matches' }
        ]
        
        const randomActivity = activities[Math.floor(Math.random() * activities.length)]
        get().addUserActivity(randomActivity)
        get().updateMetrics()
      }
    })
  )
)
