'use client'

import { useEffect } from 'react'
import { useNotificationStore } from '@/lib/notification-store'
import { useAuthStore } from '@/lib/store'
import { useCategoryStore } from '@/lib/category-store'

// Mock internship data - in a real app, this would come from your API
const MOCK_INTERNSHIPS = [
  {
    id: Date.now() + 1,
    title: 'Frontend Developer Intern',
    company: 'Tech Innovation Labs',
    location: 'Bangalore',
    type: 'Remote',
    duration: '6 months',
    stipend: 'INR 45,000',
    description: 'Work on cutting-edge web applications using React and TypeScript.',
    requirements: ['React', 'JavaScript', 'TypeScript', 'CSS'],
    posted: 'Just now',
    domain: 'Web Development',
    minQualification: 'B.Tech',
    minCGPA: 7.5,
    companyType: 'Private',
    website: 'https://www.techinnovationlabs.com',
    email: 'careers@techinnovationlabs.com'
  },
  {
    id: Date.now() + 2,
    title: 'Data Science Intern',
    company: 'AI Research Institute',
    location: 'Hyderabad',
    type: 'Hybrid',
    duration: '5 months',
    stipend: 'INR 50,000',
    description: 'Develop machine learning models for healthcare applications.',
    requirements: ['Python', 'Machine Learning', 'TensorFlow', 'Pandas'],
    posted: 'Just now',
    domain: 'Machine Learning',
    minQualification: 'M.Tech',
    minCGPA: 8.0,
    companyType: 'Government',
    website: 'https://www.airesearchinstitute.gov.in',
    email: 'internships@airesearchinstitute.gov.in'
  },
  {
    id: Date.now() + 3,
    title: 'Cybersecurity Analyst Intern',
    company: 'SecureNet Solutions',
    location: 'Mumbai',
    type: 'On-site',
    duration: '4 months',
    stipend: 'INR 35,000',
    description: 'Learn about network security and threat analysis.',
    requirements: ['Network Security', 'Python', 'Linux', 'Ethical Hacking'],
    posted: 'Just now',
    domain: 'Cybersecurity',
    minQualification: 'B.Tech',
    minCGPA: 7.0,
    companyType: 'Private',
    website: 'https://www.securenetsolutions.com',
    email: 'hr@securenetsolutions.com'
  }
]

export default function InternshipNotificationService() {
  const { user } = useAuthStore()
  const { createNewInternshipNotification, createRecommendationNotification, createDeadlineNotification } = useNotificationStore()
  const { getProfileByUserId } = useCategoryStore()

  useEffect(() => {
    if (!user) return

    // Simulate new internship notifications
    const checkForNewInternships = () => {
      const userProfile = getProfileByUserId(user.id)
      
      // Simulate finding relevant internships based on user skills and category
      const relevantInternships = MOCK_INTERNSHIPS.filter(internship => {
        if (userProfile) {
          // Check if user has relevant skills
          const hasRelevantSkills = internship.requirements.some(req => 
            userProfile.skills.some(skill => 
              skill.toLowerCase().includes(req.toLowerCase())
            )
          )
          
          // Check CGPA requirement
          const meetsGPA = userProfile.cgpa >= internship.minCGPA
          
          // Check company preference based on category
          const companyMatches = internship.companyType === 'Government' && 
            ['ST', 'SC', 'OBC', 'EWS', 'PwD'].includes(userProfile.category) ||
            internship.companyType === 'Private'
          
          return hasRelevantSkills && meetsGPA && companyMatches
        }
        return true // Show all internships if no profile
      })

      // Send notifications for relevant internships
      relevantInternships.forEach((internship, index) => {
        setTimeout(() => {
          createNewInternshipNotification(
            user.id,
            internship.title,
            internship.company,
            internship.id
          )
        }, index * 2000) // Stagger notifications
      })

      // Send recommendation notification if we found relevant internships
      if (relevantInternships.length > 0) {
        setTimeout(() => {
          createRecommendationNotification(user.id, relevantInternships.length)
        }, relevantInternships.length * 2000 + 1000)
      }
    }

    // Simulate deadline reminders
    const checkDeadlines = () => {
      const upcomingDeadlines = [
        {
          internshipId: 1,
          title: 'Software Engineer Intern at Google',
          deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days from now
        },
        {
          internshipId: 2,
          title: 'Data Scientist Intern at Microsoft',
          deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString() // 1 day from now
        }
      ]

      upcomingDeadlines.forEach((deadline, index) => {
        setTimeout(() => {
          createDeadlineNotification(
            user.id,
            deadline.title,
            deadline.deadline,
            deadline.internshipId
          )
        }, index * 3000)
      })
    }

    // Simulate application status updates
    const simulateStatusUpdates = () => {
      const statusUpdates = [
        {
          internshipTitle: 'Frontend Developer at TechCorp',
          company: 'TechCorp',
          status: 'under_review' as const,
          applicationId: 'app_123'
        },
        {
          internshipTitle: 'Backend Developer at StartupXYZ',
          company: 'StartupXYZ',
          status: 'shortlisted' as const,
          applicationId: 'app_456'
        }
      ]

      statusUpdates.forEach((update, index) => {
        setTimeout(() => {
          import('@/lib/notification-store').then(({ useNotificationStore }) => {
            const { createApplicationNotification } = useNotificationStore.getState()
            createApplicationNotification(
              user.id,
              update.internshipTitle,
              update.company,
              update.status,
              update.applicationId
            )
          })
        }, index * 4000)
      })
    }

    // Initial delay before starting notifications
    const initialDelay = 5000 // 5 seconds after component mounts

    // Schedule different types of notifications
    const timeouts = [
      setTimeout(checkForNewInternships, initialDelay),
      setTimeout(checkDeadlines, initialDelay + 10000),
      setTimeout(simulateStatusUpdates, initialDelay + 15000)
    ]

    // Set up periodic checks (in a real app, this would be handled by websockets or server-sent events)
    const intervals = [
      setInterval(checkForNewInternships, 30000), // Check every 30 seconds
      setInterval(checkDeadlines, 60000), // Check every minute
      setInterval(simulateStatusUpdates, 45000) // Check every 45 seconds
    ]

    return () => {
      timeouts.forEach(clearTimeout)
      intervals.forEach(clearInterval)
    }
  }, [user, createNewInternshipNotification, createRecommendationNotification, createDeadlineNotification, getProfileByUserId])

  // This component doesn't render anything
  return null
}

// Utility function to check if user should receive internship notifications
export const shouldReceiveInternshipNotification = (
  userSkills: string[],
  userCGPA: number,
  userCategory: string,
  internshipRequirements: string[],
  internshipMinCGPA: number,
  internshipCompanyType: string
): boolean => {
  // Check skill match
  const skillMatch = internshipRequirements.some(req => 
    userSkills.some(skill => 
      skill.toLowerCase().includes(req.toLowerCase()) ||
      req.toLowerCase().includes(skill.toLowerCase())
    )
  )

  // Check CGPA requirement
  const cgpaMatch = userCGPA >= internshipMinCGPA

  // Check category advantage for government companies
  const categoryAdvantage = internshipCompanyType === 'Government' && 
    ['ST', 'SC', 'OBC', 'EWS', 'PwD'].includes(userCategory)

  return skillMatch && cgpaMatch && (categoryAdvantage || internshipCompanyType === 'Private')
}

// Function to calculate notification priority based on match score
export const calculateNotificationPriority = (
  skillMatchPercentage: number,
  cgpaAdvantage: number,
  categoryAdvantage: boolean
): 'low' | 'medium' | 'high' | 'urgent' => {
  let score = skillMatchPercentage + cgpaAdvantage + (categoryAdvantage ? 30 : 0)

  if (score >= 90) return 'urgent'
  if (score >= 70) return 'high'
  if (score >= 50) return 'medium'
  return 'low'
}