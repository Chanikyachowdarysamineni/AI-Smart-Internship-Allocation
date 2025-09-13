'use client'

import { useState, useEffect, Fragment } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Bars3Icon, 
  XMarkIcon, 
  SunIcon, 
  MoonIcon,
  BellIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline'
import { useAuthStore, useUIStore } from '@/lib/store'
import RealTimeNotifications from '@/components/applications/real-time-notifications'
import { NotificationCenter } from '@/components/notifications/notification-center'
import { Menu, Transition } from '@headlessui/react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function Header() {
  const { user, logout } = useAuthStore()
  const { sidebarOpen, setSidebarOpen, theme, setTheme, notifications, addNotification, removeNotification } = useUIStore()
  const [searchQuery, setSearchQuery] = useState('')

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    
    // Immediately apply theme to document
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(newTheme)
  }

  // Add sample notifications on component mount (for demo purposes)
  useEffect(() => {
    if (notifications.length === 0) {
      addNotification({
        title: 'New Internship Match!',
        message: 'We found 3 new PM internships that match your profile.',
        type: 'success'
      })
      addNotification({
        title: 'Application Update',
        message: 'Your application to TechCorp has been reviewed.',
        type: 'info'
      })
    }
  }, [])

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8"
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden"
      >
        <Bars3Icon className="h-6 w-6" />
      </Button>

      {/* Logo */}
      <div className="flex lg:gap-x-6">
        <div className="flex items-center gap-x-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">AI</span>
          </div>
          <span className="hidden sm:block text-lg font-semibold">Smart Allocation</span>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <form className="relative flex flex-1 max-w-md" action="#" method="GET">
          <label htmlFor="search-field" className="sr-only">
            Search
          </label>
          <MagnifyingGlassIcon
            className="pointer-events-none absolute inset-y-0 left-0 h-full w-5 text-muted-foreground pl-3"
            aria-hidden="true"
          />
          <input
            id="search-field"
            className="block h-full w-full border-0 py-0 pl-10 pr-0 bg-transparent text-foreground placeholder:text-muted-foreground focus:ring-0 sm:text-sm"
            placeholder="Search internships..."
            type="search"
            name="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      <div className="flex items-center gap-x-4 lg:gap-x-6">
        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="h-9 w-9"
        >
          {theme === 'light' ? (
            <MoonIcon className="h-5 w-5" />
          ) : (
            <SunIcon className="h-5 w-5" />
          )}
        </Button>

        {/* Notification Center */}
        <NotificationCenter />

        {/* Real-Time Notifications */}
        <RealTimeNotifications />

        {/* Profile dropdown */}
        <Menu as="div" className="relative">
          <Menu.Button className="flex items-center gap-x-2 text-sm font-semibold leading-6 text-foreground hover:text-muted-foreground transition-colors">
            <span className="sr-only">Open user menu</span>
            {user?.avatar ? (
              <img
                className="h-8 w-8 rounded-full bg-gray-50"
                src={user.avatar}
                alt=""
              />
            ) : (
              <UserCircleIcon className="h-8 w-8 text-muted-foreground" />
            )}
            <span className="hidden lg:flex lg:items-center">
              <span className="ml-2 text-sm font-medium leading-6 text-foreground">
                {user?.name || 'Guest'}
              </span>
            </span>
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
            <Menu.Items className="absolute right-0 z-10 mt-2.5 w-48 origin-top-right rounded-md bg-background py-2 shadow-lg ring-1 ring-border focus:outline-none">
              <Menu.Item>
                {({ active }) => (
                  <Link
                    href="/profile"
                    className={cn(
                      active ? 'bg-accent' : '',
                      'block px-3 py-1 text-sm leading-6 text-foreground hover:bg-accent'
                    )}
                  >
                    Your profile
                  </Link>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <Link
                    href="/notification-settings"
                    className={cn(
                      active ? 'bg-accent' : '',
                      'block px-3 py-1 text-sm leading-6 text-foreground hover:bg-accent'
                    )}
                  >
                    Notification Settings
                  </Link>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <Link
                    href="/settings"
                    className={cn(
                      active ? 'bg-accent' : '',
                      'block px-3 py-1 text-sm leading-6 text-foreground hover:bg-accent'
                    )}
                  >
                    Settings
                  </Link>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={logout}
                    className={cn(
                      active ? 'bg-accent' : '',
                      'block w-full text-left px-3 py-1 text-sm leading-6 text-foreground'
                    )}
                  >
                    Sign out
                  </button>
                )}
              </Menu.Item>
            </Menu.Items>
          </Transition>
        </Menu>
      </div>
    </motion.header>
  )
}
