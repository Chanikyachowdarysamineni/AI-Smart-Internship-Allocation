'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  PlusIcon,
  BriefcaseIcon,
  UserGroupIcon,
  ChartBarIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore, useInternshipStore } from '@/lib/store'

interface InternshipPosting {
  id: string
  title: string
  department: string
  location: string
  duration: string
  description: string
  requirements: string[]
  skills: string[]
  applicationDeadline: string
  stipend: string
  applicants: number
  status: 'active' | 'draft' | 'closed'
}

export default function CompanyDashboard() {
  const { user } = useAuthStore()
  const { internships, addInternship, updateInternship, deleteInternship } = useInternshipStore()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingInternship, setEditingInternship] = useState<any | null>(null)
  
  // Filter internships posted by current user
  const userInternships = internships.filter(internship => internship.postedBy === user?.id)

  const [formData, setFormData] = useState({
    title: '',
    department: '',
    location: '',
    duration: '',
    description: '',
    requirements: [''],
    skills: [''],
    applicationDeadline: '',
    stipend: ''
  })

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const addArrayField = (field: 'requirements' | 'skills') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }))
  }

  const updateArrayField = (field: 'requirements' | 'skills', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }))
  }

  const removeArrayField = (field: 'requirements' | 'skills', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const newInternship: InternshipPosting = {
      id: editingInternship?.id || Date.now().toString(),
      ...formData,
      requirements: formData.requirements.filter(req => req.trim()),
      skills: formData.skills.filter(skill => skill.trim()),
      applicants: editingInternship?.applicants || 0,
      status: 'active'
    }

    if (editingInternship) {
      updateInternship(editingInternship.id, newInternship)
    } else {
      const internshipToAdd = {
        title: newInternship.title,
        company: user?.companyName || user?.name || 'Unknown Company',
        companyType: user?.companyType || 'private' as const,
        department: newInternship.department,
        description: newInternship.description,
        requirements: newInternship.requirements,
        skills: newInternship.skills,
        location: newInternship.location,
        duration: newInternship.duration,
        stipend: newInternship.stipend,
        applicationDeadline: newInternship.applicationDeadline,
        postedBy: user?.id || '',
        status: 'active' as const
      }
      addInternship(internshipToAdd)
    }

    // Reset form
    setFormData({
      title: '',
      department: '',
      location: '',
      duration: '',
      description: '',
      requirements: [''],
      skills: [''],
      applicationDeadline: '',
      stipend: ''
    })
    setShowCreateForm(false)
    setEditingInternship(null)
  }

  const handleEdit = (internship: any) => {
    setFormData({
      title: internship.title,
      department: internship.department,
      location: internship.location,
      duration: internship.duration,
      description: internship.description,
      requirements: internship.requirements,
      skills: internship.skills,
      applicationDeadline: internship.applicationDeadline,
      stipend: internship.stipend
    })
    setEditingInternship(internship)
    setShowCreateForm(true)
  }

  const handleDelete = (id: string) => {
    deleteInternship(id)
  }

  const stats = [
    { name: 'Active Postings', value: internships.filter(i => i.status === 'active').length, icon: BriefcaseIcon },
    { name: 'Total Applicants', value: internships.reduce((sum, i) => sum + i.applicants, 0), icon: UserGroupIcon },
    { name: 'Draft Postings', value: internships.filter(i => i.status === 'draft').length, icon: ChartBarIcon }
  ]

  if (!user || user.role === 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Access denied. This page is for companies only.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Company Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome, {user.companyName || user.name}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                    <stat.icon className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Create Button */}
        <div className="mb-6">
          <Button
            onClick={() => setShowCreateForm(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Post New Internship
          </Button>
        </div>

        {/* Create/Edit Form */}
        {showCreateForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingInternship ? 'Edit Internship' : 'Create New Internship'}</CardTitle>
              <CardDescription>Fill in the details for your internship posting</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="e.g., Software Development Intern"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.department}
                      onChange={(e) => handleInputChange('department', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="e.g., Engineering, Marketing"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="e.g., Remote, Mumbai, Bangalore"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.duration}
                      onChange={(e) => handleInputChange('duration', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="e.g., 3 months, 6 months"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Application Deadline *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.applicationDeadline}
                      onChange={(e) => handleInputChange('applicationDeadline', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stipend
                    </label>
                    <input
                      type="text"
                      value={formData.stipend}
                      onChange={(e) => handleInputChange('stipend', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="e.g., ₹25,000/month, Unpaid"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Description *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    placeholder="Describe the internship role, responsibilities, and what the intern will learn..."
                  />
                </div>

                {/* Requirements */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Requirements
                  </label>
                  {formData.requirements.map((req, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={req}
                        onChange={(e) => updateArrayField('requirements', index, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                        placeholder="Enter a requirement"
                      />
                      {formData.requirements.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeArrayField('requirements', index)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayField('requirements')}
                  >
                    Add Requirement
                  </Button>
                </div>

                {/* Skills */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Required Skills
                  </label>
                  {formData.skills.map((skill, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={skill}
                        onChange={(e) => updateArrayField('skills', index, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                        placeholder="Enter a skill"
                      />
                      {formData.skills.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeArrayField('skills', index)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayField('skills')}
                  >
                    Add Skill
                  </Button>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="bg-gradient-to-r from-blue-500 to-purple-600">
                    {editingInternship ? 'Update Internship' : 'Post Internship'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowCreateForm(false)
                      setEditingInternship(null)
                      setFormData({
                        title: '',
                        department: '',
                        location: '',
                        duration: '',
                        description: '',
                        requirements: [''],
                        skills: [''],
                        applicationDeadline: '',
                        stipend: ''
                      })
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Internships List */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">Your Internship Postings</h2>
          
          {internships.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <BriefcaseIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-muted-foreground">No internships posted yet.</p>
                <Button
                  onClick={() => setShowCreateForm(true)}
                  className="mt-4 bg-gradient-to-r from-blue-500 to-purple-600"
                >
                  Post Your First Internship
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {internships.map((internship) => (
                <Card key={internship.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{internship.title}</CardTitle>
                        <CardDescription>
                          {internship.department} • {internship.location} • {internship.duration}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(internship)}
                        >
                          <PencilIcon className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(internship.id)}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                      {internship.description}
                    </p>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Skills Required:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {internship.skills.map((skill, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          Deadline: {new Date(internship.applicationDeadline).toLocaleDateString()}
                        </span>
                        <span className="font-medium">
                          {internship.applicants} applicants
                        </span>
                      </div>
                      
                      {internship.stipend && (
                        <div className="text-sm font-medium text-green-600">
                          {internship.stipend}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
