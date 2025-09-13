'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  AcademicCapIcon,
  BuildingOfficeIcon,
  BuildingLibraryIcon,
  ArrowRightIcon,
  UserGroupIcon,
  BriefcaseIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const userRoles = [
  {
    id: 'student',
    title: 'Student',
    description: 'Find your perfect internship with AI-powered matching',
    icon: AcademicCapIcon,
    features: [
      'Upload resume for skill analysis',
      'Get personalized internship recommendations',
      'Track application progress',
      'AI-powered career guidance'
    ],
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'private_company',
    title: 'Private Company',
    description: 'Post internships and find the best talent',
    icon: BuildingOfficeIcon,
    features: [
      'Post internship opportunities',
      'Access to qualified candidates',
      'Advanced filtering tools',
      'Analytics and insights'
    ],
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'government_company',
    title: 'Government Organization',
    description: 'Connect with students for public sector opportunities',
    icon: BuildingLibraryIcon,
    features: [
      'Post government internships',
      'Reach diverse talent pool',
      'Compliance-ready platform',
      'Public sector focus'
    ],
    color: 'from-green-500 to-emerald-500'
  }
]

const stats = [
  { name: 'Active Students', value: '2,847+' },
  { name: 'Partner Organizations', value: '450+' },
  { name: 'Successful Placements', value: '94.2%' },
  { name: 'Average Match Score', value: '92%' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">AI</span>
              </div>
              <span className="text-xl font-bold">Smart Allocation</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl"
            >
              AI Smart{' '}
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                Internship Allocation
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-6 text-lg leading-8 text-muted-foreground max-w-3xl mx-auto"
            >
              Connect students with their ideal internships through AI-powered matching. 
              Students discover opportunities, while companies find the perfect talent.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-10"
            >
              <h2 className="text-2xl font-semibold text-foreground mb-8">Choose Your Role</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {userRoles.map((role, index) => (
                  <motion.div
                    key={role.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
                      <CardHeader className="text-center pb-4">
                        <div className={`mx-auto w-16 h-16 rounded-full bg-gradient-to-r ${role.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                          <role.icon className="h-8 w-8 text-white" />
                        </div>
                        <CardTitle className="text-xl">{role.title}</CardTitle>
                        <CardDescription className="text-sm">{role.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {role.features.map((feature, featureIndex) => (
                          <div key={featureIndex} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <div className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                            {feature}
                          </div>
                        ))}
                        <div className="pt-4">
                          <Link href={`/auth?role=${role.id}`}>
                            <Button className={`w-full bg-gradient-to-r ${role.color} hover:opacity-90 text-white`}>
                              Get Started as {role.title}
                              <ArrowRightIcon className="ml-2 h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Simple steps to connect talent with opportunities
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="text-center">
                <CardHeader>
                  <div className="mx-auto w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                    <AcademicCapIcon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>Students Upload Resume</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Students upload their resume and our AI analyzes skills, experience, and preferences to create a comprehensive profile.
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="text-center">
                <CardHeader>
                  <div className="mx-auto w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                    <BriefcaseIcon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>Companies Post Internships</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Private and government organizations post internship opportunities with detailed requirements and expectations.
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="text-center">
                <CardHeader>
                  <div className="mx-auto w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center mb-4">
                    <ChartBarIcon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>AI Matches & Recommends</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Our AI analyzes student profiles and internship requirements to suggest the best matches with detailed compatibility scores.
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 md:p-16 text-center text-white">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Get Started?
            </h2>
            <p className="mt-4 text-lg opacity-90">
              Join our platform and connect with the perfect opportunities or talent
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth?role=student">
                <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
                  I'm a Student
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth?role=private_company">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-purple-600">
                  Private Company
                </Button>
              </Link>
              <Link href="/auth?role=government_company">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-green-600">
                  Government Org
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-xs">AI</span>
              </div>
              <span className="font-semibold">Smart Allocation</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 AI Smart Allocation. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
