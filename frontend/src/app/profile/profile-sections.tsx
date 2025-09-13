'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  PlusIcon,
  TrashIcon,
  PencilIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type User, type AcademicQualification, type EntranceTest } from '@/lib/store'

interface ProfileSectionsProps {
  formData: Partial<User>
  isEditing: boolean
  handleInputChange: (field: string, value: any) => void
  handleArrayFieldChange: (field: string, index: number, value: string) => void
  addArrayField: (field: string) => void
  removeArrayField: (field: string, index: number) => void
  handleAcademicQualificationChange: (index: number, field: keyof AcademicQualification, value: string | number) => void
  addAcademicQualification: () => void
  removeAcademicQualification: (index: number) => void
  handleEntranceTestChange: (index: number, field: keyof EntranceTest, value: string | number) => void
  addEntranceTest: () => void
  removeEntranceTest: (index: number) => void
}

export default function ProfileSections({
  formData,
  isEditing,
  handleInputChange,
  handleArrayFieldChange,
  addArrayField,
  removeArrayField,
  handleAcademicQualificationChange,
  addAcademicQualification,
  removeAcademicQualification,
  handleEntranceTestChange,
  addEntranceTest,
  removeEntranceTest
}: ProfileSectionsProps) {
  return (
    <div className="space-y-6">
      {/* Academic Qualification */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Academic Qualification</CardTitle>
            {isEditing && (
              <Button onClick={addAcademicQualification} size="sm" variant="outline">
                <PlusIcon className="h-4 w-4 mr-1" />
                Add
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-300 px-4 py-2 text-left">Qualification</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Name of Institute</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Percentage</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Year/Date of Result Declaration</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Status</th>
                  {isEditing && <th className="border border-gray-300 px-4 py-2 text-left">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {(formData.academicQualifications || []).map((qual, index) => (
                  <tr key={index}>
                    <td className="border border-gray-300 px-4 py-2">
                      {isEditing ? (
                        <input
                          type="text"
                          value={qual.qualification}
                          onChange={(e) => handleAcademicQualificationChange(index, 'qualification', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="e.g., 10th, 12th, B.Tech"
                        />
                      ) : (
                        <span className="text-gray-900">{qual.qualification}</span>
                      )}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {isEditing ? (
                        <input
                          type="text"
                          value={qual.institute}
                          onChange={(e) => handleAcademicQualificationChange(index, 'institute', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="Institute name"
                        />
                      ) : (
                        <span className="text-gray-900">{qual.institute}</span>
                      )}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {isEditing ? (
                        <input
                          type="number"
                          value={qual.percentage || ''}
                          onChange={(e) => handleAcademicQualificationChange(index, 'percentage', parseFloat(e.target.value))}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="85.5"
                          step="0.1"
                          min="0"
                          max="100"
                        />
                      ) : (
                        <span className="text-gray-900">{qual.percentage}%</span>
                      )}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {isEditing ? (
                        <input
                          type="text"
                          value={qual.yearOfResult}
                          onChange={(e) => handleAcademicQualificationChange(index, 'yearOfResult', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="2023 or 2023-05-07"
                        />
                      ) : (
                        <span className="text-gray-900">{qual.yearOfResult}</span>
                      )}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {isEditing ? (
                        <select
                          value={qual.status}
                          onChange={(e) => handleAcademicQualificationChange(index, 'status', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                        >
                          <option value="Passes Out">Passes Out</option>
                          <option value="Semester Not Assigned">Semester Not Assigned</option>
                          <option value="In Progress">In Progress</option>
                        </select>
                      ) : (
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          qual.status === 'Passes Out' 
                            ? 'bg-green-100 text-green-800' 
                            : qual.status === 'In Progress'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {qual.status}
                        </span>
                      )}
                    </td>
                    {isEditing && (
                      <td className="border border-gray-300 px-4 py-2">
                        <Button
                          onClick={() => removeAcademicQualification(index)}
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
                {(formData.academicQualifications || []).length === 0 && (
                  <tr>
                    <td colSpan={isEditing ? 6 : 5} className="border border-gray-300 px-4 py-8 text-center text-gray-500">
                      No academic qualifications added yet.
                      {isEditing && ' Click "Add" to add your qualifications.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Preferred Location */}
      <Card>
        <CardHeader>
          <CardTitle>Preferred Location</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {['First Location', 'Second Location', 'Third Location', 'Fourth Location'].map((label, index) => (
              <div key={index}>
                <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={(formData.preferredLocations || [])[index] || ''}
                    onChange={(e) => handleArrayFieldChange('preferredLocations', index, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    placeholder="Enter location"
                  />
                ) : (
                  <p className="text-gray-900 py-2">
                    {(formData.preferredLocations || [])[index] || 'Not specified'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Common Entrance Test Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Common Entrance Test Details</CardTitle>
            {isEditing && (
              <Button onClick={addEntranceTest} size="sm" variant="outline">
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Test
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-300 px-4 py-2 text-left">Common Entrance Test</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Year of CET</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Marks Scored</th>
                  {isEditing && <th className="border border-gray-300 px-4 py-2 text-left">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {(formData.entranceTests || []).map((test, index) => (
                  <tr key={index}>
                    <td className="border border-gray-300 px-4 py-2">
                      {isEditing ? (
                        <input
                          type="text"
                          value={test.testName}
                          onChange={(e) => handleEntranceTestChange(index, 'testName', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="e.g., JEE Mains, GATE"
                        />
                      ) : (
                        <span className="text-gray-900">{test.testName}</span>
                      )}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {isEditing ? (
                        <input
                          type="text"
                          value={test.year}
                          onChange={(e) => handleEntranceTestChange(index, 'year', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="2023-07-21"
                        />
                      ) : (
                        <span className="text-gray-900">{test.year}</span>
                      )}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {isEditing ? (
                        <input
                          type="number"
                          value={test.marksScored}
                          onChange={(e) => handleEntranceTestChange(index, 'marksScored', parseFloat(e.target.value))}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                          placeholder="85"
                        />
                      ) : (
                        <span className="text-gray-900">{test.marksScored}</span>
                      )}
                    </td>
                    {isEditing && (
                      <td className="border border-gray-300 px-4 py-2">
                        <Button
                          onClick={() => removeEntranceTest(index)}
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
                {(formData.entranceTests || []).length === 0 && (
                  <tr>
                    <td colSpan={isEditing ? 4 : 3} className="border border-gray-300 px-4 py-8 text-center text-gray-500">
                      No entrance test details added yet.
                      {isEditing && ' Click "Add Test" to add your test scores.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Skills</CardTitle>
            {isEditing && (
              <Button onClick={() => addArrayField('skills')} size="sm" variant="outline">
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Skill
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-2">
              {(formData.skills || []).map((skill, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={skill}
                    onChange={(e) => handleArrayFieldChange('skills', index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                    placeholder="Enter a skill"
                  />
                  <Button
                    onClick={() => removeArrayField('skills', index)}
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {(formData.skills || []).length === 0 && (
                <p className="text-gray-500 text-center py-4">No skills added yet. Click "Add Skill" to get started.</p>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {(formData.skills || []).map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                >
                  {skill}
                </span>
              ))}
              {(formData.skills || []).length === 0 && (
                <p className="text-gray-500">No skills specified yet.</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Languages Known */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Languages Known</CardTitle>
            {isEditing && (
              <Button onClick={() => addArrayField('languagesKnown')} size="sm" variant="outline">
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Language
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-2">
              {(formData.languagesKnown || []).map((language, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={language}
                    onChange={(e) => handleArrayFieldChange('languagesKnown', index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                    placeholder="e.g., HTML, CSS, Python, Java"
                  />
                  <Button
                    onClick={() => removeArrayField('languagesKnown', index)}
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {(formData.languagesKnown || []).length === 0 && (
                <p className="text-gray-500 text-center py-4">No languages added yet.</p>
              )}
            </div>
          ) : (
            <p className="text-gray-900">
              {(formData.languagesKnown || []).join(', ') || 'No languages specified yet.'}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Internship Experience */}
      <Card>
        <CardHeader>
          <CardTitle>Internship Experience</CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <select
              value={formData.internshipExperience ? 'Yes' : 'No'}
              onChange={(e) => handleInputChange('internshipExperience', e.target.value === 'Yes')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          ) : (
            <p className="text-gray-900">{formData.internshipExperience ? 'Yes' : 'No'}</p>
          )}
        </CardContent>
      </Card>

      {/* Extra Curricular Activities */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Extra Curricular Activities</CardTitle>
            {isEditing && (
              <Button onClick={() => addArrayField('extraCurricularActivities')} size="sm" variant="outline">
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Activity
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-2">
              {(formData.extraCurricularActivities || []).map((activity, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={activity}
                    onChange={(e) => handleArrayFieldChange('extraCurricularActivities', index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                    placeholder="e.g., Logistics, Dance, Sports"
                  />
                  <Button
                    onClick={() => removeArrayField('extraCurricularActivities', index)}
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {(formData.extraCurricularActivities || []).length === 0 && (
                <p className="text-gray-500 text-center py-4">No activities added yet.</p>
              )}
            </div>
          ) : (
            <p className="text-gray-900">
              {(formData.extraCurricularActivities || []).join(', ') || 'No activities specified yet.'}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Certification */}
      <Card>
        <CardHeader>
          <CardTitle>Certification</CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <select
              value={formData.certifications && formData.certifications.length > 0 ? 'Yes' : 'No'}
              onChange={(e) => handleInputChange('certifications', e.target.value === 'Yes' ? ['Yes'] : [])}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          ) : (
            <p className="text-gray-900">
              {formData.certifications && formData.certifications.length > 0 ? 'Yes' : 'No'}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Career Interest */}
      <Card>
        <CardHeader>
          <CardTitle>Career Interest</CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <textarea
              value={formData.careerInterest || ''}
              onChange={(e) => handleInputChange('careerInterest', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
              rows={3}
              placeholder="e.g., To be placed in a Product Based Company"
            />
          ) : (
            <p className="text-gray-900">
              {formData.careerInterest || 'No career interest specified yet.'}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Published Research */}
      <Card>
        <CardHeader>
          <CardTitle>Published Research</CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <select
              value={formData.publishedResearch ? 'Yes' : 'No'}
              onChange={(e) => handleInputChange('publishedResearch', e.target.value === 'Yes')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          ) : (
            <p className="text-gray-900">{formData.publishedResearch ? 'Yes' : 'No'}</p>
          )}
        </CardContent>
      </Card>

      {/* Technical Events */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Technical Events</CardTitle>
            {isEditing && (
              <Button onClick={() => addArrayField('technicalEvents')} size="sm" variant="outline">
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Event
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-2">
              {(formData.technicalEvents || []).map((event, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={event}
                    onChange={(e) => handleArrayFieldChange('technicalEvents', index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                    placeholder="e.g., 24 hours web hackthon in vignan, Vcode"
                  />
                  <Button
                    onClick={() => removeArrayField('technicalEvents', index)}
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {(formData.technicalEvents || []).length === 0 && (
                <p className="text-gray-500 text-center py-4">No technical events added yet.</p>
              )}
            </div>
          ) : (
            <p className="text-gray-900">
              {(formData.technicalEvents || []).join(', ') || 'No technical events specified yet.'}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Events (Seminars/Conferences) */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Events (Seminars/Conferences)</CardTitle>
            {isEditing && (
              <Button onClick={() => addArrayField('eventsAttended')} size="sm" variant="outline">
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Event
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-2">
              {(formData.eventsAttended || []).map((event, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={event}
                    onChange={(e) => handleArrayFieldChange('eventsAttended', index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600"
                    placeholder="e.g., Attended many seminars based on the new skills conducted by our university"
                  />
                  <Button
                    onClick={() => removeArrayField('eventsAttended', index)}
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {(formData.eventsAttended || []).length === 0 && (
                <p className="text-gray-500 text-center py-4">No events added yet.</p>
              )}
            </div>
          ) : (
            <p className="text-gray-900">
              {(formData.eventsAttended || []).join(', ') || 'No events specified yet.'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
