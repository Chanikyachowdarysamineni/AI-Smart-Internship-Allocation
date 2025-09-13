'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  BuildingOfficeIcon,
  MagnifyingGlassIcon,
  BriefcaseIcon,
  ChartBarIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const mockCompanies = [
  {
    id: 1,
    name: 'Google',
    industry: 'Technology',
    size: 'Large (10,000+)',
    location: 'Mountain View, CA',
    openPositions: 12,
    totalApplications: 245,
    status: 'Active',
    logo: '/logos/google.png'
  },
  {
    id: 2,
    name: 'Microsoft',
    industry: 'Technology',
    size: 'Large (10,000+)',
    location: 'Redmond, WA',
    openPositions: 8,
    totalApplications: 189,
    status: 'Active',
    logo: '/logos/microsoft.png'
  },
  {
    id: 3,
    name: 'Meta',
    industry: 'Technology',
    size: 'Large (10,000+)',
    location: 'Menlo Park, CA',
    openPositions: 6,
    totalApplications: 156,
    status: 'Active',
    logo: '/logos/meta.png'
  },
  {
    id: 4,
    name: 'Startup Inc',
    industry: 'Fintech',
    size: 'Small (1-50)',
    location: 'San Francisco, CA',
    openPositions: 3,
    totalApplications: 42,
    status: 'Active',
    logo: '/logos/startup.png'
  },
  {
    id: 5,
    name: 'TechCorp',
    industry: 'Software',
    size: 'Medium (51-1000)',
    location: 'Austin, TX',
    openPositions: 0,
    totalApplications: 78,
    status: 'Inactive',
    logo: '/logos/techcorp.png'
  }
]

const stats = [
  { name: 'Partner Companies', value: '450+', icon: BuildingOfficeIcon },
  { name: 'Open Positions', value: '127', icon: BriefcaseIcon },
  { name: 'Total Applications', value: '2,847', icon: ChartBarIcon },
  { name: 'Active Partnerships', value: '89%', icon: BuildingOfficeIcon },
]

export default function CompaniesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIndustry, setSelectedIndustry] = useState('all')
  const [selectedSize, setSelectedSize] = useState('all')

  const filteredCompanies = mockCompanies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         company.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesIndustry = selectedIndustry === 'all' || company.industry === selectedIndustry
    const matchesSize = selectedSize === 'all' || company.size === selectedSize
    return matchesSearch && matchesIndustry && matchesSize
  })

  const industries = ['all', 'Technology', 'Fintech', 'Software', 'Healthcare', 'E-commerce']
  const companySizes = ['all', 'Small (1-50)', 'Medium (51-1000)', 'Large (10,000+)']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Companies Management</h1>
          <p className="text-muted-foreground">Manage partner companies and internship opportunities</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          <PlusIcon className="h-4 w-4 mr-2" />
          Add New Company
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <stat.icon className="h-8 w-8 text-blue-500" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Company Directory</CardTitle>
          <CardDescription>Search and filter partner companies</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search companies..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
            >
              {industries.map(industry => (
                <option key={industry} value={industry}>
                  {industry === 'all' ? 'All Industries' : industry}
                </option>
              ))}
            </select>
            <select
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
            >
              {companySizes.map(size => (
                <option key={size} value={size}>
                  {size === 'all' ? 'All Sizes' : size}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCompanies.map((company, index) => (
          <motion.div
            key={company.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <BuildingOfficeIcon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{company.name}</CardTitle>
                      <CardDescription>{company.industry}</CardDescription>
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                    company.status === 'Active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {company.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Location:</span>
                    <span className="text-foreground">{company.location}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Company Size:</span>
                    <span className="text-foreground">{company.size}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Open Positions:</span>
                    <span className="text-foreground font-medium">{company.openPositions}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Applications:</span>
                    <span className="text-foreground">{company.totalApplications}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 pt-3 border-t">
                    <Button variant="outline" size="sm" className="flex-1">
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <PencilIcon className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredCompanies.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <BuildingOfficeIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No companies found</h3>
            <p className="text-muted-foreground">Try adjusting your search criteria or add a new company.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
