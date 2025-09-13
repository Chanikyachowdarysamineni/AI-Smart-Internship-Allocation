'use client';

import { useState } from 'react';
import { 
  AcademicCapIcon, 
  CodeBracketIcon, 
  DocumentTextIcon, 
  EnvelopeIcon, 
  GlobeAltIcon, 
  LinkIcon, 
  MapPinIcon, 
  PhoneIcon, 
  PhotoIcon, 
  PencilIcon, 
  CheckIcon, 
  XMarkIcon, 
  UserCircleIcon, 
  StarIcon 
} from '@heroicons/react/24/solid';
import { User } from '@/lib/store';

interface Certification {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expirationDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

type FormData = Omit<User, 'id' | 'createdAt' | 'updatedAt'> & {
  resume?: File | null;
  coverLetter?: File | null;
  photo?: File | null;
  certifications: (string | Certification)[];
};

interface ProfileFormProps {
  user: User | null;
  isEditing: boolean;
  formData: FormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>, field: 'resume' | 'coverLetter' | 'photo') => void;
  onSave: (formData: FormData) => void;
  onToggleEdit: () => void;
}

export function ProfileForm({ 
  user, 
  isEditing, 
  formData, 
  onInputChange, 
  onFileChange,
  onSave,
  onToggleEdit
}: ProfileFormProps) {
  const renderSectionHeader = (title: string, icon: React.ReactNode) => (
    <div className="flex items-center mb-6">
      <div className="p-2 bg-blue-100 rounded-lg text-blue-600 mr-3">
        {icon}
      </div>
      <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
    </div>
  );

  const renderInput = (label: string, name: string, type = 'text', placeholder = '') => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={formData[name as keyof FormData] as string || ''}
        onChange={onInputChange}
        disabled={!isEditing}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder={placeholder}
      />
    </div>
  );

  const renderTextarea = (label: string, name: string, placeholder = '') => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <textarea
        name={name}
        value={formData[name as keyof FormData] as string || ''}
        onChange={onInputChange}
        disabled={!isEditing}
        rows={4}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder={placeholder}
      />
    </div>
  );

  const renderFileInput = (label: string, name: 'resume' | 'coverLetter' | 'photo') => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex items-center">
        <label className="flex-1">
          <div className="flex items-center justify-center px-6 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <PhotoIcon className="h-5 w-5 text-gray-400 mr-2" />
            <span className="text-sm text-gray-600">
              {formData[name] ? (formData[name] as File)?.name || 'File selected' : 'Click to upload'}
            </span>
          </div>
          <input
            type="file"
            className="hidden"
            onChange={(e) => onFileChange(e, name)}
            disabled={!isEditing}
          />
        </label>
      </div>
    </div>
  );

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">Please sign in to view your profile.</p>
          <a
            href="/login"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-sm">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <div className="flex space-x-3">
          <button
            onClick={onToggleEdit}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            {isEditing ? (
              <>
                <XMarkIcon className="h-5 w-5 mr-2" />
                Cancel
              </>
            ) : (
              <>
                <PencilIcon className="h-5 w-5 mr-2" />
                Edit Profile
              </>
            )}
          </button>
          {isEditing && (
            <button
              onClick={() => onSave(formData)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <CheckIcon className="h-5 w-5 mr-2" />
              Save Changes
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="md:col-span-1">
          <div className="bg-gray-50 p-6 rounded-xl mb-6">
            <div className="flex flex-col items-center">
              <div className="relative mb-4">
                {formData.photo ? (
                  <img
                    src={URL.createObjectURL(formData.photo as File)}
                    alt="Profile"
                    className="h-32 w-32 rounded-full object-cover border-4 border-white shadow"
                  />
                ) : (
                  <div className="h-32 w-32 rounded-full bg-gray-200 flex items-center justify-center">
                    <UserCircleIcon className="h-16 w-16 text-gray-400" />
                  </div>
                )}
                {isEditing && (
                  <label className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-md cursor-pointer">
                    <PencilIcon className="h-5 w-5 text-blue-600" />
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => onFileChange(e, 'photo')}
                    />
                  </label>
                )}
              </div>
              <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>
              <p className="text-gray-600">{user.role}</p>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Personal Information */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              {renderSectionHeader('Personal Information', <UserCircleIcon className="h-5 w-5" />)}
              <div className="space-y-4 mt-4">
                <div className="flex items-center">
                  <EnvelopeIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-600">{formData.email}</span>
                </div>
                <div className="flex items-center">
                  <PhoneIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-600">{formData.phone || 'Not provided'}</span>
                </div>
                <div className="flex items-center">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-600">
                    {formData.preferredLocations?.join(', ') || 'No preferred locations set'}
                  </span>
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              {renderSectionHeader('Skills', <StarIcon className="h-5 w-5" />)}
              <div className="flex flex-wrap gap-2 mt-4">
                {formData.skills?.map((skill, index) => (
                  <span 
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                  >
                    {skill}
                  </span>
                ))}
                {(!formData.skills || formData.skills.length === 0) && (
                  <p className="text-gray-500 italic">No skills listed</p>
                )}
              </div>
            </div>

            {/* Social Links */}
            {renderSocialLinks()}
          </div>
        </div>
      </div>
    </div>
  );
}
