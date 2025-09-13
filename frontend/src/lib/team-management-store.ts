import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

// Team Management Types
interface TeamMember {
  id: string
  name: string
  email: string
  role: 'team_lead' | 'senior_member' | 'member' | 'intern'
  department: string
  skills: string[]
  joinDate: string
  avatar?: string
  status: 'active' | 'inactive' | 'on_leave'
  performance: {
    rating: number
    completedTasks: number
    ongoingTasks: number
    overdueTasks: number
    lastReviewDate: string
  }
  contact: {
    phone?: string
    linkedin?: string
    github?: string
  }
}

interface Team {
  id: string
  name: string
  description: string
  department: string
  leadId: string
  members: string[] // member IDs
  projects: string[] // project IDs
  createdDate: string
  status: 'active' | 'inactive' | 'archived'
  goals: string[]
  metrics: {
    totalMembers: number
    activeProjects: number
    completionRate: number
    averageRating: number
  }
}

interface Feedback {
  id: string
  fromUserId: string
  toUserId: string
  teamId?: string
  projectId?: string
  type: 'performance' | 'peer' | 'project' | 'general'
  category: 'strengths' | 'improvements' | 'recognition' | 'concern'
  rating?: number // 1-5 scale
  title: string
  content: string
  tags: string[]
  isAnonymous: boolean
  status: 'pending' | 'reviewed' | 'responded' | 'archived'
  createdDate: string
  reviewedDate?: string
  response?: {
    content: string
    responderId: string
    responseDate: string
  }
  visibility: 'private' | 'team' | 'public'
}

interface PerformanceMetric {
  id: string
  userId: string
  teamId: string
  period: string // e.g., "2024-Q1"
  metrics: {
    taskCompletion: number
    qualityScore: number
    collaborationScore: number
    innovationScore: number
    communicationScore: number
    overallRating: number
  }
  goals: {
    id: string
    title: string
    description: string
    status: 'not_started' | 'in_progress' | 'completed' | 'overdue'
    progress: number
    dueDate: string
  }[]
  achievements: string[]
  areasForImprovement: string[]
  reviewerId: string
  reviewDate: string
}

interface TeamActivity {
  id: string
  teamId: string
  userId: string
  type: 'member_joined' | 'member_left' | 'project_assigned' | 'feedback_given' | 'goal_completed' | 'meeting_scheduled'
  title: string
  description: string
  timestamp: string
  metadata?: Record<string, any>
}

interface TeamManagementState {
  teams: Team[]
  members: TeamMember[]
  feedback: Feedback[]
  performanceMetrics: PerformanceMetric[]
  activities: TeamActivity[]
  
  // Team Management
  createTeam: (team: Omit<Team, 'id' | 'createdDate' | 'metrics'>) => void
  updateTeam: (id: string, updates: Partial<Team>) => void
  deleteTeam: (id: string) => void
  addMemberToTeam: (teamId: string, memberId: string) => void
  removeMemberFromTeam: (teamId: string, memberId: string) => void
  
  // Member Management
  addMember: (member: Omit<TeamMember, 'id' | 'joinDate' | 'performance'>) => void
  updateMember: (id: string, updates: Partial<TeamMember>) => void
  updateMemberPerformance: (id: string, performance: Partial<TeamMember['performance']>) => void
  
  // Feedback System
  submitFeedback: (feedback: Omit<Feedback, 'id' | 'createdDate' | 'status'>) => void
  reviewFeedback: (id: string, response?: { content: string; responderId: string }) => void
  getFeedbackForUser: (userId: string) => Feedback[]
  getFeedbackByTeam: (teamId: string) => Feedback[]
  
  // Performance Tracking
  addPerformanceMetric: (metric: Omit<PerformanceMetric, 'id'>) => void
  updatePerformanceMetric: (id: string, updates: Partial<PerformanceMetric>) => void
  getPerformanceByUser: (userId: string) => PerformanceMetric[]
  
  // Analytics
  getTeamAnalytics: (teamId: string) => {
    memberCount: number
    averageRating: number
    completionRate: number
    feedbackCount: number
    recentActivities: TeamActivity[]
  }
  
  // Activity Tracking
  addActivity: (activity: Omit<TeamActivity, 'id' | 'timestamp'>) => void
  getActivitiesByTeam: (teamId: string) => TeamActivity[]
}

export const useTeamManagementStore = create<TeamManagementState>()(
  devtools(
    persist(
      (set, get) => ({
        teams: [
          {
            id: '1',
            name: 'Frontend Development Team',
            description: 'Responsible for user interface and user experience development',
            department: 'Engineering',
            leadId: '1',
            members: ['1', '2', '3'],
            projects: ['proj-1', 'proj-2'],
            createdDate: '2024-01-15',
            status: 'active',
            goals: ['Improve UI performance', 'Implement new design system', 'Reduce bug count by 30%'],
            metrics: {
              totalMembers: 3,
              activeProjects: 2,
              completionRate: 85,
              averageRating: 4.2
            }
          },
          {
            id: '2',
            name: 'Backend Development Team',
            description: 'Handles server-side development and API management',
            department: 'Engineering',
            leadId: '4',
            members: ['4', '5', '6'],
            projects: ['proj-3', 'proj-4'],
            createdDate: '2024-01-20',
            status: 'active',
            goals: ['Optimize database queries', 'Implement microservices', 'Improve API response times'],
            metrics: {
              totalMembers: 3,
              activeProjects: 2,
              completionRate: 92,
              averageRating: 4.5
            }
          }
        ],
        
        members: [
          {
            id: '1',
            name: 'Alice Johnson',
            email: 'alice.johnson@company.com',
            role: 'team_lead',
            department: 'Engineering',
            skills: ['React', 'TypeScript', 'Leadership', 'UI/UX Design'],
            joinDate: '2023-06-01',
            status: 'active',
            performance: {
              rating: 4.5,
              completedTasks: 45,
              ongoingTasks: 3,
              overdueTasks: 1,
              lastReviewDate: '2024-03-01'
            },
            contact: {
              phone: '+1-555-0101',
              linkedin: 'https://linkedin.com/in/alice-johnson',
              github: 'https://github.com/alice-johnson'
            }
          },
          {
            id: '2',
            name: 'Bob Chen',
            email: 'bob.chen@company.com',
            role: 'senior_member',
            department: 'Engineering',
            skills: ['React', 'Node.js', 'GraphQL', 'Testing'],
            joinDate: '2023-08-15',
            status: 'active',
            performance: {
              rating: 4.2,
              completedTasks: 38,
              ongoingTasks: 4,
              overdueTasks: 0,
              lastReviewDate: '2024-03-01'
            },
            contact: {
              linkedin: 'https://linkedin.com/in/bob-chen',
              github: 'https://github.com/bob-chen'
            }
          },
          {
            id: '3',
            name: 'Carol Davis',
            email: 'carol.davis@company.com',
            role: 'member',
            department: 'Engineering',
            skills: ['JavaScript', 'CSS', 'HTML', 'Vue.js'],
            joinDate: '2024-01-10',
            status: 'active',
            performance: {
              rating: 3.8,
              completedTasks: 22,
              ongoingTasks: 5,
              overdueTasks: 2,
              lastReviewDate: '2024-03-01'
            },
            contact: {
              github: 'https://github.com/carol-davis'
            }
          }
        ],
        
        feedback: [
          {
            id: '1',
            fromUserId: '1',
            toUserId: '2',
            teamId: '1',
            type: 'performance',
            category: 'recognition',
            rating: 5,
            title: 'Excellent work on the new dashboard',
            content: 'Bob did an outstanding job implementing the new dashboard features. His attention to detail and code quality were exceptional.',
            tags: ['dashboard', 'code-quality', 'attention-to-detail'],
            isAnonymous: false,
            status: 'reviewed',
            createdDate: '2024-03-15',
            reviewedDate: '2024-03-16',
            response: {
              content: 'Thank you for the feedback! I really enjoyed working on this project.',
              responderId: '2',
              responseDate: '2024-03-16'
            },
            visibility: 'team'
          },
          {
            id: '2',
            fromUserId: '2',
            toUserId: '3',
            teamId: '1',
            type: 'peer',
            category: 'improvements',
            rating: 3,
            title: 'Suggestions for better collaboration',
            content: 'Carol is doing great work, but could benefit from more frequent communication during code reviews.',
            tags: ['communication', 'code-review', 'collaboration'],
            isAnonymous: false,
            status: 'pending',
            createdDate: '2024-03-18',
            visibility: 'private'
          }
        ],
        
        performanceMetrics: [
          {
            id: '1',
            userId: '1',
            teamId: '1',
            period: '2024-Q1',
            metrics: {
              taskCompletion: 95,
              qualityScore: 92,
              collaborationScore: 88,
              innovationScore: 85,
              communicationScore: 94,
              overallRating: 4.5
            },
            goals: [
              {
                id: 'goal-1',
                title: 'Complete UI redesign project',
                description: 'Lead the team in redesigning the main application interface',
                status: 'completed',
                progress: 100,
                dueDate: '2024-03-31'
              },
              {
                id: 'goal-2',
                title: 'Mentor junior developers',
                description: 'Provide guidance and support to new team members',
                status: 'in_progress',
                progress: 75,
                dueDate: '2024-06-30'
              }
            ],
            achievements: ['Led successful UI redesign', 'Improved team productivity by 20%', 'Zero critical bugs in Q1'],
            areasForImprovement: ['Time management for multiple projects', 'Delegation skills'],
            reviewerId: 'manager-1',
            reviewDate: '2024-04-01'
          }
        ],
        
        activities: [
          {
            id: '1',
            teamId: '1',
            userId: '1',
            type: 'feedback_given',
            title: 'Feedback provided to Bob Chen',
            description: 'Performance feedback for dashboard project',
            timestamp: '2024-03-15T10:30:00Z'
          },
          {
            id: '2',
            teamId: '1',
            userId: '3',
            type: 'member_joined',
            title: 'Carol Davis joined the team',
            description: 'New member added to Frontend Development Team',
            timestamp: '2024-01-10T09:00:00Z'
          }
        ],
        
        createTeam: (teamData) => {
          const newTeam: Team = {
            ...teamData,
            id: Math.random().toString(36).substring(7),
            createdDate: new Date().toISOString(),
            metrics: {
              totalMembers: teamData.members.length,
              activeProjects: teamData.projects.length,
              completionRate: 0,
              averageRating: 0
            }
          }
          
          set(state => ({
            teams: [...state.teams, newTeam],
            activities: [...state.activities, {
              id: Math.random().toString(36).substring(7),
              teamId: newTeam.id,
              userId: teamData.leadId,
              type: 'member_joined',
              title: `Team "${newTeam.name}" created`,
              description: `New team created in ${newTeam.department} department`,
              timestamp: new Date().toISOString()
            }]
          }))
        },
        
        updateTeam: (id, updates) => {
          set(state => ({
            teams: state.teams.map(team => 
              team.id === id ? { ...team, ...updates } : team
            )
          }))
        },
        
        deleteTeam: (id) => {
          set(state => ({
            teams: state.teams.filter(team => team.id !== id)
          }))
        },
        
        addMemberToTeam: (teamId, memberId) => {
          set(state => ({
            teams: state.teams.map(team => 
              team.id === teamId 
                ? { 
                    ...team, 
                    members: [...team.members, memberId],
                    metrics: { ...team.metrics, totalMembers: team.members.length + 1 }
                  }
                : team
            ),
            activities: [...state.activities, {
              id: Math.random().toString(36).substring(7),
              teamId,
              userId: memberId,
              type: 'member_joined',
              title: 'New member joined team',
              description: 'Team member added',
              timestamp: new Date().toISOString()
            }]
          }))
        },
        
        removeMemberFromTeam: (teamId, memberId) => {
          set(state => ({
            teams: state.teams.map(team => 
              team.id === teamId 
                ? { 
                    ...team, 
                    members: team.members.filter(id => id !== memberId),
                    metrics: { ...team.metrics, totalMembers: team.members.length - 1 }
                  }
                : team
            ),
            activities: [...state.activities, {
              id: Math.random().toString(36).substring(7),
              teamId,
              userId: memberId,
              type: 'member_left',
              title: 'Member left team',
              description: 'Team member removed',
              timestamp: new Date().toISOString()
            }]
          }))
        },
        
        addMember: (memberData) => {
          const newMember: TeamMember = {
            ...memberData,
            id: Math.random().toString(36).substring(7),
            joinDate: new Date().toISOString(),
            performance: {
              rating: 0,
              completedTasks: 0,
              ongoingTasks: 0,
              overdueTasks: 0,
              lastReviewDate: new Date().toISOString()
            }
          }
          
          set(state => ({
            members: [...state.members, newMember]
          }))
        },
        
        updateMember: (id, updates) => {
          set(state => ({
            members: state.members.map(member => 
              member.id === id ? { ...member, ...updates } : member
            )
          }))
        },
        
        updateMemberPerformance: (id, performance) => {
          set(state => ({
            members: state.members.map(member => 
              member.id === id 
                ? { ...member, performance: { ...member.performance, ...performance } }
                : member
            )
          }))
        },
        
        submitFeedback: (feedbackData) => {
          const newFeedback: Feedback = {
            ...feedbackData,
            id: Math.random().toString(36).substring(7),
            createdDate: new Date().toISOString(),
            status: 'pending'
          }
          
          set(state => ({
            feedback: [...state.feedback, newFeedback],
            activities: [...state.activities, {
              id: Math.random().toString(36).substring(7),
              teamId: feedbackData.teamId || '',
              userId: feedbackData.fromUserId,
              type: 'feedback_given',
              title: 'Feedback submitted',
              description: `Feedback: ${feedbackData.title}`,
              timestamp: new Date().toISOString()
            }]
          }))
        },
        
        reviewFeedback: (id, response) => {
          set(state => ({
            feedback: state.feedback.map(feedback => 
              feedback.id === id 
                ? { 
                    ...feedback, 
                    status: response ? 'responded' : 'reviewed',
                    reviewedDate: new Date().toISOString(),
                    response: response ? {
                      ...response,
                      responseDate: new Date().toISOString()
                    } : undefined
                  }
                : feedback
            )
          }))
        },
        
        getFeedbackForUser: (userId) => {
          return get().feedback.filter(feedback => 
            feedback.toUserId === userId || feedback.fromUserId === userId
          )
        },
        
        getFeedbackByTeam: (teamId) => {
          return get().feedback.filter(feedback => feedback.teamId === teamId)
        },
        
        addPerformanceMetric: (metricData) => {
          const newMetric: PerformanceMetric = {
            ...metricData,
            id: Math.random().toString(36).substring(7)
          }
          
          set(state => ({
            performanceMetrics: [...state.performanceMetrics, newMetric]
          }))
        },
        
        updatePerformanceMetric: (id, updates) => {
          set(state => ({
            performanceMetrics: state.performanceMetrics.map(metric => 
              metric.id === id ? { ...metric, ...updates } : metric
            )
          }))
        },
        
        getPerformanceByUser: (userId) => {
          return get().performanceMetrics.filter(metric => metric.userId === userId)
        },
        
        getTeamAnalytics: (teamId) => {
          const state = get()
          const team = state.teams.find(t => t.id === teamId)
          const teamFeedback = state.feedback.filter(f => f.teamId === teamId)
          const teamActivities = state.activities.filter(a => a.teamId === teamId)
          
          return {
            memberCount: team?.members.length || 0,
            averageRating: team?.metrics.averageRating || 0,
            completionRate: team?.metrics.completionRate || 0,
            feedbackCount: teamFeedback.length,
            recentActivities: teamActivities.slice(-10)
          }
        },
        
        addActivity: (activityData) => {
          const newActivity: TeamActivity = {
            ...activityData,
            id: Math.random().toString(36).substring(7),
            timestamp: new Date().toISOString()
          }
          
          set(state => ({
            activities: [...state.activities, newActivity]
          }))
        },
        
        getActivitiesByTeam: (teamId) => {
          return get().activities.filter(activity => activity.teamId === teamId)
        }
      }),
      {
        name: 'team-management-storage',
        partialize: (state) => ({
          teams: state.teams,
          members: state.members,
          feedback: state.feedback,
          performanceMetrics: state.performanceMetrics,
          activities: state.activities
        })
      }
    )
  )
)
