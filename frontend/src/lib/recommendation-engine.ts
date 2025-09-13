import { ParsedResume } from './resume-store'
import { CategoryProfile, CasteCategory } from './category-store'

// Import the internships data from the internships page
export interface InternshipData {
  id: number
  title: string
  company: string
  location: string
  type: string
  duration: string
  stipend: string
  description: string
  requirements: string[]
  posted: string
  domain: string
  minQualification: string
  minCGPA: number
  companyType: string
  website: string
  email: string
}

export interface RecommendationScore {
  internship: InternshipData
  score: number
  matchingFactors: string[]
  skillMatch: number
  qualificationMatch: number
  domainMatch: number
  reasons: string[]
  priorityBonus?: number // New field for category-based priority
  categoryAdvantage?: string // Description of category advantage
}

export class InternshipRecommendationEngine {
  private static normalizeText(text: string): string {
    return text.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim()
  }

  private static calculateSkillMatch(resumeSkills: string[], requiredSkills: string[]): number {
    if (requiredSkills.length === 0) return 0.5 // Default score if no requirements

    const normalizedResumeSkills = resumeSkills.map(skill => this.normalizeText(skill))
    const normalizedRequiredSkills = requiredSkills.map(skill => this.normalizeText(skill))

    let matchCount = 0
    const matchedSkills: string[] = []

    for (const requiredSkill of normalizedRequiredSkills) {
      for (const resumeSkill of normalizedResumeSkills) {
        if (resumeSkill.includes(requiredSkill) || requiredSkill.includes(resumeSkill)) {
          matchCount++
          matchedSkills.push(requiredSkill)
          break
        }
      }
    }

    return matchCount / normalizedRequiredSkills.length
  }

  private static calculateQualificationMatch(resumeEducation: any[], minQualification: string): number {
    const qualificationHierarchy: { [key: string]: number } = {
      'diploma': 1,
      'b.sc': 2,
      'b.tech': 3,
      'b.des': 3,
      'bca': 3,
      'b.sc it': 3,
      'm.sc': 4,
      'm.tech': 5,
      'mca': 5,
      'm.sc it': 5,
      'mba': 5,
      'phd': 6
    }

    const minQualLevel = qualificationHierarchy[minQualification.toLowerCase()] || 0
    
    const highestResumeQual = resumeEducation.reduce((max, edu) => {
      const eduLevel = qualificationHierarchy[this.normalizeText(edu.degree)] || 0
      return Math.max(max, eduLevel)
    }, 0)

    if (highestResumeQual >= minQualLevel) return 1.0
    if (highestResumeQual === minQualLevel - 1) return 0.8
    if (highestResumeQual === minQualLevel - 2) return 0.6
    return 0.3
  }

  private static calculateDomainMatch(resumeSkills: string[], resumeExperience: any[], internshipDomain: string): number {
    const domainKeywords: { [key: string]: string[] } = {
      'machine learning': ['machine learning', 'ml', 'tensorflow', 'pytorch', 'scikit-learn', 'neural networks', 'deep learning', 'ai'],
      'web development': ['html', 'css', 'javascript', 'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask'],
      'data science': ['python', 'r', 'pandas', 'numpy', 'matplotlib', 'seaborn', 'sql', 'tableau', 'power bi', 'statistics'],
      'cybersecurity': ['security', 'penetration testing', 'ethical hacking', 'cissp', 'network security', 'cryptography'],
      'mobile app development': ['android', 'ios', 'react native', 'flutter', 'swift', 'kotlin', 'xamarin'],
      'devops': ['docker', 'kubernetes', 'jenkins', 'aws', 'azure', 'gcp', 'terraform', 'ansible'],
      'blockchain': ['blockchain', 'solidity', 'ethereum', 'web3', 'smart contracts', 'cryptocurrency'],
      'fintech': ['finance', 'banking', 'payment systems', 'financial modeling', 'risk management'],
      'edtech': ['education', 'e-learning', 'lms', 'educational technology'],
      'gaming': ['unity', 'unreal engine', 'game development', 'c#', 'game design'],
      'iot': ['iot', 'internet of things', 'embedded systems', 'sensors', 'arduino', 'raspberry pi'],
      'ar/vr': ['augmented reality', 'virtual reality', 'ar', 'vr', 'unity', 'unreal engine'],
      'robotics': ['robotics', 'control systems', 'matlab', 'ros', 'automation'],
      'aerospace': ['aerospace', 'satellite', 'space technology', 'matlab', 'simulink'],
      'networking': ['networking', 'tcp/ip', 'routing', 'switching', 'ccna', 'network protocols'],
      'quality assurance': ['testing', 'qa', 'selenium', 'testng', 'automation testing', 'manual testing'],
      'design': ['ui/ux', 'figma', 'adobe xd', 'sketch', 'photoshop', 'illustrator', 'design'],
      'research': ['research', 'publications', 'academic', 'thesis', 'papers'],
      'enterprise software': ['enterprise', 'erp', 'crm', 'java', 'spring', 'hibernate'],
      'telecommunications': ['telecom', 'networking', 'communication systems', 'wireless'],
      'e-commerce': ['e-commerce', 'online retail', 'marketplace', 'shopping cart'],
      'food tech': ['food delivery', 'restaurant', 'food technology'],
      'transportation tech': ['transportation', 'logistics', 'ride sharing', 'mobility']
    }

    const normalizedDomain = this.normalizeText(internshipDomain)
    const keywords = domainKeywords[normalizedDomain] || [normalizedDomain]

    const allResumeText = [
      ...resumeSkills.map(skill => this.normalizeText(skill)),
      ...resumeExperience.flatMap(exp => [
        this.normalizeText(exp.position || ''),
        this.normalizeText(exp.company || ''),
        this.normalizeText(exp.description || '')
      ])
    ].join(' ')

    let matchCount = 0
    for (const keyword of keywords) {
      if (allResumeText.includes(keyword)) {
        matchCount++
      }
    }

    return Math.min(matchCount / keywords.length, 1.0)
  }

  static generateRecommendations(
    resume: ParsedResume,
    internships: InternshipData[],
    maxRecommendations: number = 10
  ): RecommendationScore[] {
    const recommendations: RecommendationScore[] = []

    for (const internship of internships) {
      const skillMatch = this.calculateSkillMatch(resume.skills, internship.requirements)
      const qualificationMatch = this.calculateQualificationMatch(resume.education, internship.minQualification)
      const domainMatch = this.calculateDomainMatch(resume.skills, resume.experience, internship.domain)

      // Calculate overall score with weighted factors
      const score = (skillMatch * 0.4) + (qualificationMatch * 0.3) + (domainMatch * 0.3)

      const matchingFactors: string[] = []
      const reasons: string[] = []

      if (skillMatch > 0.6) {
        matchingFactors.push('Strong skill match')
        reasons.push(`${Math.round(skillMatch * 100)}% skill compatibility`)
      }

      if (qualificationMatch >= 1.0) {
        matchingFactors.push('Qualification requirements met')
        reasons.push('Educational background matches requirements')
      }

      if (domainMatch > 0.5) {
        matchingFactors.push('Domain expertise')
        reasons.push(`Relevant experience in ${internship.domain}`)
      }

      // Location preference (if available in resume)
      if (resume.personalInfo.location && 
          this.normalizeText(internship.location).includes(this.normalizeText(resume.personalInfo.location))) {
        matchingFactors.push('Location preference')
        reasons.push('Matches preferred location')
      }

      // Company type preference
      if (internship.companyType === 'Government') {
        reasons.push('Government organization opportunity')
      } else {
        reasons.push('Private sector opportunity')
      }

      // Add stipend information
      reasons.push(`Stipend: ${internship.stipend}`)

      recommendations.push({
        internship,
        score,
        matchingFactors,
        skillMatch,
        qualificationMatch,
        domainMatch,
        reasons
      })
    }

    // Sort by score and return top recommendations
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, maxRecommendations)
      .filter(rec => rec.score > 0.2) // Only return recommendations with reasonable scores
  }

  static generateCategoryEnhancedRecommendations(
    resume: ParsedResume,
    categoryProfile: CategoryProfile | undefined,
    internships: InternshipData[],
    maxRecommendations: number = 10
  ): RecommendationScore[] {
    // Get base recommendations
    const baseRecommendations = this.generateRecommendations(resume, internships, maxRecommendations * 2)
    
    if (!categoryProfile) {
      return baseRecommendations.slice(0, maxRecommendations)
    }

    // Enhance recommendations with category-based priority
    const enhancedRecommendations = baseRecommendations.map(rec => {
      let priorityBonus = 0
      let categoryAdvantage = ''

      // Government companies prefer reserved categories
      if (rec.internship.companyType === 'Government') {
        if (['ST', 'SC', 'OBC', 'EWS', 'PwD'].includes(categoryProfile.category)) {
          priorityBonus = 0.15
          categoryAdvantage = `Government sector reservation advantage for ${categoryProfile.category} category`
        }
      }

      // Diversity initiatives in private companies
      if (rec.internship.companyType === 'Private') {
        if (['ST', 'SC', 'PwD'].includes(categoryProfile.category)) {
          priorityBonus = 0.08
          categoryAdvantage = `Diversity initiative advantage for ${categoryProfile.category} category`
        }
      }

      // CGPA bonus for high performers
      if (categoryProfile.cgpa >= 8.5) {
        priorityBonus += 0.05
        categoryAdvantage += categoryAdvantage ? '; High CGPA advantage' : 'High CGPA advantage'
      }

      // Enhanced score with priority bonus
      const enhancedScore = Math.min(1.0, rec.score + priorityBonus)

      // Add category-specific reasons
      const enhancedReasons = [...rec.reasons]
      if (categoryAdvantage) {
        enhancedReasons.unshift(categoryAdvantage)
      }

      // Add priority ranking information
      if (categoryProfile.category !== 'General') {
        enhancedReasons.push(`Category: ${categoryProfile.category} - Priority consideration available`)
      }

      return {
        ...rec,
        score: enhancedScore,
        priorityBonus,
        categoryAdvantage: categoryAdvantage || undefined,
        reasons: enhancedReasons
      }
    })

    // Sort by enhanced score and return top recommendations
    return enhancedRecommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, maxRecommendations)
  }

  static getCategorySpecificGuidance(category: CasteCategory): {
    advantages: string[]
    tips: string[]
    recommendedCompanies: string[]
  } {
    const guidance = {
      advantages: [] as string[],
      tips: [] as string[],
      recommendedCompanies: [] as string[]
    }

    switch (category) {
      case 'ST':
        guidance.advantages = [
          '7.5% reservation in government positions',
          'Priority in tribal development programs',
          'Special consideration in CSR initiatives'
        ]
        guidance.tips = [
          'Ensure ST certificate is valid and verified',
          'Look for government internships and PSUs',
          'Consider organizations with tribal development focus'
        ]
        guidance.recommendedCompanies = ['ISRO', 'DRDO', 'BEL', 'ONGC', 'Coal India']
        break

      case 'SC':
        guidance.advantages = [
          '15% reservation in government positions',
          'Educational scholarships and support',
          'Corporate diversity programs'
        ]
        guidance.tips = [
          'Verify SC certificate regularly',
          'Apply for government schemes and internships',
          'Network with SC/ST employee groups in companies'
        ]
        guidance.recommendedCompanies = ['Indian Railways', 'SBI', 'LIC', 'NTPC', 'BHEL']
        break

      case 'OBC':
        guidance.advantages = [
          '27% reservation in government positions',
          'Largest reserved category',
          'Good representation in private sector'
        ]
        guidance.tips = [
          'Keep OBC certificate updated',
          'Check income criteria for non-creamy layer',
          'Balance government and private opportunities'
        ]
        guidance.recommendedCompanies = ['TCS', 'Infosys', 'Wipro', 'SAIL', 'IOC']
        break

      case 'EWS':
        guidance.advantages = [
          '10% reservation in government positions',
          'Income-based eligibility',
          'Relatively new category with good opportunities'
        ]
        guidance.tips = [
          'Ensure annual income is below ₹8 lakhs',
          'Renew EWS certificate annually',
          'Apply early as awareness is growing'
        ]
        guidance.recommendedCompanies = ['BSNL', 'FCI', 'Airport Authority', 'Post Office', 'Banks']
        break

      case 'PwD':
        guidance.advantages = [
          '4% horizontal reservation across all categories',
          'Accessibility support from companies',
          'Specialized employment programs'
        ]
        guidance.tips = [
          'Ensure disability certificate is current',
          'Check company accessibility policies',
          'Look for inclusive employers'
        ]
        guidance.recommendedCompanies = ['Microsoft', 'Google', 'IBM', 'Accenture', 'Government Departments']
        break

      case 'General':
        guidance.advantages = [
          'Merit-based selection',
          'No restrictions on opportunities',
          'Competitive advantage through skills'
        ]
        guidance.tips = [
          'Focus on skill development',
          'Build strong portfolio and projects',
          'Network actively in your domain'
        ]
        guidance.recommendedCompanies = ['Tech Giants', 'Startups', 'Consulting Firms', 'Financial Services']
        break

      default:
        guidance.advantages = ['Special category considerations']
        guidance.tips = ['Verify your category certificate']
        guidance.recommendedCompanies = ['Government Organizations']
    }

    return guidance
  }

  static getDetailedAnalysis(recommendation: RecommendationScore): string {
    const { internship, score, skillMatch, qualificationMatch, domainMatch } = recommendation

    return `
**${internship.title} at ${internship.company}**
- Overall Match: ${Math.round(score * 100)}%
- Skill Compatibility: ${Math.round(skillMatch * 100)}%
- Qualification Match: ${Math.round(qualificationMatch * 100)}%
- Domain Relevance: ${Math.round(domainMatch * 100)}%
- Location: ${internship.location}
- Duration: ${internship.duration}
- Stipend: ${internship.stipend}
    `.trim()
  }
}
