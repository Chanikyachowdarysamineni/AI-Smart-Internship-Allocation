import { CategoryProfile, CasteCategory } from './category-store'
import { InternshipData, RecommendationScore } from './recommendation-engine'

export interface PriorityAllocation {
  internshipId: number
  allocatedCandidates: {
    profile: CategoryProfile
    rank: number
    allocationReason: string
  }[]
  categoryWiseAllocation: Record<CasteCategory, number>
  totalSeats: number
  reservedSeats: Record<CasteCategory, number>
  generalSeats: number
}

export interface AllocationCriteria {
  internshipId: number
  totalSeats: number
  reservationPolicy: Record<CasteCategory, number> // Percentage allocation
  minimumCGPA: number
  requiredSkills: string[]
  companyPreferences?: {
    categoryPreference?: CasteCategory[]
    cgpaWeight: number
    skillWeight: number
    diversityBonus: number
  }
}

export class PriorityAllocationEngine {
  private static readonly DEFAULT_RESERVATION_POLICY: Record<CasteCategory, number> = {
    'ST': 7.5,
    'SC': 15,
    'OBC': 27,
    'EWS': 10,
    'PwD': 4,
    'Ex-Serviceman': 5,
    'Kashmiri Migrant': 2,
    'General': 29.5
  }

  static calculateSeatAllocation(
    totalSeats: number, 
    reservationPolicy: Record<CasteCategory, number> = this.DEFAULT_RESERVATION_POLICY
  ): Record<CasteCategory, number> {
    const allocation: Record<CasteCategory, number> = {} as Record<CasteCategory, number>
    
    Object.entries(reservationPolicy).forEach(([category, percentage]) => {
      allocation[category as CasteCategory] = Math.floor((percentage / 100) * totalSeats)
    })
    
    // Ensure total doesn't exceed available seats
    const allocatedSeats = Object.values(allocation).reduce((sum, seats) => sum + seats, 0)
    if (allocatedSeats < totalSeats) {
      allocation['General'] += (totalSeats - allocatedSeats)
    }
    
    return allocation
  }

  static allocateInternshipSeats(
    criteria: AllocationCriteria,
    eligibleProfiles: CategoryProfile[]
  ): PriorityAllocation {
    const { internshipId, totalSeats, reservationPolicy, minimumCGPA, requiredSkills, companyPreferences } = criteria
    
    // Calculate seat allocation per category
    const reservedSeats = this.calculateSeatAllocation(totalSeats, reservationPolicy)
    
    // Filter eligible candidates
    const eligibleCandidates = eligibleProfiles
      .filter(profile => {
        // CGPA check
        if (profile.cgpa < minimumCGPA) return false
        
        // Required skills check
        const hasRequiredSkills = requiredSkills.some(skill => 
          profile.skills.some(userSkill => 
            userSkill.toLowerCase().includes(skill.toLowerCase())
          )
        )
        if (requiredSkills.length > 0 && !hasRequiredSkills) return false
        
        return true
      })
      .map(profile => ({
        ...profile,
        // Recalculate priority score with company preferences
        priorityScore: this.calculateCompanySpecificScore(profile, companyPreferences)
      }))
      .sort((a, b) => a.priorityScore - b.priorityScore) // Lower score = higher priority

    // Allocate by category
    const allocatedCandidates: { profile: CategoryProfile; rank: number; allocationReason: string }[] = []
    const categoryWiseAllocation: Record<CasteCategory, number> = {} as Record<CasteCategory, number>
    
    // Initialize category allocation counts
    Object.keys(reservedSeats).forEach(category => {
      categoryWiseAllocation[category as CasteCategory] = 0
    })

    // Priority allocation process
    let overallRank = 1
    
    // First, allocate reserved seats for each category
    Object.entries(reservedSeats).forEach(([category, seats]) => {
      const categoryType = category as CasteCategory
      if (seats > 0 && categoryType !== 'General') {
        const categoryCandidates = eligibleCandidates
          .filter(profile => profile.category === categoryType)
          .slice(0, seats)
        
        categoryCandidates.forEach(profile => {
          allocatedCandidates.push({
            profile,
            rank: overallRank++,
            allocationReason: `Reserved seat for ${categoryType} category`
          })
          categoryWiseAllocation[categoryType]++
        })
      }
    })

    // Fill remaining seats with general pool (merit-based)
    const remainingSeats = totalSeats - allocatedCandidates.length
    const unallocatedCandidates = eligibleCandidates
      .filter(profile => !allocatedCandidates.some(allocated => allocated.profile.id === profile.id))
      .slice(0, remainingSeats)
    
    unallocatedCandidates.forEach(profile => {
      allocatedCandidates.push({
        profile,
        rank: overallRank++,
        allocationReason: profile.category === 'General' 
          ? 'General merit-based allocation'
          : `Merit-based allocation (remaining seats)`
      })
      categoryWiseAllocation[profile.category]++
    })

    return {
      internshipId,
      allocatedCandidates,
      categoryWiseAllocation,
      totalSeats,
      reservedSeats,
      generalSeats: reservedSeats['General']
    }
  }

  private static calculateCompanySpecificScore(
    profile: CategoryProfile,
    companyPreferences?: AllocationCriteria['companyPreferences']
  ): number {
    if (!companyPreferences) {
      return profile.priorityScore
    }

    const { cgpaWeight, skillWeight, diversityBonus, categoryPreference } = companyPreferences
    
    // Base priority score
    let score = profile.priorityScore
    
    // Apply company-specific weights
    const cgpaBonus = (profile.cgpa - 6) * cgpaWeight // Bonus for CGPA above 6
    const skillBonus = profile.skills.length * skillWeight // Bonus for more skills
    
    // Diversity bonus for underrepresented categories
    const diversityCategories: CasteCategory[] = ['ST', 'SC', 'PwD']
    const diversityBonusAmount = diversityCategories.includes(profile.category) ? diversityBonus : 0
    
    // Category preference bonus
    const categoryBonusAmount = categoryPreference?.includes(profile.category) ? 0.5 : 0
    
    // Lower score = higher priority
    score = score - cgpaBonus - skillBonus - diversityBonusAmount - categoryBonusAmount
    
    return Math.max(0, score) // Ensure non-negative
  }

  static generateAllocationReport(allocations: PriorityAllocation[]): {
    totalAllocations: number
    categoryWiseStats: Record<CasteCategory, {
      allocated: number
      percentage: number
      averageCGPA: number
    }>
    diversityIndex: number
    recommendedImprovements: string[]
  } {
    const totalAllocations = allocations.reduce((sum, allocation) => 
      sum + allocation.allocatedCandidates.length, 0
    )
    
    const categoryWiseStats: Record<CasteCategory, { allocated: number; percentage: number; averageCGPA: number }> = {} as any
    
    // Initialize stats
    Object.values(['General', 'OBC', 'SC', 'ST', 'EWS', 'PwD', 'Ex-Serviceman', 'Kashmiri Migrant']).forEach(category => {
      categoryWiseStats[category as CasteCategory] = {
        allocated: 0,
        percentage: 0,
        averageCGPA: 0
      }
    })
    
    // Calculate statistics
    const cgpaSum: Record<CasteCategory, number> = {} as Record<CasteCategory, number>
    const cgpaCount: Record<CasteCategory, number> = {} as Record<CasteCategory, number>
    
    Object.keys(categoryWiseStats).forEach(category => {
      cgpaSum[category as CasteCategory] = 0
      cgpaCount[category as CasteCategory] = 0
    })
    
    allocations.forEach(allocation => {
      allocation.allocatedCandidates.forEach(({ profile }) => {
        categoryWiseStats[profile.category].allocated++
        cgpaSum[profile.category] += profile.cgpa
        cgpaCount[profile.category]++
      })
    })
    
    // Calculate percentages and averages
    Object.keys(categoryWiseStats).forEach(category => {
      const categoryType = category as CasteCategory
      categoryWiseStats[categoryType].percentage = 
        totalAllocations > 0 ? (categoryWiseStats[categoryType].allocated / totalAllocations) * 100 : 0
      categoryWiseStats[categoryType].averageCGPA = 
        cgpaCount[categoryType] > 0 ? cgpaSum[categoryType] / cgpaCount[categoryType] : 0
    })
    
    // Calculate diversity index (Shannon diversity)
    const diversityIndex = Object.values(categoryWiseStats)
      .map(stat => stat.percentage / 100)
      .filter(p => p > 0)
      .reduce((entropy, p) => entropy - p * Math.log2(p), 0)
    
    // Generate recommendations
    const recommendedImprovements: string[] = []
    
    if (categoryWiseStats['ST'].percentage < 7) {
      recommendedImprovements.push('Increase outreach to Scheduled Tribe communities')
    }
    if (categoryWiseStats['SC'].percentage < 14) {
      recommendedImprovements.push('Strengthen recruitment from Scheduled Caste candidates')
    }
    if (categoryWiseStats['PwD'].percentage < 3) {
      recommendedImprovements.push('Improve accessibility and inclusion for Persons with Disabilities')
    }
    if (diversityIndex < 2) {
      recommendedImprovements.push('Focus on improving overall diversity across categories')
    }
    
    return {
      totalAllocations,
      categoryWiseStats,
      diversityIndex,
      recommendedImprovements
    }
  }

  static getPriorityQueue(profiles: CategoryProfile[]): CategoryProfile[] {
    return profiles
      .sort((a, b) => a.priorityScore - b.priorityScore)
      .map((profile, index) => ({
        ...profile,
        rank: index + 1
      }))
  }

  static simulateAllocationProcess(
    internships: InternshipData[],
    profiles: CategoryProfile[]
  ): {
    allocations: PriorityAllocation[]
    summary: ReturnType<typeof PriorityAllocationEngine.generateAllocationReport>
  } {
    const allocations: PriorityAllocation[] = []
    
    internships.forEach(internship => {
      const criteria: AllocationCriteria = {
        internshipId: internship.id,
        totalSeats: 20, // Default seats per internship
        reservationPolicy: this.DEFAULT_RESERVATION_POLICY,
        minimumCGPA: internship.minCGPA || 6.0,
        requiredSkills: internship.requirements || [],
        companyPreferences: {
          cgpaWeight: 0.3,
          skillWeight: 0.2,
          diversityBonus: 0.5,
          categoryPreference: internship.companyType === 'Government' 
            ? ['ST', 'SC', 'OBC'] 
            : ['General', 'EWS']
        }
      }
      
      const allocation = this.allocateInternshipSeats(criteria, profiles)
      allocations.push(allocation)
    })
    
    const summary = this.generateAllocationReport(allocations)
    
    return { allocations, summary }
  }
}