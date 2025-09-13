import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type NotificationType = 
  | 'registration' 
  | 'application_status' 
  | 'new_internship' 
  | 'deadline_reminder' 
  | 'system_update'
  | 'verification_status'
  | 'recommendation'

export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent'

export type ApplicationStatus = 'submitted' | 'under_review' | 'shortlisted' | 'rejected' | 'accepted'

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  priority: NotificationPriority
  isRead: boolean
  createdAt: string
  readAt?: string
  actionUrl?: string
  actionLabel?: string
  metadata?: {
    internshipId?: number
    applicationId?: string
    companyName?: string
    deadline?: string
    newStatus?: ApplicationStatus
    [key: string]: any
  }
}

export interface NotificationPreferences {
  userId: string
  enablePushNotifications: boolean
  enableEmailNotifications: boolean
  enableSMSNotifications: boolean
  notificationTypes: {
    registration: boolean
    application_status: boolean
    new_internship: boolean
    deadline_reminder: boolean
    system_update: boolean
    verification_status: boolean
    recommendation: boolean
  }
  quietHours: {
    enabled: boolean
    startTime: string // HH:MM format
    endTime: string   // HH:MM format
  }
}

export interface NotificationStore {
  notifications: Notification[]
  preferences: Record<string, NotificationPreferences>
  
  // Notification management
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => string
  markAsRead: (notificationId: string) => void
  markAllAsRead: (userId: string) => void
  deleteNotification: (notificationId: string) => void
  clearAllNotifications: (userId: string) => void
  
  // Getters
  getNotificationsByUserId: (userId: string) => Notification[]
  getUnreadCount: (userId: string) => number
  getNotificationsByType: (userId: string, type: NotificationType) => Notification[]
  getRecentNotifications: (userId: string, limit?: number) => Notification[]
  
  // Preferences
  updatePreferences: (userId: string, preferences: Partial<NotificationPreferences>) => void
  getPreferences: (userId: string) => NotificationPreferences | undefined
  
  // Specific notification creators
  createRegistrationNotification: (userId: string, userName: string) => void
  createApplicationNotification: (userId: string, internshipTitle: string, companyName: string, status: ApplicationStatus, applicationId: string) => void
  createNewInternshipNotification: (userId: string, internshipTitle: string, companyName: string, internshipId: number) => void
  createDeadlineNotification: (userId: string, internshipTitle: string, deadline: string, internshipId: number) => void
  createVerificationNotification: (userId: string, documentType: string, status: 'verified' | 'rejected') => void
  createRecommendationNotification: (userId: string, count: number) => void
}

// Default preferences for new users
const DEFAULT_PREFERENCES: Omit<NotificationPreferences, 'userId'> = {
  enablePushNotifications: true,
  enableEmailNotifications: true,
  enableSMSNotifications: false,
  notificationTypes: {
    registration: true,
    application_status: true,
    new_internship: true,
    deadline_reminder: true,
    system_update: true,
    verification_status: true,
    recommendation: true
  },
  quietHours: {
    enabled: false,
    startTime: '22:00',
    endTime: '08:00'
  }
}

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      notifications: [],
      preferences: {},

      addNotification: (notification) => {
        const id = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const createdAt = new Date().toISOString()
        
        const newNotification: Notification = {
          ...notification,
          id,
          createdAt
        }

        set(state => ({
          notifications: [newNotification, ...state.notifications]
        }))

        // Check if user has preferences set, if not create default
        const prefs = get().getPreferences(notification.userId)
        if (!prefs) {
          get().updatePreferences(notification.userId, DEFAULT_PREFERENCES)
        }

        // Simulate browser notification (if enabled)
        if (prefs?.enablePushNotifications && prefs.notificationTypes[notification.type]) {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(notification.title, {
              body: notification.message,
              icon: '/favicon.ico',
              tag: notification.type
            })
          }
        }

        return id
      },

      markAsRead: (notificationId) => {
        set(state => ({
          notifications: state.notifications.map(notification =>
            notification.id === notificationId
              ? { ...notification, isRead: true, readAt: new Date().toISOString() }
              : notification
          )
        }))
      },

      markAllAsRead: (userId) => {
        const readAt = new Date().toISOString()
        set(state => ({
          notifications: state.notifications.map(notification =>
            notification.userId === userId
              ? { ...notification, isRead: true, readAt }
              : notification
          )
        }))
      },

      deleteNotification: (notificationId) => {
        set(state => ({
          notifications: state.notifications.filter(n => n.id !== notificationId)
        }))
      },

      clearAllNotifications: (userId) => {
        set(state => ({
          notifications: state.notifications.filter(n => n.userId !== userId)
        }))
      },

      getNotificationsByUserId: (userId) => {
        return get().notifications
          .filter(n => n.userId === userId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      },

      getUnreadCount: (userId) => {
        return get().notifications.filter(n => n.userId === userId && !n.isRead).length
      },

      getNotificationsByType: (userId, type) => {
        return get().notifications
          .filter(n => n.userId === userId && n.type === type)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      },

      getRecentNotifications: (userId, limit = 10) => {
        return get().getNotificationsByUserId(userId).slice(0, limit)
      },

      updatePreferences: (userId, preferences) => {
        set(state => ({
          preferences: {
            ...state.preferences,
            [userId]: {
              ...DEFAULT_PREFERENCES,
              ...state.preferences[userId],
              ...preferences,
              userId
            }
          }
        }))
      },

      getPreferences: (userId) => {
        return get().preferences[userId]
      },

      // Specific notification creators
      createRegistrationNotification: (userId, userName) => {
        get().addNotification({
          userId,
          type: 'registration',
          title: 'Welcome to AI Smart Allocation! 🎉',
          message: `Hello ${userName}! Your account has been successfully created. Complete your profile to get the best internship recommendations.`,
          priority: 'medium',
          isRead: false,
          actionUrl: '/profile',
          actionLabel: 'Complete Profile'
        })
      },

      createApplicationNotification: (userId, internshipTitle, companyName, status, applicationId) => {
        const statusMessages = {
          submitted: {
            title: 'Application Submitted Successfully! 📋',
            message: `Your application for ${internshipTitle} at ${companyName} has been submitted and is under review.`,
            priority: 'medium' as NotificationPriority
          },
          under_review: {
            title: 'Application Under Review 👀',
            message: `Your application for ${internshipTitle} at ${companyName} is currently being reviewed by the hiring team.`,
            priority: 'medium' as NotificationPriority
          },
          shortlisted: {
            title: 'Congratulations! You\'re Shortlisted! 🎯',
            message: `Great news! You've been shortlisted for ${internshipTitle} at ${companyName}. Expect to hear from them soon.`,
            priority: 'high' as NotificationPriority
          },
          accepted: {
            title: 'Offer Accepted! Welcome Aboard! 🚀',
            message: `Congratulations! Your application for ${internshipTitle} at ${companyName} has been accepted. Welcome to the team!`,
            priority: 'urgent' as NotificationPriority
          },
          rejected: {
            title: 'Application Update 💙',
            message: `Thank you for your interest in ${internshipTitle} at ${companyName}. While not selected this time, keep exploring other opportunities!`,
            priority: 'low' as NotificationPriority
          }
        }

        const statusInfo = statusMessages[status]
        
        get().addNotification({
          userId,
          type: 'application_status',
          title: statusInfo.title,
          message: statusInfo.message,
          priority: statusInfo.priority,
          isRead: false,
          actionUrl: '/applications',
          actionLabel: 'View Applications',
          metadata: {
            applicationId,
            companyName,
            newStatus: status
          }
        })
      },

      createNewInternshipNotification: (userId, internshipTitle, companyName, internshipId) => {
        get().addNotification({
          userId,
          type: 'new_internship',
          title: 'New Internship Opportunity! 💼',
          message: `${companyName} has posted a new ${internshipTitle} internship that matches your profile. Apply now!`,
          priority: 'high',
          isRead: false,
          actionUrl: `/internships?company=${encodeURIComponent(companyName)}`,
          actionLabel: 'View Opportunity',
          metadata: {
            internshipId,
            companyName
          }
        })
      },

      createDeadlineNotification: (userId, internshipTitle, deadline, internshipId) => {
        const deadlineDate = new Date(deadline)
        const now = new Date()
        const daysLeft = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        
        let priority: NotificationPriority = 'low'
        let urgencyText = ''
        
        if (daysLeft <= 1) {
          priority = 'urgent'
          urgencyText = 'Deadline is today!'
        } else if (daysLeft <= 3) {
          priority = 'high'
          urgencyText = `Only ${daysLeft} days left!`
        } else if (daysLeft <= 7) {
          priority = 'medium'
          urgencyText = `${daysLeft} days remaining`
        }

        get().addNotification({
          userId,
          type: 'deadline_reminder',
          title: `⏰ Application Deadline Reminder`,
          message: `Don't miss out! The application deadline for ${internshipTitle} is approaching. ${urgencyText}`,
          priority,
          isRead: false,
          actionUrl: `/internships?id=${internshipId}`,
          actionLabel: 'Apply Now',
          metadata: {
            internshipId,
            deadline
          }
        })
      },

      createVerificationNotification: (userId, documentType, status) => {
        const isVerified = status === 'verified'
        
        get().addNotification({
          userId,
          type: 'verification_status',
          title: isVerified ? '✅ Document Verified' : '❌ Verification Failed',
          message: isVerified 
            ? `Your ${documentType} has been successfully verified and is now active.`
            : `Your ${documentType} verification failed. Please upload a valid document.`,
          priority: isVerified ? 'medium' : 'high',
          isRead: false,
          actionUrl: '/verification',
          actionLabel: isVerified ? 'View Status' : 'Upload Again'
        })
      },

      createRecommendationNotification: (userId, count) => {
        get().addNotification({
          userId,
          type: 'recommendation',
          title: '🎯 New Recommendations Available!',
          message: `We found ${count} new internship opportunities that match your profile and preferences.`,
          priority: 'medium',
          isRead: false,
          actionUrl: '/ai-recommendations',
          actionLabel: 'View Recommendations'
        })
      }
    }),
    {
      name: 'notification-store',
      partialize: (state) => ({
        notifications: state.notifications,
        preferences: state.preferences
      })
    }
  )
)

// Request notification permission on store initialization
if (typeof window !== 'undefined' && 'Notification' in window) {
  if (Notification.permission === 'default') {
    Notification.requestPermission()
  }
}