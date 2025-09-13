import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

// AI Recommendation Types
interface CandidateProfile {
  id: string
  name: string
  email: string
  skills: string[]
  experience: {
    years: number
    domains: string[]
    projects: string[]
  }
  education: {
    degree: string
    field: string
    gpa?: number
    university: string
  }
  preferences: {
    locations: string[]
    industries: string[]
    roles: string[]
    workType: ('remote' | 'hybrid' | 'onsite')[]
  }
  achievements: string[]
  certifications: string[]
  languages: string[]
  availability: {
    startDate: string
    duration: string
  }
  portfolio?: {
    github?: string
    linkedin?: string
    website?: string
  }
}

interface MatchScore {
  overall: number
  breakdown: {
    skills: number
    experience: number
    education: number
    preferences: number
    availability: number
    cultural: number
  }
  confidence: number
  reasoning: string[]
}

interface AIRecommendation {
  candidateId: string
  opportunityId: string
  matchScore: MatchScore
  rank: number
  aiInsights: {
    strengths: string[]
    concerns: string[]
    recommendations: string[]
    interviewQuestions: string[]
  }
  timestamp: string
}

interface RecommendationFilters {
  minScore?: number
  maxCandidates?: number
  skillWeights?: Record<string, number>
  experienceWeight?: number
  educationWeight?: number
  preferenceWeight?: number
  availabilityWeight?: number
}

interface AIRecommendationState {
  candidates: CandidateProfile[]
  recommendations: AIRecommendation[]
  isGenerating: boolean
  
  // AI Engine Functions
  generateRecommendations: (opportunityId: string, filters?: RecommendationFilters) => Promise<AIRecommendation[]>
  calculateMatchScore: (candidate: CandidateProfile, opportunity: any) => MatchScore
  rankCandidates: (candidates: CandidateProfile[], opportunity: any, filters?: RecommendationFilters) => AIRecommendation[]
  
  // Candidate Management
  addCandidate: (candidate: CandidateProfile) => void
  updateCandidate: (id: string, updates: Partial<CandidateProfile>) => void
  
  // Recommendation Management
  getRecommendationsForOpportunity: (opportunityId: string) => AIRecommendation[]
  updateRecommendationFeedback: (recommendationId: string, feedback: 'helpful' | 'not_helpful') => void
}

// AI Scoring Algorithms
class AIMatchingEngine {
  static calculateSkillMatch(candidateSkills: string[], requiredSkills: string[]): number {
    if (requiredSkills.length === 0) return 1.0
    
    const normalizedCandidateSkills = candidateSkills.map(s => s.toLowerCase())
    const normalizedRequiredSkills = requiredSkills.map(s => s.toLowerCase())
    
    let exactMatches = 0
    let partialMatches = 0
    
    for (const required of normalizedRequiredSkills) {
      if (normalizedCandidateSkills.includes(required)) {
        exactMatches++
      } else {
        // Check for partial matches (e.g., "React" matches "React.js")
        const hasPartialMatch = normalizedCandidateSkills.some(skill => 
          skill.includes(required) || required.includes(skill)
        )
        if (hasPartialMatch) partialMatches++
      }
    }
    
    return (exactMatches + partialMatches * 0.7) / normalizedRequiredSkills.length
  }
  
  static calculateExperienceMatch(candidate: CandidateProfile, opportunity: any): number {
    const candidateYears = candidate.experience.years
    const requiredYears = opportunity.requirements?.find((r: any) => r.type === 'experience')?.minYears || 0
    
    if (candidateYears >= requiredYears) {
      return Math.min(1.0, candidateYears / Math.max(requiredYears, 1))
    }
    
    return candidateYears / Math.max(requiredYears, 1) * 0.8
  }
  
  static calculateEducationMatch(candidate: CandidateProfile, opportunity: any): number {
    const educationRequirements = opportunity.requirements?.filter((r: any) => r.type === 'education') || []
    
    if (educationRequirements.length === 0) return 1.0
    
    let score = 0.5 // Base score for having education
    
    // Check degree level match
    const degreeLevel = candidate.education.degree.toLowerCase()
    if (degreeLevel.includes('master') || degreeLevel.includes('phd')) {
      score += 0.3
    } else if (degreeLevel.includes('bachelor')) {
      score += 0.2
    }
    
    // Check field relevance
    const candidateField = candidate.education.field.toLowerCase()
    const relevantFields = ['computer science', 'engineering', 'technology', 'software']
    
    if (relevantFields.some(field => candidateField.includes(field))) {
      score += 0.3
    }
    
    return Math.min(1.0, score)
  }
  
  static calculatePreferenceMatch(candidate: CandidateProfile, opportunity: any): number {
    let score = 0
    let factors = 0
    
    // Location preference
    if (candidate.preferences.locations.length > 0) {
      const locationMatch = candidate.preferences.locations.some(loc => 
        opportunity.location.toLowerCase().includes(loc.toLowerCase())
      )
      score += locationMatch ? 1 : 0
      factors++
    }
    
    // Work type preference
    if (candidate.preferences.workType.length > 0) {
      const workTypeMatch = candidate.preferences.workType.includes(opportunity.type)
      score += workTypeMatch ? 1 : 0
      factors++
    }
    
    // Industry preference
    if (candidate.preferences.industries.length > 0) {
      const industryMatch = candidate.preferences.industries.some(industry => 
        opportunity.company.toLowerCase().includes(industry.toLowerCase()) ||
        opportunity.description.toLowerCase().includes(industry.toLowerCase())
      )
      score += industryMatch ? 1 : 0
      factors++
    }
    
    return factors > 0 ? score / factors : 0.5
  }
  
  static calculateAvailabilityMatch(candidate: CandidateProfile, opportunity: any): number {
    const candidateStart = new Date(candidate.availability.startDate)
    const opportunityStart = new Date(opportunity.startDate)
    
    const daysDifference = Math.abs(candidateStart.getTime() - opportunityStart.getTime()) / (1000 * 60 * 60 * 24)
    
    if (daysDifference <= 7) return 1.0
    if (daysDifference <= 30) return 0.8
    if (daysDifference <= 60) return 0.6
    return 0.4
  }
  
  static generateAIInsights(candidate: CandidateProfile, opportunity: any, matchScore: MatchScore): any {
    const strengths: string[] = []
    const concerns: string[] = []
    const recommendations: string[] = []
    const interviewQuestions: string[] = []
    
    // Analyze strengths
    if (matchScore.breakdown.skills > 0.8) {
      strengths.push(`Excellent skill match with ${(matchScore.breakdown.skills * 100).toFixed(0)}% compatibility`)
    }
    if (matchScore.breakdown.experience > 0.7) {
      strengths.push(`Strong relevant experience (${candidate.experience.years} years)`)
    }
    if (candidate.achievements.length > 0) {
      strengths.push(`Notable achievements: ${candidate.achievements.slice(0, 2).join(', ')}`)
    }
    
    // Identify concerns
    if (matchScore.breakdown.skills < 0.6) {
      concerns.push(`Limited skill overlap - may need additional training`)
    }
    if (matchScore.breakdown.experience < 0.5) {
      concerns.push(`Below preferred experience level`)
    }
    if (matchScore.breakdown.availability < 0.7) {
      concerns.push(`Availability timing may not align perfectly`)
    }
    
    // Generate recommendations
    if (matchScore.overall > 0.8) {
      recommendations.push(`Highly recommended candidate - schedule interview immediately`)
    } else if (matchScore.overall > 0.6) {
      recommendations.push(`Good candidate - consider for shortlist after skill assessment`)
    } else {
      recommendations.push(`Potential candidate - evaluate based on other factors`)
    }
    
    // Generate interview questions
    const topSkills = candidate.skills.slice(0, 3)
    interviewQuestions.push(`Can you walk me through your experience with ${topSkills.join(', ')}?`)
    interviewQuestions.push(`Tell me about a challenging project you've worked on recently.`)
    if (candidate.experience.projects.length > 0) {
      interviewQuestions.push(`I see you worked on ${candidate.experience.projects[0]}. What was your role and key contributions?`)
    }
    
    return { strengths, concerns, recommendations, interviewQuestions }
  }
}

export const useAIRecommendationStore = create<AIRecommendationState>()(
  devtools(
    (set, get) => ({
      candidates: [
        {
          id: '1',
          name: 'Alice Johnson',
          email: 'alice.johnson@email.com',
          skills: ['React', 'TypeScript', 'Node.js', 'Python', 'AWS'],
          experience: {
            years: 2,
            domains: ['Web Development', 'Cloud Computing'],
            projects: ['E-commerce Platform', 'Real-time Chat App', 'Data Visualization Dashboard']
          },
          education: {
            degree: 'Bachelor of Science',
            field: 'Computer Science',
            gpa: 3.8,
            university: 'Stanford University'
          },
          preferences: {
            locations: ['San Francisco', 'Remote'],
            industries: ['Technology', 'Fintech'],
            roles: ['Frontend Developer', 'Full Stack Developer'],
            workType: ['hybrid', 'remote']
          },
          achievements: ['Dean\'s List', 'Hackathon Winner 2023', 'Open Source Contributor'],
          certifications: ['AWS Cloud Practitioner', 'React Developer Certification'],
          languages: ['English', 'Spanish'],
          availability: {
            startDate: '2024-06-01',
            duration: '3 months'
          },
          portfolio: {
            github: 'https://github.com/alice-johnson',
            linkedin: 'https://linkedin.com/in/alice-johnson',
            website: 'https://alice-portfolio.com'
          }
        },
        {
          id: '2',
          name: 'Bob Chen',
          email: 'bob.chen@email.com',
          skills: ['Java', 'Spring Boot', 'MySQL', 'Docker', 'Kubernetes'],
          experience: {
            years: 1.5,
            domains: ['Backend Development', 'Microservices'],
            projects: ['Payment Processing System', 'Inventory Management API']
          },
          education: {
            degree: 'Master of Science',
            field: 'Software Engineering',
            gpa: 3.9,
            university: 'MIT'
          },
          preferences: {
            locations: ['Boston', 'New York'],
            industries: ['Technology', 'Healthcare'],
            roles: ['Backend Developer', 'Software Engineer'],
            workType: ['onsite', 'hybrid']
          },
          achievements: ['Graduate Research Assistant', 'Published Paper on Distributed Systems'],
          certifications: ['Oracle Java Certification', 'Docker Certified Associate'],
          languages: ['English', 'Mandarin'],
          availability: {
            startDate: '2024-05-15',
            duration: '4 months'
          },
          portfolio: {
            github: 'https://github.com/bob-chen',
            linkedin: 'https://linkedin.com/in/bob-chen'
          }
        }
      ],
      recommendations: [],
      isGenerating: false,
      
      generateRecommendations: async (opportunityId, filters = {}) => {
        set({ isGenerating: true })
        
        // Simulate AI processing time
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        const { candidates } = get()
        const opportunity = { 
          id: opportunityId,
          title: 'Frontend Developer Intern',
          company: 'TechCorp',
          location: 'San Francisco, CA',
          type: 'hybrid',
          startDate: '2024-06-01',
          requirements: [
            { type: 'skill', title: 'React', required: true },
            { type: 'skill', title: 'TypeScript', required: true },
            { type: 'experience', minYears: 1 }
          ]
        }
        
        const rankedCandidates = get().rankCandidates(candidates, opportunity, filters)
        
        set(state => ({
          recommendations: [...state.recommendations, ...rankedCandidates],
          isGenerating: false
        }))
        
        return rankedCandidates
      },
      
      calculateMatchScore: (candidate, opportunity) => {
        const skillScore = AIMatchingEngine.calculateSkillMatch(
          candidate.skills,
          opportunity.requirements?.filter((r: any) => r.type === 'skill').map((r: any) => r.title) || []
        )
        
        const experienceScore = AIMatchingEngine.calculateExperienceMatch(candidate, opportunity)
        const educationScore = AIMatchingEngine.calculateEducationMatch(candidate, opportunity)
        const preferenceScore = AIMatchingEngine.calculatePreferenceMatch(candidate, opportunity)
        const availabilityScore = AIMatchingEngine.calculateAvailabilityMatch(candidate, opportunity)
        const culturalScore = 0.8 // Placeholder for cultural fit analysis
        
        const weights = {
          skills: 0.35,
          experience: 0.25,
          education: 0.15,
          preferences: 0.15,
          availability: 0.05,
          cultural: 0.05
        }
        
        const overall = (
          skillScore * weights.skills +
          experienceScore * weights.experience +
          educationScore * weights.education +
          preferenceScore * weights.preferences +
          availabilityScore * weights.availability +
          culturalScore * weights.cultural
        )
        
        const confidence = Math.min(1.0, (skillScore + experienceScore) / 2 + 0.2)
        
        const reasoning = []
        if (skillScore > 0.8) reasoning.push('Excellent technical skill match')
        if (experienceScore > 0.7) reasoning.push('Strong relevant experience')
        if (preferenceScore > 0.8) reasoning.push('Perfect preference alignment')
        if (availabilityScore > 0.9) reasoning.push('Ideal availability timing')
        
        return {
          overall: Math.round(overall * 100) / 100,
          breakdown: {
            skills: Math.round(skillScore * 100) / 100,
            experience: Math.round(experienceScore * 100) / 100,
            education: Math.round(educationScore * 100) / 100,
            preferences: Math.round(preferenceScore * 100) / 100,
            availability: Math.round(availabilityScore * 100) / 100,
            cultural: Math.round(culturalScore * 100) / 100
          },
          confidence: Math.round(confidence * 100) / 100,
          reasoning
        }
      },
      
      rankCandidates: (candidates, opportunity, filters = {}) => {
        const recommendations = candidates.map((candidate, index) => {
          const matchScore = get().calculateMatchScore(candidate, opportunity)
          const aiInsights = AIMatchingEngine.generateAIInsights(candidate, opportunity, matchScore)
          
          return {
            candidateId: candidate.id,
            opportunityId: opportunity.id,
            matchScore,
            rank: index + 1,
            aiInsights,
            timestamp: new Date().toISOString()
          }
        })
        
        // Sort by match score
        recommendations.sort((a, b) => b.matchScore.overall - a.matchScore.overall)
        
        // Update ranks
        recommendations.forEach((rec, index) => {
          rec.rank = index + 1
        })
        
        // Apply filters
        let filtered = recommendations
        if (filters.minScore) {
          filtered = filtered.filter(rec => rec.matchScore.overall >= filters.minScore!)
        }
        if (filters.maxCandidates) {
          filtered = filtered.slice(0, filters.maxCandidates)
        }
        
        return filtered
      },
      
      addCandidate: (candidate) => {
        set(state => ({
          candidates: [...state.candidates, candidate]
        }))
      },
      
      updateCandidate: (id, updates) => {
        set(state => ({
          candidates: state.candidates.map(candidate => 
            candidate.id === id ? { ...candidate, ...updates } : candidate
          )
        }))
      },
      
      getRecommendationsForOpportunity: (opportunityId) => {
        return get().recommendations.filter(rec => rec.opportunityId === opportunityId)
      },
      
      updateRecommendationFeedback: (recommendationId, feedback) => {
        // In a real implementation, this would update the AI model based on feedback
        console.log(`Feedback for recommendation ${recommendationId}: ${feedback}`)
      }
    })
  )
)
