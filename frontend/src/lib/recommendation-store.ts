import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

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
    skillMatch: number
    qualificationMatch: number
    domainMatch: number
  }[]
  createdAt: string
}

interface RecommendationStore {
  // State
  recommendations: ResumeRecommendation[]
  currentRecommendation: ResumeRecommendation | null
  isLoading: boolean
  
  // Actions
  saveRecommendations: (userId: string, resumeId: string, recommendations: any[]) => string
  getRecommendationsByUserId: (userId: string) => ResumeRecommendation[]
  getRecommendationsByResumeId: (resumeId: string) => ResumeRecommendation | undefined
  setCurrentRecommendation: (id: string | null) => void
  deleteRecommendations: (id: string) => void
  clearUserRecommendations: (userId: string) => void
}

export const useRecommendationStore = create<RecommendationStore>()(
  persist(
    (set, get) => ({
      // Initial state
      recommendations: [],
      currentRecommendation: null,
      isLoading: false,

      // Actions
      saveRecommendations: (userId: string, resumeId: string, recommendations: any[]) => {
        const id = Math.random().toString(36).substring(7)
        const newRecommendation: ResumeRecommendation = {
          id,
          userId,
          resumeId,
          recommendations: recommendations.map(rec => ({
            internshipId: rec.internship.id,
            company: rec.internship.company,
            title: rec.internship.title,
            score: rec.score,
            matchingFactors: rec.matchingFactors,
            reasons: rec.reasons,
            skillMatch: rec.skillMatch,
            qualificationMatch: rec.qualificationMatch,
            domainMatch: rec.domainMatch
          })),
          createdAt: new Date().toISOString()
        }

        set(state => ({
          recommendations: [...state.recommendations, newRecommendation],
          currentRecommendation: newRecommendation
        }))

        return id
      },

      getRecommendationsByUserId: (userId: string) => {
        return get().recommendations.filter(rec => rec.userId === userId)
      },

      getRecommendationsByResumeId: (resumeId: string) => {
        return get().recommendations.find(rec => rec.resumeId === resumeId)
      },

      setCurrentRecommendation: (id: string | null) => {
        if (id === null) {
          set({ currentRecommendation: null })
          return
        }
        
        const recommendation = get().recommendations.find(rec => rec.id === id)
        set({ currentRecommendation: recommendation || null })
      },

      deleteRecommendations: (id: string) => {
        set(state => ({
          recommendations: state.recommendations.filter(rec => rec.id !== id),
          currentRecommendation: state.currentRecommendation?.id === id ? null : state.currentRecommendation
        }))
      },

      clearUserRecommendations: (userId: string) => {
        set(state => ({
          recommendations: state.recommendations.filter(rec => rec.userId !== userId),
          currentRecommendation: state.currentRecommendation?.userId === userId ? null : state.currentRecommendation
        }))
      }
    }),
    {
      name: 'recommendation-storage',
      storage: createJSONStorage(() => localStorage),
      version: 1
    }
  )
)
