'use client'

import React, { useState, useEffect } from 'react'
import { 
  Plus, Search, Filter, Eye, Edit, Clock, 
  AlertTriangle, CheckCircle, User, Calendar, X, Save
} from 'lucide-react'

interface WorkOrder {
  _id?: string
  id: string
  title: string
  description: string
  assetId: string
  assetName: string
  workType: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  category: string
  status: string
  requestedBy: string
  assignedTo?: string
  requestDate: string
  scheduledStartDate?: string
  estimatedHours?: number
  actualHours?: number
  location?: {
    area?: string
    deck?: string
  }
}

interface Asset {
  id: string
  name: string
  assetType: string
  level: number
}

const WorkOrdersPage = () => {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [editingWorkOrder, setEditingWorkOrder] = useState<WorkOrder | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assetId: '',
    workType: 'corrective',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    category: 'mechanical',
    requestedBy: '',
    assignedTo: '',
    scheduledStartDate: '',
    estimatedHours: 0,
    status: 'open'
  })

  useEffect(() => {
    fetchWorkOrders()
    fetchAssets()
  }, [statusFilter, priorityFilter])

  const fetchWorkOrders = async () => {
    setLoading(true)
    try {
      const queryParams = new URLSearchParams()
      if (statusFilter !== 'all') queryParams.set('status', statusFilter)
      if (priorityFilter !== 'all') queryParams.set('priority', priorityFilter)
      queryParams.set('limit', '50')
      
      const response = await fetch(`/api/workorders?${queryParams}`)
      if (response.ok) {
        const data = await response.json()
        setWorkOrders(data.data || [])
      } else {
        // Fallback mock data
        setWorkOrders([
          
        ])
      }
    } catch (error) {
      console.error('Error fetching work orders:', error)
      setWorkOrders([])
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

  const handleCreateWorkOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const selectedAsset = assets.find(asset => asset.id === formData.assetId)
      
      const workOrderData = {
        ...formData,
        assetName: selectedAsset?.name || 'Unknown Asset',
        requestDate: new Date().toISOString(),
        status: 'open'
      }

      const response = await fetch('/api/workorders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(workOrderData)
      })

      if (response.ok) {
        await fetchWorkOrders()
        setShowCreateForm(false)
        resetForm()
      } else {
        const errorData = await response.json()
        
        if (response.status === 409) {
          alert('ID conflict detected. Please try creating the work order again.')
        } else {
          alert(errorData.error || 'Failed to create work order')
        }
      }
    } catch (error) {
      console.error('Error creating work order:', error)
      alert('Network error - please try again')
    } finally {
      setFormLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      assetId: '',
      workType: 'corrective',
      priority: 'medium',
      category: 'mechanical',
      requestedBy: '',
      assignedTo: '',
      scheduledStartDate: '',
      estimatedHours: 0,
      status: 'open'
    })
  }
  const handleDeleteWorkOrder = async (workOrderId: string) => {
    if (!confirm('Are you sure you want to delete this work order? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/workorders?id=${workOrderId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchWorkOrders()
        setSelectedWorkOrder(null)
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Failed to delete work order')
      }
    } catch (error) {
      console.error('Error deleting work order:', error)
      alert('Network error - please try again')
    }
  } 
  const handleEditWorkOrder = (workOrder: WorkOrder) => {
    setEditingWorkOrder(workOrder)
    setFormData({
      title: workOrder.title,
      description: workOrder.description,
      assetId: workOrder.assetId,
      workType: workOrder.workType,
      priority: workOrder.priority,
      category: workOrder.category,
      requestedBy: workOrder.requestedBy,
      assignedTo: workOrder.assignedTo || '',
      scheduledStartDate: workOrder.scheduledStartDate || '',
      estimatedHours: workOrder.estimatedHours || 0,
      status: workOrder.status 
    })
    setShowEditForm(true)
  }
  const handleUpdateWorkOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const selectedAsset = assets.find(asset => asset.id === formData.assetId)
      
      const updateData = {
        ...formData,
        id: editingWorkOrder?.id,
        assetName: selectedAsset?.name || 'Unknown Asset'
      }

      const response = await fetch('/api/workorders', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        await fetchWorkOrders()
        setShowEditForm(false)
        setEditingWorkOrder(null)
        resetForm()
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Failed to update work order')
      }
    } catch (error) {
      console.error('Error updating work order:', error)
      alert('Network error - please try again')
    } finally {
      setFormLoading(false)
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'open': return 'bg-yellow-100 text-yellow-800'
      case 'assigned': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }
  const quickStatusUpdate = async (workOrderId: string, newStatus: string) => {
    try {
      const response = await fetch('/api/workorders', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: workOrderId, status: newStatus })
      })

      if (response.ok) {
        await fetchWorkOrders()
      } else {
        alert('Failed to update status')
      }
    } catch (error) {
      alert('Error updating status')
    }
  }
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-500" />
      case 'open': return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      default: return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const filteredWorkOrders = workOrders.filter(wo => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        wo.title.toLowerCase().includes(searchLower) ||
        wo.id.toLowerCase().includes(searchLower) ||
        wo.assetName.toLowerCase().includes(searchLower) ||
        wo.description.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Work Orders...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Work Orders</h1>
              <p className="text-gray-600">Manage maintenance work orders and tasks</p>
            </div>
            <button 
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Work Order
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Open</p>
                <p className="text-2xl font-bold text-gray-900">
                  {workOrders.filter(wo => wo.status === 'open').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <User className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {workOrders.filter(wo => wo.status === 'in_progress').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {workOrders.filter(wo => wo.status === 'completed').length}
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
                <p className="text-sm font-medium text-gray-500">Critical</p>
                <p className="text-2xl font-bold text-gray-900">
                  {workOrders.filter(wo => wo.priority === 'critical').length}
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
                placeholder="Search work orders..."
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
                  <option value="open">Open</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Priority</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Work Orders Grid */}
        <div className="grid grid-cols-1 gap-6">
          {filteredWorkOrders.length > 0 ? (
            filteredWorkOrders.map((workOrder) => (
              <div key={workOrder.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{workOrder.title}</h3>
                      <span className="text-sm text-gray-500 font-mono">{workOrder.id}</span>
                      
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(workOrder.priority)}`}>
                        {workOrder.priority}
                      </span>
                      
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(workOrder.status)}`}>
                        {getStatusIcon(workOrder.status)}
                        <span className="ml-1 capitalize">{workOrder.status.replace('_', ' ')}</span>
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{workOrder.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center text-gray-600">
                        <User className="h-4 w-4 mr-2" />
                        <span>Requested by: {workOrder.requestedBy}</span>
                      </div>
                      
                      {workOrder.assignedTo && (
                        <div className="flex items-center text-gray-600">
                          <User className="h-4 w-4 mr-2" />
                          <span>Assigned to: {workOrder.assignedTo}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center text-gray-600">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>Created: {new Date(workOrder.requestDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex items-center space-x-4 text-sm text-gray-600">
                      <span>Asset: <strong>{workOrder.assetName}</strong></span>
                      <span>Type: <strong className="capitalize">{workOrder.workType}</strong></span>
                      <span>Category: <strong className="capitalize">{workOrder.category}</strong></span>
                      {workOrder.estimatedHours && (
                        <span>Est. Time: <strong>{workOrder.estimatedHours}h</strong></span>
                      )}
                    </div>
                  </div>
                  {/* Quick Status Update Buttons */}
                  <div className="mt-3 flex items-center space-x-2">
                    {workOrder.status === 'open' && (
                      <button 
                        onClick={() => quickStatusUpdate(workOrder.id, 'in_progress')}
                        className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-full hover:bg-blue-200 transition-colors"
                      >
                        Start Work
                      </button>
                    )}
                    {workOrder.status === 'in_progress' && (
                      <button 
                        onClick={() => quickStatusUpdate(workOrder.id, 'completed')}
                        className="px-3 py-1 text-xs bg-green-100 text-green-800 rounded-full hover:bg-green-200 transition-colors"
                      >
                        Mark Complete
                      </button>
                    )}
                    {workOrder.status === 'open' && (
                      <button 
                        onClick={() => quickStatusUpdate(workOrder.id, 'assigned')}
                        className="px-3 py-1 text-xs bg-purple-100 text-purple-800 rounded-full hover:bg-purple-200 transition-colors"
                      >
                        Assign
                      </button>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button 
                      onClick={() => setSelectedWorkOrder(workOrder)}
                      className="p-2 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleEditWorkOrder(workOrder)}
                      className="p-2 text-gray-400 hover:text-green-600 rounded-md hover:bg-green-50" 
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Work Orders Found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm ? 'No work orders match your search criteria.' : 'No work orders have been created yet.'}
              </p>
              <button 
                onClick={() => setShowCreateForm(true)}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create First Work Order
              </button>
            </div>
          )}
        </div>

        {/* Create Work Order Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Create New Work Order</h2>
                  <button 
                    onClick={() => setShowCreateForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                    disabled={formLoading}
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                
                <form onSubmit={handleCreateWorkOrder} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Work Order Title *
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        required
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter work order title"
                        disabled={formLoading}
                      />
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
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      required
                      rows={3}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe the work to be performed"
                      disabled={formLoading}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Work Type
                      </label>
                      <select
                        value={formData.workType}
                        onChange={(e) => setFormData({...formData, workType: e.target.value})}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={formLoading}
                      >
                        <option value="corrective">Corrective</option>
                        <option value="preventive">Preventive</option>
                        <option value="inspection">Inspection</option>
                        <option value="emergency">Emergency</option>
                      </select>
                    </div>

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
                        Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={formLoading}
                      >
                        <option value="mechanical">Mechanical</option>
                        <option value="electrical">Electrical</option>
                        <option value="structural">Structural</option>
                        <option value="safety">Safety</option>
                        <option value="navigation">Navigation</option>
                        <option value="cargo">Cargo</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Requested By *
                      </label>
                      <input
                        type="text"
                        value={formData.requestedBy}
                        onChange={(e) => setFormData({...formData, requestedBy: e.target.value})}
                        required
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Chief Engineer"
                        disabled={formLoading}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Assign To
                      </label>
                      <input
                        type="text"
                        value={formData.assignedTo}
                        onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 2nd Engineer"
                        disabled={formLoading}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Scheduled Start Date
                      </label>
                      <input
                        type="datetime-local"
                        value={formData.scheduledStartDate}
                        onChange={(e) => setFormData({...formData, scheduledStartDate: e.target.value})}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={formLoading}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Estimated Hours
                      </label>
                      <input
                        type="number"
                        value={formData.estimatedHours}
                        onChange={(e) => setFormData({...formData, estimatedHours: Number(e.target.value)})}
                        min="0"
                        step="0.5"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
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
                      {formLoading ? 'Creating...' : 'Create Work Order'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
        {/* Edit Work Order Modal */}
          {showEditForm && editingWorkOrder && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Edit Work Order</h2>
                    <button 
                      onClick={() => {
                        setShowEditForm(false)
                        setEditingWorkOrder(null)
                        resetForm()
                      }}
                      className="text-gray-400 hover:text-gray-600"
                      disabled={formLoading}
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <form onSubmit={handleUpdateWorkOrder} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Work Order Title *
                        </label>
                        <input
                          type="text"
                          value={formData.title}
                          onChange={(e) => setFormData({...formData, title: e.target.value})}
                          required
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Enter work order title"
                          disabled={formLoading}
                        />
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
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description *
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        required
                        rows={3}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Describe the work to be performed"
                        disabled={formLoading}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Work Type
                        </label>
                        <select
                          value={formData.workType}
                          onChange={(e) => setFormData({...formData, workType: e.target.value})}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          disabled={formLoading}
                        >
                          <option value="corrective">Corrective</option>
                          <option value="preventive">Preventive</option>
                          <option value="inspection">Inspection</option>
                          <option value="emergency">Emergency</option>
                        </select>
                      </div>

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
                          Category
                        </label>
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData({...formData, category: e.target.value})}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          disabled={formLoading}
                        >
                          <option value="mechanical">Mechanical</option>
                          <option value="electrical">Electrical</option>
                          <option value="structural">Structural</option>
                          <option value="safety">Safety</option>
                          <option value="navigation">Navigation</option>
                          <option value="cargo">Cargo</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Requested By *
                        </label>
                        <input
                          type="text"
                          value={formData.requestedBy}
                          onChange={(e) => setFormData({...formData, requestedBy: e.target.value})}
                          required
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., Chief Engineer"
                          disabled={formLoading}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Assign To
                        </label>
                        <input
                          type="text"
                          value={formData.assignedTo}
                          onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., 2nd Engineer"
                          disabled={formLoading}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Scheduled Start Date
                        </label>
                        <input
                          type="datetime-local"
                          value={formData.scheduledStartDate}
                          onChange={(e) => setFormData({...formData, scheduledStartDate: e.target.value})}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          disabled={formLoading}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Estimated Hours
                        </label>
                        <input
                          type="number"
                          value={formData.estimatedHours}
                          onChange={(e) => setFormData({...formData, estimatedHours: Number(e.target.value)})}
                          min="0"
                          step="0.5"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="0"
                          disabled={formLoading}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                      <button 
                        type="button"
                        onClick={() => {
                          setShowEditForm(false)
                          setEditingWorkOrder(null)
                          resetForm()
                        }}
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
                        {formLoading ? 'Updating...' : 'Update Work Order'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        {/* Work Order Detail Modal */}
        {selectedWorkOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedWorkOrder.title}</h2>
                    <p className="text-gray-500 font-mono">{selectedWorkOrder.id}</p>
                  </div>

                  <button 
                    onClick={() => setSelectedWorkOrder(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                    <p className="text-gray-700">{selectedWorkOrder.description}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Asset Information</h3>
                      <dl className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <dt className="text-gray-600">Asset ID:</dt>
                          <dd className="font-mono">{selectedWorkOrder.assetId}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-gray-600">Asset Name:</dt>
                          <dd>{selectedWorkOrder.assetName}</dd>
                        </div>
                      </dl>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Work Details</h3>
                      <dl className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <dt className="text-gray-600">Type:</dt>
                          <dd className="capitalize">{selectedWorkOrder.workType}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-gray-600">Category:</dt>
                          <dd className="capitalize">{selectedWorkOrder.category}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-gray-600">Priority:</dt>
                          <dd>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(selectedWorkOrder.priority)}`}>
                              {selectedWorkOrder.priority}
                            </span>
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-3 pt-4 border-t">
                    <button 
                      onClick={() => handleDeleteWorkOrder(selectedWorkOrder.id)}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      Delete Work Order
                    </button>
                    <button 
                      onClick={() => setSelectedWorkOrder(null)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default WorkOrdersPage