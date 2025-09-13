import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface ParsedResume {
  personalInfo: {
    name: string
    email: string
    phone: string
    location: string
  }
  skills: string[]
  experience: Array<{
    title: string
    company: string
    duration: string
    description: string
  }>
  education: Array<{
    degree: string
    institution: string
    year: string
    gpa?: string
  }>
  projects: Array<{
    name: string
    description: string
    technologies: string[]
  }>
  internshipPreferences?: {
    preferredLocations: string[]
    expectedStipend?: {
      amount: number
      currency: string
      period: 'monthly' | 'weekly' | 'total'
    }
    preferredDuration?: {
      months: number
      startDate?: string
      flexibility: 'fixed' | 'flexible'
    }
    workType: ('remote' | 'hybrid' | 'onsite')[]
    industries: string[]
  }
}

export interface ResumeUpload {
  id: string
  userId: string
  fileName: string
  fileSize: number
  fileType: string
  uploadDate: string
  lastModified: string
  status: 'processing' | 'success' | 'error'
  parsedData?: ParsedResume
  originalFileData?: string // Base64 encoded file data
  processingTime?: number
  errorMessage?: string
  tags: string[]
  isActive: boolean
  version: number
}

export interface ResumeAnalytics {
  totalUploads: number
  successfulParses: number
  failedParses: number
  averageProcessingTime: number
  mostCommonSkills: string[]
  uploadsByMonth: Record<string, number>
}

interface ResumeStore {
  // State
  resumes: ResumeUpload[]
  currentResume: ResumeUpload | null
  isLoading: boolean
  analytics: ResumeAnalytics
  
  // Actions
  addResume: (resume: Omit<ResumeUpload, 'id' | 'uploadDate' | 'version'>) => string
  updateResume: (id: string, updates: Partial<ResumeUpload>) => void
  deleteResume: (id: string) => void
  setCurrentResume: (id: string | null) => void
  getResumeById: (id: string) => ResumeUpload | undefined
  getResumesByUserId: (userId: string) => ResumeUpload[]
  getActiveResume: (userId: string) => ResumeUpload | undefined
  setActiveResume: (id: string, userId: string) => void
  
  // File operations
  saveFileData: (id: string, fileData: string) => void
  getFileData: (id: string) => string | undefined
  
  // Analytics
  updateAnalytics: () => void
  getSkillFrequency: () => Record<string, number>
  
  // Bulk operations
  exportResumes: (userId: string) => string
  importResumes: (data: string, userId: string) => void
  clearUserData: (userId: string) => void
  
  // Search and filter
  searchResumes: (query: string, userId: string) => ResumeUpload[]
  filterResumesByDateRange: (startDate: string, endDate: string, userId: string) => ResumeUpload[]
  
  // Utilities
  setLoading: (loading: boolean) => void
  resetStore: () => void
}

const initialAnalytics: ResumeAnalytics = {
  totalUploads: 0,
  successfulParses: 0,
  failedParses: 0,
  averageProcessingTime: 0,
  mostCommonSkills: [],
  uploadsByMonth: {}
}

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set, get) => ({
      // Initial state
      resumes: [],
      currentResume: null,
      isLoading: false,
      analytics: initialAnalytics,

      // Add new resume
      addResume: (resumeData) => {
        const id = `resume_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const newResume: ResumeUpload = {
          ...resumeData,
          id,
          uploadDate: new Date().toISOString(),
          version: 1
        }
        
        set((state) => ({
          resumes: [...state.resumes, newResume],
          currentResume: newResume
        }))
        
        get().updateAnalytics()
        return id
      },

      // Update existing resume
      updateResume: (id, updates) => {
        set((state) => ({
          resumes: state.resumes.map(resume =>
            resume.id === id
              ? { 
                  ...resume, 
                  ...updates, 
                  lastModified: new Date().toISOString(),
                  version: resume.version + 1
                }
              : resume
          ),
          currentResume: state.currentResume?.id === id 
            ? { ...state.currentResume, ...updates, lastModified: new Date().toISOString() }
            : state.currentResume
        }))
        
        get().updateAnalytics()
      },

      // Delete resume
      deleteResume: (id) => {
        set((state) => ({
          resumes: state.resumes.filter(resume => resume.id !== id),
          currentResume: state.currentResume?.id === id ? null : state.currentResume
        }))
        
        get().updateAnalytics()
      },

      // Set current resume
      setCurrentResume: (id) => {
        const resume = id ? get().getResumeById(id) : null
        set({ currentResume: resume })
      },

      // Get resume by ID
      getResumeById: (id) => {
        return get().resumes.find(resume => resume.id === id)
      },

      // Get resumes by user ID
      getResumesByUserId: (userId) => {
        return get().resumes
          .filter(resume => resume.userId === userId)
          .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
      },

      // Get active resume for user
      getActiveResume: (userId) => {
        return get().resumes.find(resume => resume.userId === userId && resume.isActive)
      },

      // Set active resume
      setActiveResume: (id, userId) => {
        set((state) => ({
          resumes: state.resumes.map(resume => ({
            ...resume,
            isActive: resume.userId === userId ? resume.id === id : resume.isActive
          }))
        }))
      },

      // Save file data
      saveFileData: (id, fileData) => {
        get().updateResume(id, { originalFileData: fileData })
      },

      // Get file data
      getFileData: (id) => {
        const resume = get().getResumeById(id)
        return resume?.originalFileData
      },

      // Update analytics
      updateAnalytics: () => {
        const resumes = get().resumes
        const successful = resumes.filter(r => r.status === 'success')
        const failed = resumes.filter(r => r.status === 'error')
        
        // Calculate skill frequency
        const skillCounts: Record<string, number> = {}
        successful.forEach(resume => {
          resume.parsedData?.skills.forEach(skill => {
            skillCounts[skill] = (skillCounts[skill] || 0) + 1
          })
        })
        
        const mostCommonSkills = Object.entries(skillCounts)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 10)
          .map(([skill]) => skill)
        
        // Calculate uploads by month
        const uploadsByMonth: Record<string, number> = {}
        resumes.forEach(resume => {
          const month = new Date(resume.uploadDate).toISOString().slice(0, 7)
          uploadsByMonth[month] = (uploadsByMonth[month] || 0) + 1
        })
        
        // Calculate average processing time
        const processingTimes = successful
          .filter(r => r.processingTime)
          .map(r => r.processingTime!)
        const averageProcessingTime = processingTimes.length > 0
          ? processingTimes.reduce((a, b) => a + b, 0) / processingTimes.length
          : 0

        set({
          analytics: {
            totalUploads: resumes.length,
            successfulParses: successful.length,
            failedParses: failed.length,
            averageProcessingTime,
            mostCommonSkills,
            uploadsByMonth
          }
        })
      },

      // Get skill frequency
      getSkillFrequency: () => {
        const resumes = get().resumes.filter(r => r.status === 'success')
        const skillCounts: Record<string, number> = {}
        
        resumes.forEach(resume => {
          resume.parsedData?.skills.forEach(skill => {
            skillCounts[skill] = (skillCounts[skill] || 0) + 1
          })
        })
        
        return skillCounts
      },

      // Export resumes
      exportResumes: (userId) => {
        const userResumes = get().getResumesByUserId(userId)
        return JSON.stringify({
          exportDate: new Date().toISOString(),
          userId,
          resumes: userResumes,
          analytics: get().analytics
        }, null, 2)
      },

      // Import resumes
      importResumes: (data, userId) => {
        try {
          const importData = JSON.parse(data)
          const importedResumes = importData.resumes.map((resume: ResumeUpload) => ({
            ...resume,
            userId, // Ensure correct user ID
            id: `imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` // New ID to avoid conflicts
          }))
          
          set((state) => ({
            resumes: [...state.resumes, ...importedResumes]
          }))
          
          get().updateAnalytics()
        } catch (error) {
          console.error('Failed to import resumes:', error)
        }
      },

      // Clear user data
      clearUserData: (userId) => {
        set((state) => ({
          resumes: state.resumes.filter(resume => resume.userId !== userId),
          currentResume: state.currentResume?.userId === userId ? null : state.currentResume
        }))
        
        get().updateAnalytics()
      },

      // Search resumes
      searchResumes: (query, userId) => {
        const userResumes = get().getResumesByUserId(userId)
        const lowercaseQuery = query.toLowerCase()
        
        return userResumes.filter(resume => {
          const searchableText = [
            resume.fileName,
            resume.parsedData?.personalInfo.name,
            resume.parsedData?.personalInfo.email,
            ...(resume.parsedData?.skills || []),
            ...(resume.parsedData?.experience.map(exp => `${exp.title} ${exp.company}`) || []),
            ...(resume.tags || [])
          ].join(' ').toLowerCase()
          
          return searchableText.includes(lowercaseQuery)
        })
      },

      // Filter by date range
      filterResumesByDateRange: (startDate, endDate, userId) => {
        const userResumes = get().getResumesByUserId(userId)
        const start = new Date(startDate).getTime()
        const end = new Date(endDate).getTime()
        
        return userResumes.filter(resume => {
          const uploadTime = new Date(resume.uploadDate).getTime()
          return uploadTime >= start && uploadTime <= end
        })
      },

      // Set loading state
      setLoading: (loading) => {
        set({ isLoading: loading })
      },

      // Reset store
      resetStore: () => {
        set({
          resumes: [],
          currentResume: null,
          isLoading: false,
          analytics: initialAnalytics
        })
      }
    }),
    {
      name: 'resume-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        resumes: state.resumes,
        analytics: state.analytics
      })
    }
  )
)
