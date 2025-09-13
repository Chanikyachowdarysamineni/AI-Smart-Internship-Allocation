import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

// Opportunity Types
interface OpportunityRequirement {
  id: string
  type: 'skill' | 'experience' | 'education' | 'certification' | 'other'
  title: string
  description: string
  required: boolean
  weight: number
}

interface OpportunityBenefit {
  id: string
  type: 'monetary' | 'learning' | 'networking' | 'certification' | 'other'
  title: string
  description: string
}

interface Opportunity {
  id: string
  title: string
  description: string
  company: string
  department: string
  location: string
  type: 'remote' | 'hybrid' | 'onsite'
  duration: string
  startDate: string
  endDate: string
  applicationDeadline: string
  positions: number
  filledPositions: number
  status: 'draft' | 'published' | 'closed' | 'cancelled'
  requirements: OpportunityRequirement[]
  benefits: OpportunityBenefit[]
  responsibilities: string[]
  qualifications: string[]
  tags: string[]
  salary?: {
    min: number
    max: number
    currency: string
    period: 'hourly' | 'monthly' | 'total'
  }
  createdBy: string
  createdAt: string
  updatedAt: string
  publishedAt?: string
  applications: OpportunityApplication[]
}

interface OpportunityApplication {
  id: string
  opportunityId: string
  studentId: string
  studentName: string
  studentEmail: string
  appliedAt: string
  status: 'pending' | 'reviewing' | 'shortlisted' | 'interviewed' | 'accepted' | 'rejected'
  matchScore: number
  coverLetter?: string
  resumeUrl?: string
  notes: string[]
  reviewedBy?: string
  reviewedAt?: string
}

interface OpportunityFilters {
  status?: string
  company?: string
  type?: string
  location?: string
  dateRange?: {
    start: string
    end: string
  }
  searchQuery?: string
}

interface OpportunityState {
  opportunities: Opportunity[]
  applications: OpportunityApplication[]
  filters: OpportunityFilters
  isLoading: boolean
  
  // Opportunity management
  createOpportunity: (opportunity: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt' | 'applications' | 'filledPositions'>) => void
  updateOpportunity: (id: string, updates: Partial<Opportunity>) => void
  deleteOpportunity: (id: string) => void
  publishOpportunity: (id: string) => void
  closeOpportunity: (id: string) => void
  
  // Application management
  getApplicationsForOpportunity: (opportunityId: string) => OpportunityApplication[]
  updateApplicationStatus: (applicationId: string, status: OpportunityApplication['status'], notes?: string) => void
  addApplicationNote: (applicationId: string, note: string) => void
  
  // Filtering and search
  setFilters: (filters: Partial<OpportunityFilters>) => void
  getFilteredOpportunities: () => Opportunity[]
  
  // Analytics
  getOpportunityStats: () => {
    total: number
    published: number
    draft: number
    closed: number
    totalApplications: number
    averageApplicationsPerOpportunity: number
  }
}

export const useOpportunityStore = create<OpportunityState>()(
  devtools(
    persist(
      (set, get) => ({
        opportunities: [
          {
            id: '1',
            title: 'Frontend Developer Intern',
            description: 'Join our dynamic frontend team to build cutting-edge web applications using React, TypeScript, and modern web technologies.',
            company: 'TechCorp',
            department: 'Engineering',
            location: 'San Francisco, CA',
            type: 'hybrid',
            duration: '3 months',
            startDate: '2024-06-01',
            endDate: '2024-08-31',
            applicationDeadline: '2024-05-15',
            positions: 3,
            filledPositions: 1,
            status: 'published',
            requirements: [
              {
                id: '1',
                type: 'skill',
                title: 'React.js',
                description: 'Proficiency in React.js and component-based architecture',
                required: true,
                weight: 0.4
              },
              {
                id: '2',
                type: 'skill',
                title: 'TypeScript',
                description: 'Experience with TypeScript for type-safe development',
                required: true,
                weight: 0.3
              },
              {
                id: '3',
                type: 'experience',
                title: 'Web Development',
                description: 'At least 6 months of web development experience',
                required: false,
                weight: 0.3
              }
            ],
            benefits: [
              {
                id: '1',
                type: 'monetary',
                title: 'Competitive Stipend',
                description: '$2000/month stipend'
              },
              {
                id: '2',
                type: 'learning',
                title: 'Mentorship Program',
                description: '1-on-1 mentorship with senior developers'
              }
            ],
            responsibilities: [
              'Develop responsive web interfaces using React.js',
              'Collaborate with design team to implement UI/UX designs',
              'Write clean, maintainable, and well-documented code',
              'Participate in code reviews and team meetings'
            ],
            qualifications: [
              'Currently pursuing or recently completed degree in Computer Science or related field',
              'Strong understanding of HTML, CSS, and JavaScript',
              'Experience with version control systems (Git)',
              'Good communication and teamwork skills'
            ],
            tags: ['frontend', 'react', 'typescript', 'web-development'],
            salary: {
              min: 2000,
              max: 2500,
              currency: 'USD',
              period: 'monthly'
            },
            createdBy: 'pm1',
            createdAt: '2024-01-15T10:00:00Z',
            updatedAt: '2024-01-20T14:30:00Z',
            publishedAt: '2024-01-20T14:30:00Z',
            applications: []
          }
        ],
        applications: [
          {
            id: '1',
            opportunityId: '1',
            studentId: 'student1',
            studentName: 'John Doe',
            studentEmail: 'john.doe@email.com',
            appliedAt: '2024-01-25T09:15:00Z',
            status: 'reviewing',
            matchScore: 85,
            coverLetter: 'I am very interested in this frontend developer position...',
            notes: ['Strong React background', 'Good portfolio projects'],
            reviewedBy: 'pm1',
            reviewedAt: '2024-01-26T11:00:00Z'
          }
        ],
        filters: {},
        isLoading: false,
        
        createOpportunity: (opportunityData) => {
          const newOpportunity: Opportunity = {
            id: Math.random().toString(36).substring(7),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            applications: [],
            filledPositions: 0,
            ...opportunityData
          }
          set(state => ({
            opportunities: [...state.opportunities, newOpportunity]
          }))
        },
        
        updateOpportunity: (id, updates) => {
          set(state => ({
            opportunities: state.opportunities.map(opp => 
              opp.id === id ? { 
                ...opp, 
                ...updates, 
                updatedAt: new Date().toISOString() 
              } : opp
            )
          }))
        },
        
        deleteOpportunity: (id) => {
          set(state => ({
            opportunities: state.opportunities.filter(opp => opp.id !== id),
            applications: state.applications.filter(app => app.opportunityId !== id)
          }))
        },
        
        publishOpportunity: (id) => {
          set(state => ({
            opportunities: state.opportunities.map(opp => 
              opp.id === id ? { 
                ...opp, 
                status: 'published' as const,
                publishedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString() 
              } : opp
            )
          }))
        },
        
        closeOpportunity: (id) => {
          set(state => ({
            opportunities: state.opportunities.map(opp => 
              opp.id === id ? { 
                ...opp, 
                status: 'closed' as const,
                updatedAt: new Date().toISOString() 
              } : opp
            )
          }))
        },
        
        getApplicationsForOpportunity: (opportunityId) => {
          return get().applications.filter(app => app.opportunityId === opportunityId)
        },
        
        updateApplicationStatus: (applicationId, status, notes) => {
          set(state => ({
            applications: state.applications.map(app => 
              app.id === applicationId ? { 
                ...app, 
                status,
                notes: notes ? [...app.notes, notes] : app.notes,
                reviewedAt: new Date().toISOString()
              } : app
            )
          }))
        },
        
        addApplicationNote: (applicationId, note) => {
          set(state => ({
            applications: state.applications.map(app => 
              app.id === applicationId ? { 
                ...app, 
                notes: [...app.notes, note]
              } : app
            )
          }))
        },
        
        setFilters: (newFilters) => {
          set(state => ({
            filters: { ...state.filters, ...newFilters }
          }))
        },
        
        getFilteredOpportunities: () => {
          const { opportunities, filters } = get()
          let filtered = [...opportunities]
          
          if (filters.status) {
            filtered = filtered.filter(opp => opp.status === filters.status)
          }
          
          if (filters.company) {
            filtered = filtered.filter(opp => opp.company.toLowerCase().includes(filters.company!.toLowerCase()))
          }
          
          if (filters.type) {
            filtered = filtered.filter(opp => opp.type === filters.type)
          }
          
          if (filters.location) {
            filtered = filtered.filter(opp => opp.location.toLowerCase().includes(filters.location!.toLowerCase()))
          }
          
          if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase()
            filtered = filtered.filter(opp => 
              opp.title.toLowerCase().includes(query) ||
              opp.description.toLowerCase().includes(query) ||
              opp.company.toLowerCase().includes(query) ||
              opp.tags.some(tag => tag.toLowerCase().includes(query))
            )
          }
          
          if (filters.dateRange) {
            const startDate = new Date(filters.dateRange.start)
            const endDate = new Date(filters.dateRange.end)
            filtered = filtered.filter(opp => {
              const oppStart = new Date(opp.startDate)
              return oppStart >= startDate && oppStart <= endDate
            })
          }
          
          return filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        },
        
        getOpportunityStats: () => {
          const { opportunities, applications } = get()
          return {
            total: opportunities.length,
            published: opportunities.filter(opp => opp.status === 'published').length,
            draft: opportunities.filter(opp => opp.status === 'draft').length,
            closed: opportunities.filter(opp => opp.status === 'closed').length,
            totalApplications: applications.length,
            averageApplicationsPerOpportunity: opportunities.length > 0 ? applications.length / opportunities.length : 0
          }
        }
      }),
      {
        name: 'opportunity-storage',
      }
    )
  )
)
