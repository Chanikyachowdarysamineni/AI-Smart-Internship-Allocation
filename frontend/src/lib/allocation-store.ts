import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

// Allocation Types
interface AllocationRule {
  id: string
  name: string
  type: 'skill_match' | 'experience' | 'preference' | 'availability' | 'diversity'
  weight: number
  enabled: boolean
  parameters: Record<string, any>
}

interface AllocationResult {
  studentId: string
  studentName: string
  internshipId: string
  internshipTitle: string
  company: string
  matchScore: number
  reasoning: string[]
  confidence: number
}

interface DryRunResult {
  id: string
  timestamp: string
  totalStudents: number
  totalInternships: number
  allocations: AllocationResult[]
  unallocatedStudents: string[]
  unfilledInternships: string[]
  overallScore: number
  rules: AllocationRule[]
  parameters: AllocationParameters
}

interface AllocationParameters {
  maxAllocationsPerStudent: number
  minMatchScore: number
  diversityWeight: number
  experienceWeight: number
  skillWeight: number
  preferenceWeight: number
}

interface Project {
  id: string
  name: string
  description: string
  company: string
  requirements: string[]
  positions: number
  duration: string
  startDate: string
  status: 'active' | 'paused' | 'completed' | 'draft'
  createdAt: string
  updatedAt: string
}

interface AllocationState {
  rules: AllocationRule[]
  parameters: AllocationParameters
  dryRunResults: DryRunResult[]
  projects: Project[]
  isRunning: boolean
  
  // Rule management
  addRule: (rule: Omit<AllocationRule, 'id'>) => void
  updateRule: (id: string, updates: Partial<AllocationRule>) => void
  deleteRule: (id: string) => void
  toggleRule: (id: string) => void
  
  // Parameter management
  updateParameters: (updates: Partial<AllocationParameters>) => void
  
  // Allocation operations
  runDryRun: () => Promise<DryRunResult>
  executeAllocation: (dryRunId: string) => Promise<void>
  
  // Project management
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void
}

export const useAllocationStore = create<AllocationState>()(
  devtools(
    persist(
      (set, get) => ({
        rules: [
          {
            id: '1',
            name: 'Skill Matching',
            type: 'skill_match',
            weight: 0.4,
            enabled: true,
            parameters: { exactMatch: true, partialWeight: 0.7 }
          },
          {
            id: '2',
            name: 'Experience Level',
            type: 'experience',
            weight: 0.25,
            enabled: true,
            parameters: { minYears: 0, maxYears: 5 }
          },
          {
            id: '3',
            name: 'Student Preferences',
            type: 'preference',
            weight: 0.2,
            enabled: true,
            parameters: { companyPreference: true, rolePreference: true }
          },
          {
            id: '4',
            name: 'Diversity & Inclusion',
            type: 'diversity',
            weight: 0.15,
            enabled: true,
            parameters: { genderBalance: true, departmentBalance: true }
          }
        ],
        
        parameters: {
          maxAllocationsPerStudent: 1,
          minMatchScore: 70,
          diversityWeight: 0.15,
          experienceWeight: 0.25,
          skillWeight: 0.4,
          preferenceWeight: 0.2
        },
        
        dryRunResults: [],
        projects: [],
        isRunning: false,
        
        addRule: (rule) => {
          const newRule: AllocationRule = {
            id: Math.random().toString(36).substring(7),
            ...rule
          }
          set(state => ({
            rules: [...state.rules, newRule]
          }))
        },
        
        updateRule: (id, updates) => {
          set(state => ({
            rules: state.rules.map(rule => 
              rule.id === id ? { ...rule, ...updates } : rule
            )
          }))
        },
        
        deleteRule: (id) => {
          set(state => ({
            rules: state.rules.filter(rule => rule.id !== id)
          }))
        },
        
        toggleRule: (id) => {
          set(state => ({
            rules: state.rules.map(rule => 
              rule.id === id ? { ...rule, enabled: !rule.enabled } : rule
            )
          }))
        },
        
        updateParameters: (updates) => {
          set(state => ({
            parameters: { ...state.parameters, ...updates }
          }))
        },
        
        runDryRun: async () => {
          set({ isRunning: true })
          
          // Simulate allocation algorithm
          await new Promise(resolve => setTimeout(resolve, 2000))
          
          const mockStudents = [
            { id: '1', name: 'John Doe', skills: ['React', 'Node.js'], experience: 2 },
            { id: '2', name: 'Jane Smith', skills: ['Python', 'ML'], experience: 1 },
            { id: '3', name: 'Mike Johnson', skills: ['Java', 'Spring'], experience: 3 },
            { id: '4', name: 'Sarah Wilson', skills: ['React', 'TypeScript'], experience: 1 }
          ]
          
          const mockInternships = [
            { id: '1', title: 'Frontend Developer', company: 'TechCorp', skills: ['React', 'TypeScript'] },
            { id: '2', title: 'ML Engineer', company: 'DataCorp', skills: ['Python', 'ML'] },
            { id: '3', title: 'Backend Developer', company: 'ServerCorp', skills: ['Java', 'Spring'] }
          ]
          
          const allocations: AllocationResult[] = [
            {
              studentId: '1',
              studentName: 'John Doe',
              internshipId: '1',
              internshipTitle: 'Frontend Developer',
              company: 'TechCorp',
              matchScore: 92,
              reasoning: ['Perfect skill match with React', 'Good experience level', 'Company preference match'],
              confidence: 0.95
            },
            {
              studentId: '2',
              studentName: 'Jane Smith',
              internshipId: '2',
              internshipTitle: 'ML Engineer',
              company: 'DataCorp',
              matchScore: 88,
              reasoning: ['Excellent ML skills', 'Python expertise', 'Growing field preference'],
              confidence: 0.92
            },
            {
              studentId: '3',
              studentName: 'Mike Johnson',
              internshipId: '3',
              internshipTitle: 'Backend Developer',
              company: 'ServerCorp',
              matchScore: 85,
              reasoning: ['Strong Java background', 'Spring framework experience', 'Senior level match'],
              confidence: 0.88
            }
          ]
          
          const result: DryRunResult = {
            id: Math.random().toString(36).substring(7),
            timestamp: new Date().toISOString(),
            totalStudents: mockStudents.length,
            totalInternships: mockInternships.length,
            allocations,
            unallocatedStudents: ['4'],
            unfilledInternships: [],
            overallScore: 88.3,
            rules: get().rules.filter(r => r.enabled),
            parameters: get().parameters
          }
          
          set(state => ({
            dryRunResults: [result, ...state.dryRunResults.slice(0, 9)],
            isRunning: false
          }))
          
          return result
        },
        
        executeAllocation: async (dryRunId) => {
          set({ isRunning: true })
          
          // Simulate execution
          await new Promise(resolve => setTimeout(resolve, 1500))
          
          // In real implementation, this would commit the allocation
          console.log(`Executing allocation for dry run: ${dryRunId}`)
          
          set({ isRunning: false })
        },
        
        addProject: (project) => {
          const newProject: Project = {
            id: Math.random().toString(36).substring(7),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...project
          }
          set(state => ({
            projects: [...state.projects, newProject]
          }))
        },
        
        updateProject: (id, updates) => {
          set(state => ({
            projects: state.projects.map(project => 
              project.id === id ? { 
                ...project, 
                ...updates, 
                updatedAt: new Date().toISOString() 
              } : project
            )
          }))
        },
        
        deleteProject: (id) => {
          set(state => ({
            projects: state.projects.filter(project => project.id !== id)
          }))
        }
      }),
      {
        name: 'allocation-storage',
      }
    )
  )
)
