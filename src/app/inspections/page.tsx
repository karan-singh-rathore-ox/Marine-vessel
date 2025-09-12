'use client'

import React, { useState, useEffect } from 'react'
import { 
  Plus, Search, Filter, Eye, CheckCircle, AlertTriangle, 
  Clock, Calendar, FileText, Shield, Anchor, Droplets, X, Save, BarChart3
} from 'lucide-react'
import InspectionReportModal from '@/components/InspectionReportModal'
import StatusActionButtons from '@/components/StatusActionButtons'
import DeleteInspectionButton from '@/components/DeleteInspectionButton'
import Toast from '@/components/Toast'
import { useToast } from '@/hooks/useToast'

interface Inspection {
  _id?: string
  id: string
  title: string
  type: 'SOLAS' | 'MARPOL' | 'VIQ7' | 'Internal' | 'Class'
  assetId: string
  assetName: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'overdue'
  priority: 'low' | 'medium' | 'high' | 'critical'
  inspector: string
  scheduledDate: string
  completedDate?: string
  findings: number
  deficiencies: number
  complianceScore?: number
  nextDue?: string
}

interface Asset {
  id: string
  name: string
  assetType: string
  level: number
}

const InspectionsPage = () => {
  const [inspections, setInspections] = useState<Inspection[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showReportModal, setShowReportModal] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    type: 'Internal' as 'SOLAS' | 'MARPOL' | 'VIQ7' | 'Internal' | 'Class',
    assetId: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    inspector: '',
    scheduledDate: '',
    nextDue: ''
  })

  useEffect(() => {
    fetchInspections()
    fetchAssets()
  }, [statusFilter, typeFilter])

  const fetchInspections = async () => {
    setLoading(true)
    try {
      const queryParams = new URLSearchParams()
      if (statusFilter !== 'all') queryParams.set('status', statusFilter)
      if (typeFilter !== 'all') queryParams.set('type', typeFilter)
      queryParams.set('limit', '50')
      
      const response = await fetch(`/api/inspections?${queryParams}`)
      if (response.ok) {
        const data = await response.json()
        const updatedInspections = checkAndUpdateOverdue(data.data || [])
        setInspections(updatedInspections)
      } else {
        
      }
    } catch (error) {
      console.error('Error fetching inspections:', error)
      setInspections([])
    } finally {
      setLoading(false)
    }
  }

  const fetchAssets = async () => {
    try {
      const response = await fetch('/api/assets')
      if (response.ok) {
        const data = await response.json()
        setAssets(data.data || [])
      }
    } catch (error) {
      console.error('Error fetching assets:', error)
    }
  }
  const checkAndUpdateOverdue = (inspections: Inspection[]) => {
    const now = new Date();
    return inspections.map(inspection => {
      // Convert scheduled date to Date object
      const scheduledDate = new Date(inspection.scheduledDate);
      
      // If inspection is scheduled or in_progress and past due date
      if (
        (inspection.status === 'scheduled' || inspection.status === 'in_progress') &&
        scheduledDate < now
      ) {
        return {
          ...inspection,
          status: 'overdue' as const
        };
      }
      
      return inspection;
    });
  };
  const handleCreateInspection = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const selectedAsset = assets.find(asset => asset.id === formData.assetId)
      
      const inspectionData = {
        ...formData,
        assetName: selectedAsset?.name || 'Unknown Asset',
        status: 'scheduled',
        findings: 0,
        deficiencies: 0
      }

      const response = await fetch('/api/inspections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(inspectionData)
      })

      if (response.ok) {
        await fetchInspections()
        setShowCreateForm(false)
        resetForm()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to create inspection')
      }
    } catch (error) {
      console.error('Error creating inspection:', error)
      alert('Network error - please try again')
    } finally {
      setFormLoading(false)
    }
  }

  const handleViewReport = (inspection: Inspection) => {
    if (inspection.status === 'scheduled' || inspection.status === 'overdue') {
    showToast(
      `Analytics not available for ${inspection.status} inspections. Complete the inspection to view analytics.`,
      'warning'
    )
    return
  }
    setSelectedInspection(inspection)
    setShowReportModal(true)
  }
  const { toast, showToast, hideToast } = useToast()
  const resetForm = () => {
    setFormData({
      title: '',
      type: 'Internal',
      assetId: '',
      priority: 'medium',
      inspector: '',
      scheduledDate: '',
      nextDue: ''
    })
  }
  

  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'scheduled': return 'bg-gray-100 text-gray-800'
      case 'overdue': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-500" />
      case 'scheduled': return <Calendar className="h-4 w-4 text-gray-500" />
      case 'overdue': return <AlertTriangle className="h-4 w-4 text-red-500" />
      default: return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SOLAS': return <Shield className="h-4 w-4 text-blue-600" />
      case 'MARPOL': return <Droplets className="h-4 w-4 text-green-600" />
      case 'VIQ7': return <Anchor className="h-4 w-4 text-purple-600" />
      case 'Class': return <FileText className="h-4 w-4 text-orange-600" />
      default: return <FileText className="h-4 w-4 text-gray-600" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const filteredInspections = inspections.filter(inspection => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        inspection.title.toLowerCase().includes(searchLower) ||
        inspection.id.toLowerCase().includes(searchLower) ||
        inspection.assetName.toLowerCase().includes(searchLower) ||
        inspection.type.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Inspections...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Inspections</h1>
              <p className="text-gray-600">Maritime compliance and safety inspections</p>
            </div>
            <button 
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Plus className="h-4 w-4 mr-2" />
              Schedule Inspection
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inspections.filter(i => i.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inspections.filter(i => i.status === 'in_progress').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Calendar className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Scheduled</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inspections.filter(i => i.status === 'scheduled').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Overdue</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inspections.filter(i => i.status === 'overdue').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            <div className="relative">
              <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search inspections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
              />
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="SOLAS">SOLAS</option>
                <option value="MARPOL">MARPOL</option>
                <option value="VIQ7">VIQ7</option>
                <option value="Class">Class</option>
                <option value="Internal">Internal</option>
              </select>
            </div>
          </div>
        </div>

        {/* Inspections List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Inspection Schedule</h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {filteredInspections.length > 0 ? (
              filteredInspections.map((inspection) => (
                <div key={inspection.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        {getTypeIcon(inspection.type)}
                        <h3 className="text-lg font-semibold text-gray-900">{inspection.title}</h3>
                        <span className="text-sm text-gray-500 font-mono">{inspection.id}</span>
                        
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(inspection.priority)}`}>
                          {inspection.priority}
                        </span>
                        
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(inspection.status)}`}>
                          {getStatusIcon(inspection.status)}
                          <span className="ml-1 capitalize">{inspection.status.replace('_', ' ')}</span>
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Asset:</span> {inspection.assetName}
                        </div>
                        <div>
                          <span className="font-medium">Inspector:</span> {inspection.inspector}
                        </div>
                        <div>
                          <span className="font-medium">Scheduled:</span> {new Date(inspection.scheduledDate).toLocaleDateString()}
                        </div>
                        {inspection.complianceScore && (
                          <div>
                            <span className="font-medium">Compliance:</span> 
                            <span className={`ml-1 font-semibold ${
                              inspection.complianceScore >= 90 ? 'text-green-600' :
                              inspection.complianceScore >= 75 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {inspection.complianceScore}%
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {inspection.status === 'completed' && (
                        <div className="mt-2 flex items-center space-x-4 text-sm">
                          <span className="text-green-600">
                            <CheckCircle className="h-4 w-4 inline mr-1" />
                            {inspection.findings} findings
                          </span>
                          {inspection.deficiencies > 0 && (
                            <span className="text-red-600">
                              <AlertTriangle className="h-4 w-4 inline mr-1" />
                              {inspection.deficiencies} deficiencies
                            </span>
                          )}
                          {inspection.nextDue && (
                            <span className="text-gray-600">
                              Next due: {new Date(inspection.nextDue).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <StatusActionButtons 
                            inspection={inspection} 
                            onStatusUpdate={fetchInspections} 
                          />

                      <button 
                        onClick={() => setSelectedInspection(inspection)}
                        className="p-2 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleViewReport(inspection)}
                        className="p-2 text-gray-400 hover:text-green-600 rounded-md hover:bg-green-50"
                        title="View KPI Report"
                      >
                        <BarChart3 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Inspections Found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm ? 'No inspections match your search criteria.' : 'No inspections have been scheduled yet.'}
                </p>
                <button 
                  onClick={() => setShowCreateForm(true)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule First Inspection
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Create Inspection Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Schedule New Inspection</h2>
                  <button 
                    onClick={() => setShowCreateForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                    disabled={formLoading}
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                
                <form onSubmit={handleCreateInspection} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Inspection Title *
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        required
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter inspection title"
                        disabled={formLoading}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Inspection Type *
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value as any})}
                        required
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={formLoading}
                      >
                        <option value="SOLAS">SOLAS</option>
                        <option value="MARPOL">MARPOL</option>
                        <option value="VIQ7">VIQ7</option>
                        <option value="Class">Class</option>
                        <option value="Internal">Internal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Asset *
                    </label>
                    <select
                      value={formData.assetId}
                      onChange={(e) => setFormData({...formData, assetId: e.target.value})}
                      required
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={formLoading}
                    >
                      <option value="">Select Asset</option>
                      {assets.map(asset => (
                        <option key={asset.id} value={asset.id}>
                          {asset.name} ({asset.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Priority
                      </label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData({...formData, priority: e.target.value as any})}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={formLoading}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Inspector *
                      </label>
                      <input
                        type="text"
                        value={formData.inspector}
                        onChange={(e) => setFormData({...formData, inspector: e.target.value})}
                        required
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Chief Officer"
                        disabled={formLoading}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Scheduled Date *
                      </label>
                      <input
                        type="datetime-local"
                        value={formData.scheduledDate}
                        onChange={(e) => setFormData({...formData, scheduledDate: e.target.value})}
                        required
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={formLoading}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Next Due Date
                      </label>
                      <input
                        type="date"
                        value={formData.nextDue}
                        onChange={(e) => setFormData({...formData, nextDue: e.target.value})}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={formLoading}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                    <button 
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                      disabled={formLoading}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300"
                      disabled={formLoading}
                    >
                      {formLoading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
                      <Save className="h-4 w-4 mr-2" />
                      {formLoading ? 'Scheduling...' : 'Schedule Inspection'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Inspection Detail Modal */}
        {selectedInspection && !showReportModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedInspection.title}</h2>
                    <div className="flex items-center space-x-2 mt-1">
                      {getTypeIcon(selectedInspection.type)}
                      <span className="text-gray-500 font-mono">{selectedInspection.id}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedInspection.status)}`}>
                        {selectedInspection.status}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedInspection(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Inspection Details</h3>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Type:</dt>
                        <dd className="font-medium">{selectedInspection.type}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Priority:</dt>
                        <dd>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(selectedInspection.priority)}`}>
                            {selectedInspection.priority}
                          </span>
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Inspector:</dt>
                        <dd className="font-medium">{selectedInspection.inspector}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Scheduled Date:</dt>
                        <dd className="font-medium">{new Date(selectedInspection.scheduledDate).toLocaleDateString()}</dd>
                      </div>
                      {selectedInspection.completedDate && (
                        <div className="flex justify-between">
                          <dt className="text-gray-600">Completed Date:</dt>
                          <dd className="font-medium">{new Date(selectedInspection.completedDate).toLocaleDateString()}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Asset Information</h3>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Asset ID:</dt>
                        <dd className="font-mono">{selectedInspection.assetId}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Asset Name:</dt>
                        <dd className="font-medium">{selectedInspection.assetName}</dd>
                      </div>
                    </dl>
                    
                    {selectedInspection.status === 'completed' && (
                      <div className="mt-4">
                        <h3 className="font-semibold text-gray-900 mb-3">Results</h3>
                        <dl className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <dt className="text-gray-600">Findings:</dt>
                            <dd className="font-medium">{selectedInspection.findings}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-gray-600">Deficiencies:</dt>
                            <dd className={`font-medium ${selectedInspection.deficiencies > 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {selectedInspection.deficiencies}
                            </dd>
                          </div>
                          {selectedInspection.complianceScore && (
                            <div className="flex justify-between">
                              <dt className="text-gray-600">Compliance Score:</dt>
                              <dd className={`font-medium ${
                                selectedInspection.complianceScore >= 90 ? 'text-green-600' :
                                selectedInspection.complianceScore >= 75 ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                                {selectedInspection.complianceScore}%
                              </dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 pt-6 mt-6 border-t">
                  <DeleteInspectionButton
                    inspection={selectedInspection}
                    onDeleteSuccess={() => {
                      setSelectedInspection(null) // Close modal
                      fetchInspections() // Refresh data
                    }}
                  />
                  <button 
                    onClick={() => setSelectedInspection(null)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button 
                    onClick={() => {
                        if (selectedInspection.status === 'scheduled' || selectedInspection.status === 'overdue') {
                          showToast(
                            `Analytics not available for ${selectedInspection.status} inspections.`,
                            'warning'
                          )
                          return
                        }
                        handleViewReport(selectedInspection)
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                    View Report
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* KPI Report Modal */}
        {showReportModal && selectedInspection && (
          <InspectionReportModal
            isOpen={showReportModal}
            onClose={() => {
              setShowReportModal(false)
              setSelectedInspection(null)
            }}
            inspection={selectedInspection}
          />
        )}
      </div>
      {toast && (
      <Toast
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}
    </div>
  )
}

export default InspectionsPage