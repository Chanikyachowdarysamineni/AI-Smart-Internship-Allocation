'use client'

import { useState } from 'react'
import { useNotificationStore } from '@/lib/notification-store'
import { useAuthStore } from '@/lib/store'
import { Bell, BellOff, Settings, Volume2, VolumeX, Smartphone, Monitor, Mail } from 'lucide-react'

interface NotificationPreferences {
  newInternships: boolean
  applicationStatus: boolean
  deadlineReminders: boolean
  systemUpdates: boolean
  recommendations: boolean
  verificationStatus: boolean
  emailNotifications: boolean
  pushNotifications: boolean
  desktopNotifications: boolean
  soundEnabled: boolean
  frequency: 'immediate' | 'daily' | 'weekly'
  quietHours: {
    enabled: boolean
    start: string
    end: string
  }
}

export default function NotificationSettings() {
  const { notifications, clearAllNotifications, getUnreadCount } = useNotificationStore()
  const { user } = useAuthStore()
  
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    newInternships: true,
    applicationStatus: true,
    deadlineReminders: true,
    systemUpdates: false,
    recommendations: true,
    verificationStatus: true,
    emailNotifications: true,
    pushNotifications: true,
    desktopNotifications: true,
    soundEnabled: true,
    frequency: 'immediate',
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    }
  })

  const [hasChanges, setHasChanges] = useState(false)

  const updatePreference = (key: keyof NotificationPreferences, value: any) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }))
    setHasChanges(true)
  }

  const updateQuietHours = (key: keyof NotificationPreferences['quietHours'], value: any) => {
    setPreferences(prev => ({
      ...prev,
      quietHours: {
        ...prev.quietHours,
        [key]: value
      }
    }))
    setHasChanges(true)
  }

  const saveSettings = () => {
    // In a real app, this would save to backend
    console.log('Saving notification preferences:', preferences)
    localStorage.setItem('notificationPreferences', JSON.stringify(preferences))
    setHasChanges(false)
    
    // Show success notification
    alert('Notification settings saved successfully!')
  }

  const resetToDefaults = () => {
    setPreferences({
      newInternships: true,
      applicationStatus: true,
      deadlineReminders: true,
      systemUpdates: false,
      recommendations: true,
      verificationStatus: true,
      emailNotifications: true,
      pushNotifications: true,
      desktopNotifications: true,
      soundEnabled: true,
      frequency: 'immediate',
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00'
      }
    })
    setHasChanges(true)
  }

  const testNotification = () => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('Test Notification', {
          body: 'This is a test notification from AI Smart Allocation',
          icon: '/favicon.ico',
          badge: '/favicon.ico'
        })
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('Test Notification', {
              body: 'This is a test notification from AI Smart Allocation',
              icon: '/favicon.ico',
              badge: '/favicon.ico'
            })
          }
        })
      }
    }
  }

  const handleClearNotifications = () => {
    if (user) {
      clearAllNotifications(user.id)
    }
  }

  const unreadCount = user ? getUnreadCount(user.id) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Settings className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Notification Settings</h1>
                <p className="text-gray-600">Customize how and when you receive notifications</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Bell className="w-4 h-4" />
              {unreadCount} unread notifications
            </div>
          </div>

          {/* Notification Types */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Notification Types</h2>
            <div className="space-y-4">
              {[
                { key: 'newInternships', label: 'New Internship Opportunities', description: 'Get notified when new internships match your profile' },
                { key: 'applicationStatus', label: 'Application Status Updates', description: 'Updates on your application progress and decisions' },
                { key: 'deadlineReminders', label: 'Deadline Reminders', description: 'Reminders about upcoming application deadlines' },
                { key: 'recommendations', label: 'AI Recommendations', description: 'Personalized internship recommendations based on your profile' },
                { key: 'verificationStatus', label: 'Verification Updates', description: 'Certificate and document verification status' },
                { key: 'systemUpdates', label: 'System Updates', description: 'Platform updates and maintenance notifications' }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.label}</h3>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={preferences[item.key as keyof NotificationPreferences] as boolean}
                      onChange={(e) => updatePreference(item.key as keyof NotificationPreferences, e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Methods */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Delivery Methods</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { key: 'pushNotifications', label: 'Push Notifications', icon: Smartphone, description: 'Mobile notifications' },
                { key: 'desktopNotifications', label: 'Desktop Notifications', icon: Monitor, description: 'Browser notifications' },
                { key: 'emailNotifications', label: 'Email Notifications', icon: Mail, description: 'Email updates' }
              ].map((method) => (
                <div key={method.key} className="p-4 border-2 border-gray-200 rounded-xl hover:border-blue-300 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <method.icon className="w-5 h-5 text-blue-600" />
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={preferences[method.key as keyof NotificationPreferences] as boolean}
                        onChange={(e) => updatePreference(method.key as keyof NotificationPreferences, e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <h3 className="font-medium text-gray-900">{method.label}</h3>
                  <p className="text-sm text-gray-600">{method.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Frequency and Quiet Hours */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Frequency */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Notification Frequency</h2>
              <div className="space-y-3">
                {[
                  { value: 'immediate', label: 'Immediate', description: 'Get notified right away' },
                  { value: 'daily', label: 'Daily Summary', description: 'Once per day digest' },
                  { value: 'weekly', label: 'Weekly Summary', description: 'Once per week digest' }
                ].map((freq) => (
                  <label key={freq.value} className="flex items-center p-3 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-blue-300 transition-colors">
                    <input
                      type="radio"
                      name="frequency"
                      value={freq.value}
                      checked={preferences.frequency === freq.value}
                      onChange={(e) => updatePreference('frequency', e.target.value)}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <div className="ml-3">
                      <div className="font-medium text-gray-900">{freq.label}</div>
                      <div className="text-sm text-gray-600">{freq.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Quiet Hours */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quiet Hours</h2>
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-900">Enable Quiet Hours</span>
                  <input
                    type="checkbox"
                    checked={preferences.quietHours.enabled}
                    onChange={(e) => updateQuietHours('enabled', e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </label>
                
                {preferences.quietHours.enabled && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                      <input
                        type="time"
                        value={preferences.quietHours.start}
                        onChange={(e) => updateQuietHours('start', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                      <input
                        type="time"
                        value={preferences.quietHours.end}
                        onChange={(e) => updateQuietHours('end', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sound Settings */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Sound Settings</h2>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3">
                {preferences.soundEnabled ? (
                  <Volume2 className="w-5 h-5 text-blue-600" />
                ) : (
                  <VolumeX className="w-5 h-5 text-gray-400" />
                )}
                <div>
                  <h3 className="font-medium text-gray-900">Notification Sounds</h3>
                  <p className="text-sm text-gray-600">Play sound when receiving notifications</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={preferences.soundEnabled}
                  onChange={(e) => updatePreference('soundEnabled', e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 justify-between items-center pt-6 border-t border-gray-200">
            <div className="flex gap-3">
              <button
                onClick={testNotification}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Test Notification
              </button>
              <button
                onClick={resetToDefaults}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Reset to Defaults
              </button>
              <button
                onClick={handleClearNotifications}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
              >
                Clear All Notifications
              </button>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => window.history.back()}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveSettings}
                disabled={!hasChanges}
                className={`px-6 py-2 rounded-lg transition-colors ${
                  hasChanges
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}