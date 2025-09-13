'use client'

import { Fragment, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Transition } from '@headlessui/react'
import {
  BellIcon,
  CheckIcon,
  XMarkIcon,
  EllipsisVerticalIcon,
  TrashIcon,
  EyeIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import { BellIcon as BellIconSolid } from '@heroicons/react/24/solid'
import { useNotificationStore, Notification, NotificationPriority } from '@/lib/notification-store'
import { useAuthStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface NotificationItemProps {
  notification: Notification
  onMarkAsRead: (id: string) => void
  onDelete: (id: string) => void
}

const NotificationItem = ({ notification, onMarkAsRead, onDelete }: NotificationItemProps) => {
  const getPriorityIcon = (priority: NotificationPriority) => {
    switch (priority) {
      case 'urgent':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
      case 'high':
        return <ExclamationTriangleIcon className="h-5 w-5 text-orange-500" />
      case 'medium':
        return <InformationCircleIcon className="h-5 w-5 text-blue-500" />
      case 'low':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      default:
        return <InformationCircleIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: NotificationPriority) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-red-500 bg-red-50'
      case 'high':
        return 'border-l-orange-500 bg-orange-50'
      case 'medium':
        return 'border-l-blue-500 bg-blue-50'
      case 'low':
        return 'border-l-green-500 bg-green-50'
      default:
        return 'border-l-gray-500 bg-gray-50'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
    return date.toLocaleDateString()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        'border-l-4 p-4 mb-3 rounded-r-lg transition-all hover:shadow-md',
        getPriorityColor(notification.priority),
        !notification.isRead && 'ring-2 ring-blue-200'
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <div className="flex-shrink-0 mt-1">
            {getPriorityIcon(notification.priority)}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className={cn(
                'text-sm font-medium truncate',
                !notification.isRead ? 'text-gray-900' : 'text-gray-600'
              )}>
                {notification.title}
              </h4>
              {!notification.isRead && (
                <div className="flex-shrink-0 ml-2">
                  <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                </div>
              )}
            </div>
            
            <p className={cn(
              'text-sm mt-1',
              !notification.isRead ? 'text-gray-700' : 'text-gray-500'
            )}>
              {notification.message}
            </p>
            
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <ClockIcon className="h-3 w-3" />
                <span>{formatTimeAgo(notification.createdAt)}</span>
              </div>
              
              {notification.actionUrl && notification.actionLabel && (
                <Link
                  href={notification.actionUrl}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                  onClick={() => !notification.isRead && onMarkAsRead(notification.id)}
                >
                  {notification.actionLabel} →
                </Link>
              )}
            </div>
          </div>
        </div>
        
        <Menu as="div" className="relative flex-shrink-0 ml-2">
          <Menu.Button className="p-1 rounded-full hover:bg-gray-200 transition-colors">
            <EllipsisVerticalIcon className="h-4 w-4 text-gray-500" />
          </Menu.Button>
          
          <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 z-10 mt-1 w-48 bg-white shadow-lg rounded-md ring-1 ring-black ring-opacity-5 focus:outline-none">
              <div className="py-1">
                {!notification.isRead && (
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={() => onMarkAsRead(notification.id)}
                        className={cn(
                          'flex items-center w-full px-4 py-2 text-sm',
                          active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                        )}
                      >
                        <EyeIcon className="h-4 w-4 mr-2" />
                        Mark as read
                      </button>
                    )}
                  </Menu.Item>
                )}
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={() => onDelete(notification.id)}
                      className={cn(
                        'flex items-center w-full px-4 py-2 text-sm',
                        active ? 'bg-red-100 text-red-900' : 'text-red-700'
                      )}
                    >
                      <TrashIcon className="h-4 w-4 mr-2" />
                      Delete
                    </button>
                  )}
                </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>
      </div>
    </motion.div>
  )
}

interface NotificationCenterProps {
  className?: string
}

export const NotificationCenter = ({ className }: NotificationCenterProps) => {
  const { user } = useAuthStore()
  const {
    getNotificationsByUserId,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
  } = useNotificationStore()
  
  const [isOpen, setIsOpen] = useState(false)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  if (!user) return null

  const notifications = getNotificationsByUserId(user.id)
  const unreadCount = getUnreadCount(user.id)
  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.isRead)
    : notifications

  const handleMarkAsRead = (notificationId: string) => {
    markAsRead(notificationId)
  }

  const handleDelete = (notificationId: string) => {
    deleteNotification(notificationId)
  }

  const handleMarkAllAsRead = () => {
    markAllAsRead(user.id)
  }

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete all notifications?')) {
      clearAllNotifications(user.id)
    }
  }

  return (
    <div className={cn('relative', className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
      >
        {unreadCount > 0 ? (
          <BellIconSolid className="h-6 w-6 text-blue-600" />
        ) : (
          <BellIcon className="h-6 w-6 text-gray-600" />
        )}
        
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute right-0 z-50 mt-2 w-96 bg-white shadow-xl rounded-lg ring-1 ring-black ring-opacity-5 max-h-96 overflow-hidden"
            >
              {/* Header */}
              <div className="border-b border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">
                    Notifications
                    {unreadCount > 0 && (
                      <span className="ml-2 text-sm text-blue-600">
                        ({unreadCount} unread)
                      </span>
                    )}
                  </h3>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 rounded-full hover:bg-gray-100"
                  >
                    <XMarkIcon className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
                
                {/* Filter and Actions */}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setFilter('all')}
                      className={cn(
                        'px-3 py-1 rounded-full text-sm font-medium transition-colors',
                        filter === 'all'
                          ? 'bg-blue-100 text-blue-800'
                          : 'text-gray-600 hover:bg-gray-100'
                      )}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilter('unread')}
                      className={cn(
                        'px-3 py-1 rounded-full text-sm font-medium transition-colors',
                        filter === 'unread'
                          ? 'bg-blue-100 text-blue-800'
                          : 'text-gray-600 hover:bg-gray-100'
                      )}
                    >
                      Unread
                    </button>
                  </div>
                  
                  <div className="flex space-x-2">
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllAsRead}
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        Mark all read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={handleClearAll}
                        className="text-xs text-red-600 hover:text-red-800"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Notifications List */}
              <div className="max-h-80 overflow-y-auto">
                {filteredNotifications.length > 0 ? (
                  <div className="p-2">
                    <AnimatePresence>
                      {filteredNotifications.map((notification) => (
                        <NotificationItem
                          key={notification.id}
                          notification={notification}
                          onMarkAsRead={handleMarkAsRead}
                          onDelete={handleDelete}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <BellIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">
                      {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// Toast Notification Component
interface ToastNotificationProps {
  notification: Notification
  onClose: () => void
}

export const ToastNotification = ({ notification, onClose }: ToastNotificationProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className="fixed top-4 right-4 z-50 w-96 bg-white shadow-lg rounded-lg ring-1 ring-black ring-opacity-5 p-4"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <div className="flex-shrink-0">
            {notification.priority === 'urgent' && (
              <ExclamationTriangleIcon className="h-6 w-6 text-red-500" />
            )}
            {notification.priority === 'high' && (
              <ExclamationTriangleIcon className="h-6 w-6 text-orange-500" />
            )}
            {(notification.priority === 'medium' || notification.priority === 'low') && (
              <InformationCircleIcon className="h-6 w-6 text-blue-500" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-gray-900">
              {notification.title}
            </h4>
            <p className="text-sm text-gray-500 mt-1">
              {notification.message}
            </p>
            
            {notification.actionUrl && notification.actionLabel && (
              <Link
                href={notification.actionUrl}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium mt-2 inline-block"
                onClick={onClose}
              >
                {notification.actionLabel} →
              </Link>
            )}
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="flex-shrink-0 ml-3 p-1 rounded-full hover:bg-gray-100"
        >
          <XMarkIcon className="h-4 w-4 text-gray-500" />
        </button>
      </div>
    </motion.div>
  )
}