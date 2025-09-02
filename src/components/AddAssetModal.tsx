'use client'

import React, { useState, useEffect } from 'react'
import { X, Save, AlertTriangle } from 'lucide-react'

interface Asset {
  id: string
  name: string
  level: number
  assetType: string
}

interface AddAssetModalProps {
  isOpen: boolean
  onClose: () => void
  onAssetAdded: () => void
  existingAssets: Asset[]
}

const AddAssetModal: React.FC<AddAssetModalProps> = ({ 
  isOpen, 
  onClose, 
  onAssetAdded, 
  existingAssets 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    assetType: '',
    parentId: '',
    level: 1,
    manufacturer: '',
    model: '',
    serialNumber: '',
    location: '',
    criticalityRating: 'medium',
    status: 'active',
    inspectionFrequency: '',
    position: {
      deck: '',
      area: ''
    }
  })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [availableParents, setAvailableParents] = useState<Asset[]>([])

  // Asset type options with their corresponding levels
  const assetTypeOptions = [
    { value: 'vessel', label: 'Vessel', level: 1 },
    { value: 'area', label: 'Area', level: 2 },
    { value: 'system', label: 'System', level: 3 },
    { value: 'equipment', label: 'Equipment', level: 4 },
    { value: 'component', label: 'Component', level: 5 }
  ]

  // Update available parents and level when asset type changes
  useEffect(() => {
    if (formData.assetType) {
      const selectedType = assetTypeOptions.find(option => option.value === formData.assetType)
      if (selectedType) {
        setFormData(prev => ({ ...prev, level: selectedType.level }))
        
        // Filter available parents based on level hierarchy
        const parentLevel = selectedType.level - 1
        if (parentLevel > 0) {
          const parents = existingAssets.filter(asset => asset.level === parentLevel)
          setAvailableParents(parents)
        } else {
          setAvailableParents([])
          setFormData(prev => ({ ...prev, parentId: '' }))
        }
      }
    }
  }, [formData.assetType, existingAssets])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Generate asset ID based on type and sequence
      const typePrefix = getAssetTypePrefix(formData.assetType)
      const existingCount = existingAssets.filter(asset => 
        asset.id.startsWith(typePrefix)
      ).length
      const newAssetId = `${typePrefix}-${String(existingCount + 1).padStart(3, '0')}`

      const assetData = {
        ...formData,
        id: newAssetId,
        parentId: formData.parentId || null,
        installationDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      }

      const response = await fetch('/api/assets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(assetData)
      })

      if (response.ok) {
        onAssetAdded()
        resetForm()
        onClose()
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to create asset')
      }
    } catch (error) {
      console.error('Error creating asset:', error)
      setError('Network error - please try again')
    } finally {
      setLoading(false)
    }
  }

  const getAssetTypePrefix = (assetType: string): string => {
    switch (assetType) {
      case 'vessel': return 'VES'
      case 'area': return 'LOC'
      case 'system': return 'SYS'
      case 'equipment': return 'EQ'
      case 'component': return 'COMP'
      default: return 'AST'
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      assetType: '',
      parentId: '',
      level: 1,
      manufacturer: '',
      model: '',
      serialNumber: '',
      location: '',
      criticalityRating: 'medium',
      status: 'active',
      inspectionFrequency: '',
      position: {
        deck: '',
        area: ''
      }
    })
    setError('')
    setAvailableParents([])
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev as any)[parent],
          [child]: value
        }
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Add New Asset</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-1"
              disabled={loading}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-red-800 font-medium">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Asset Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter asset name"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Asset Type *
                </label>
                <select
                  name="assetType"
                  value={formData.assetType}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                >
                  <option value="">Select type</option>
                  {assetTypeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label} (Level {option.level})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Parent Asset */}
            {formData.level > 1 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parent Asset *
                </label>
                <select
                  name="parentId"
                  value={formData.parentId}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                >
                  <option value="">Select parent asset</option>
                  {availableParents.map(parent => (
                    <option key={parent.id} value={parent.id}>
                      {parent.name} ({parent.id})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter asset description"
                disabled={loading}
              />
            </div>

            {/* Technical Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Manufacturer
                </label>
                <input
                  type="text"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Manufacturer"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model
                </label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Model"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Serial Number
                </label>
                <input
                  type="text"
                  name="serialNumber"
                  value={formData.serialNumber}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Serial Number"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Status and Criticality */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="retired">Retired</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Criticality
                </label>
                <select
                  name="criticalityRating"
                  value={formData.criticalityRating}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Inspection Frequency
                </label>
                <select
                  name="inspectionFrequency"
                  value={formData.inspectionFrequency}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={loading}
                >
                  <option value="">Select frequency</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="annually">Annually</option>
                </select>
              </div>
            </div>

            {/* Position */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deck
                </label>
                <input
                  type="text"
                  name="position.deck"
                  value={formData.position.deck}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Main Deck, Engine Room"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Area
                </label>
                <input
                  type="text"
                  name="position.area"
                  value={formData.position.area}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Port Side, Forward"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location Description
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Detailed location description"
                disabled={loading}
              />
            </div>

            {/* Level Display */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-blue-900">Asset Level:</span>
                <span className="text-sm font-bold text-blue-700">{formData.level}</span>
                <span className="text-sm text-blue-600">
                  ({assetTypeOptions.find(option => option.value === formData.assetType)?.label || 'Select type'})
                </span>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button 
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300"
                disabled={loading}
              >
                {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
                <Save className="h-4 w-4 mr-2" />
                {loading ? 'Creating...' : 'Add Asset'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AddAssetModal