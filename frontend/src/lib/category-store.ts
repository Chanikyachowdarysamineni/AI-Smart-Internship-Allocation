import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DocumentVerificationEngine, DocumentAnalysis, AUTHENTIC_PATTERNS } from './document-verification'

export interface CasteCertificate {
  id: string
  userId: string
  fileName: string
  fileSize: number
  fileType: string
  uploadDate: string
  isVerified: boolean
  verificationStatus: 'pending' | 'verified' | 'rejected' | 'under_review' | 'processing'
  verificationDetails?: {
    issueDate?: string
    issuingAuthority?: string
    certificateNumber?: string
    validUntil?: string
    authenticityScore?: number
    analysisReport?: DocumentAnalysis
    verificationHistory?: DocumentAnalysis[]
  }
}

export interface CategoryProfile {
  id: string
  userId: string
  category: CasteCategory
  subCategory?: string
  certificate?: CasteCertificate
  cgpa: number
  skills: string[]
  priorityScore: number
  lastUpdated: string
}

export type CasteCategory = 
  | 'General' 
  | 'OBC' 
  | 'SC' 
  | 'ST' 
  | 'EWS' 
  | 'PwD' 
  | 'Ex-Serviceman' 
  | 'Kashmiri Migrant'

export interface CategoryStore {
  profiles: CategoryProfile[]
  certificates: CasteCertificate[]
  
  // Profile management
  createProfile: (userId: string, category: CasteCategory, cgpa: number, skills: string[]) => string
  updateProfile: (profileId: string, updates: Partial<CategoryProfile>) => void
  getProfileByUserId: (userId: string) => CategoryProfile | undefined
  deleteProfile: (profileId: string) => void
  
  // Certificate management
  uploadCertificate: (userId: string, file: File) => Promise<string>
  verifyCertificate: (certificateId: string) => Promise<boolean>
  getCertificateById: (certificateId: string) => CasteCertificate | undefined
  
  // Priority calculation
  calculatePriorityScore: (category: CasteCategory, cgpa: number, skills: string[]) => number
  getRankedProfiles: () => CategoryProfile[]
  
  // Analytics
  getCategoryDistribution: () => Record<CasteCategory, number>
  getVerificationStats: () => {
    total: number
    verified: number
    pending: number
    rejected: number
  }
}

// Priority weights for different categories (lower number = higher priority)
const CATEGORY_WEIGHTS: Record<CasteCategory, number> = {
  'ST': 1,
  'SC': 2,
  'PwD': 3,
  'OBC': 4,
  'EWS': 5,
  'Ex-Serviceman': 6,
  'Kashmiri Migrant': 7,
  'General': 8
}

// Skill categories with weights
const SKILL_WEIGHTS: Record<string, number> = {
  'Python': 10,
  'Java': 9,
  'JavaScript': 8,
  'React': 8,
  'Node.js': 7,
  'Machine Learning': 10,
  'Data Science': 10,
  'AWS': 9,
  'Docker': 7,
  'Kubernetes': 8,
  'SQL': 6,
  'HTML': 4,
  'CSS': 4,
  'TypeScript': 8,
  'C++': 7,
  'C#': 7,
  'Go': 6,
  'Rust': 7,
  'Swift': 6,
  'Kotlin': 6
}

export const useCategoryStore = create<CategoryStore>()(
  persist(
    (set, get) => ({
      profiles: [],
      certificates: [],

      createProfile: (userId: string, category: CasteCategory, cgpa: number, skills: string[]) => {
        const id = `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const priorityScore = get().calculatePriorityScore(category, cgpa, skills)
        
        const newProfile: CategoryProfile = {
          id,
          userId,
          category,
          cgpa,
          skills,
          priorityScore,
          lastUpdated: new Date().toISOString()
        }
        
        set(state => ({
          profiles: [...state.profiles.filter(p => p.userId !== userId), newProfile]
        }))
        
        return id
      },

      updateProfile: (profileId: string, updates: Partial<CategoryProfile>) => {
        set(state => ({
          profiles: state.profiles.map(profile => 
            profile.id === profileId 
              ? { 
                  ...profile, 
                  ...updates, 
                  lastUpdated: new Date().toISOString(),
                  priorityScore: updates.category || updates.cgpa || updates.skills
                    ? get().calculatePriorityScore(
                        updates.category || profile.category,
                        updates.cgpa || profile.cgpa,
                        updates.skills || profile.skills
                      )
                    : profile.priorityScore
                }
              : profile
          )
        }))
      },

      getProfileByUserId: (userId: string) => {
        return get().profiles.find(profile => profile.userId === userId)
      },

      deleteProfile: (profileId: string) => {
        set(state => ({
          profiles: state.profiles.filter(profile => profile.id !== profileId)
        }))
      },

      uploadCertificate: async (userId: string, file: File) => {
        const id = `cert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        
        // Simulate file upload and processing
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        const certificate: CasteCertificate = {
          id,
          userId,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          uploadDate: new Date().toISOString(),
          isVerified: false,
          verificationStatus: 'pending'
        }
        
        set(state => ({
          certificates: [...state.certificates, certificate]
        }))
        
        // Auto-verify after upload (simulate backend processing)
        setTimeout(() => {
          get().verifyCertificate(id)
        }, 3000)
        
        return id
      },

      verifyCertificate: async (certificateId: string) => {
        const certificate = get().getCertificateById(certificateId)
        if (!certificate) {
          console.error('Certificate not found')
          return false
        }

        // Update status to processing
        set(state => ({
          certificates: state.certificates.map(cert => 
            cert.id === certificateId
              ? { ...cert, verificationStatus: 'processing' }
              : cert
          )
        }))

        try {
          // Get document verification engine
          const verificationEngine = DocumentVerificationEngine.getInstance()
          
          // Simulate file retrieval (in real app, would fetch from server)
          const mockFile = new File(['mock content'], certificate.fileName, { 
            type: certificate.fileType 
          })

          // Determine document type based on file name or user selection
          let documentType: keyof typeof AUTHENTIC_PATTERNS = 'caste_certificate'
          if (certificate.fileName.toLowerCase().includes('10th')) {
            documentType = '10th_cbse'
          } else if (certificate.fileName.toLowerCase().includes('12th')) {
            documentType = '12th_cbse'
          } else if (certificate.fileName.toLowerCase().includes('degree')) {
            documentType = 'degree'
          }

          // Perform advanced verification
          const analysis = await verificationEngine.verifyDocument(mockFile, documentType)
          
          const isValid = analysis.isAuthentic && analysis.confidence >= 70
          const verificationStatus = isValid ? 'verified' : 'rejected'

          // Update certificate with detailed analysis
          set(state => ({
            certificates: state.certificates.map(cert => 
              cert.id === certificateId
                ? {
                    ...cert,
                    isVerified: isValid,
                    verificationStatus,
                    verificationDetails: {
                      issueDate: '2023-01-15',
                      issuingAuthority: 'Government of India',
                      certificateNumber: `CERT-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
                      validUntil: '2028-01-15',
                      authenticityScore: Math.round(analysis.confidence),
                      analysisReport: analysis,
                      verificationHistory: [
                        ...(cert.verificationDetails?.verificationHistory || []),
                        analysis
                      ]
                    }
                  }
                : cert
            )
          }))

          // Log verification results
          console.log(`Document verification completed:`, {
            certificateId,
            confidence: analysis.confidence,
            isAuthentic: analysis.isAuthentic,
            riskLevel: analysis.riskLevel,
            recommendations: analysis.recommendations
          })

          return isValid
        } catch (error) {
          console.error('Verification failed:', error)
          
          // Update status to rejected on error
          set(state => ({
            certificates: state.certificates.map(cert => 
              cert.id === certificateId
                ? { 
                    ...cert, 
                    verificationStatus: 'rejected',
                    verificationDetails: {
                      ...cert.verificationDetails,
                      authenticityScore: 0,
                      analysisReport: {
                        confidence: 0,
                        isAuthentic: false,
                        riskLevel: 'critical',
                        analysisDetails: {} as any,
                        recommendations: ['Verification failed due to technical error'],
                        timestamp: new Date().toISOString()
                      }
                    }
                  }
                : cert
            )
          }))
          
          return false
        }
      },

      getCertificateById: (certificateId: string) => {
        return get().certificates.find(cert => cert.id === certificateId)
      },

      calculatePriorityScore: (category: CasteCategory, cgpa: number, skills: string[]) => {
        // Lower score = higher priority
        const categoryWeight = CATEGORY_WEIGHTS[category] || 10
        const cgpaScore = Math.max(0, 10 - cgpa) // Higher CGPA = lower score (higher priority)
        const skillScore = skills.reduce((total, skill) => {
          return total + (SKILL_WEIGHTS[skill] || 3)
        }, 0) / skills.length || 5
        
        // Weighted calculation: Category (60%), CGPA (25%), Skills (15%)
        return (categoryWeight * 0.6) + (cgpaScore * 0.25) + (skillScore * 0.15)
      },

      getRankedProfiles: () => {
        return get().profiles
          .filter(profile => {
            const certificate = get().certificates.find(cert => 
              cert.userId === profile.userId && cert.isVerified
            )
            return profile.category === 'General' || certificate
          })
          .sort((a, b) => a.priorityScore - b.priorityScore)
      },

      getCategoryDistribution: () => {
        const distribution: Record<CasteCategory, number> = {
          'General': 0,
          'OBC': 0,
          'SC': 0,
          'ST': 0,
          'EWS': 0,
          'PwD': 0,
          'Ex-Serviceman': 0,
          'Kashmiri Migrant': 0
        }
        
        get().profiles.forEach(profile => {
          distribution[profile.category]++
        })
        
        return distribution
      },

      getVerificationStats: () => {
        const certificates = get().certificates
        return {
          total: certificates.length,
          verified: certificates.filter(c => c.verificationStatus === 'verified').length,
          pending: certificates.filter(c => c.verificationStatus === 'pending').length,
          rejected: certificates.filter(c => c.verificationStatus === 'rejected').length
        }
      }
    }),
    {
      name: 'category-store',
      partialize: (state) => ({
        profiles: state.profiles,
        certificates: state.certificates
      })
    }
  )
)