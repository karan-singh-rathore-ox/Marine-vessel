'use client'

import React, { useState, useEffect } from 'react'
import AddAssetModal from '@/components/AddAssetModal'
import { 
  ChevronRight, ChevronDown, Ship, MapPin, Cog, Wrench, 
  Settings, AlertTriangle, CheckCircle, Clock, Filter,
  Search, Plus, Edit, Eye, FileText, Activity, BarChart3
} from 'lucide-react'

interface Asset {
  id: string
  name: string
  description?: string
  level: number
  parentId?: string
  assetType: 'vessel' | 'area' | 'system' | 'equipment' | 'component'
  status: string
  criticalityRating: string
  position?: {
    deck?: string
    area?: string
  }
  manufacturer?: string
  model?: string
  serialNumber?: string
  children?: Asset[]
}

const AssetHierarchy = () => {
  const [assets, setAssets] = useState<Asset[]>([])
  const [hierarchy, setHierarchy] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['VES-001']))
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterLevel, setFilterLevel] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showAddAssetModal, setShowAddAssetModal] = useState(false)
  const [showKPIModal, setShowKPIModal] = useState(false)

  useEffect(() => {
    fetchAssetHierarchy()
  }, [])

  const fetchAssetHierarchy = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/assets/hierarchy')
      
      if (response.ok) {
        const data = await response.json()
        setAssets(data.data)
        setHierarchy(data.hierarchy)
      }
    } catch (error) {
      console.error('Error fetching asset hierarchy:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAssetAdded = () => {
    fetchAssetHierarchy()
  }

  const toggleExpanded = (assetId: string) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(assetId)) {
      newExpanded.delete(assetId)
    } else {
      newExpanded.add(assetId)
    }
    setExpandedNodes(newExpanded)
  }

  const getAssetIcon = (assetType: string) => {
    const iconProps = "h-5 w-5"
    
    switch (assetType) {
      case 'vessel':
        return <Ship className={`${iconProps} text-blue-600`} />
      case 'area':
        return <MapPin className={`${iconProps} text-purple-600`} />
      case 'system':
        return <Cog className={`${iconProps} text-green-600`} />
      case 'equipment':
        return <Wrench className={`${iconProps} text-orange-600`} />
      case 'component':
        return <Settings className={`${iconProps} text-gray-600`} />
      default:
        return <Settings className={`${iconProps} text-gray-600`} />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'maintenance':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'inactive':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <CheckCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getCriticalityColor = (criticality: string) => {
    switch (criticality) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  // Handle functional buttons
  const handleViewWorkOrders = (asset: Asset) => {
    window.location.href = `/workorders?assetId=${asset.id}`
  }

  const handleViewInspections = (asset: Asset) => {
    window.location.href = `/inspections?assetId=${asset.id}`
  }

  const handleViewKPIMetrics = (asset: Asset) => {
    setSelectedAsset(asset)
    setShowKPIModal(true)
  }

  const renderAssetNode = (asset: Asset, level: number = 0) => {
    const hasChildren = asset.children && asset.children.length > 0
    const isExpanded = expandedNodes.has(asset.id)
    const isSelected = selectedAsset?.id === asset.id

    const paddingLeft = level * 20 + 12

    return (
      <div key={asset.id} className="select-none">
        <div
          className={`flex items-center py-2 px-3 hover:bg-gray-50 cursor-pointer transition-colors ${
            isSelected ? 'bg-blue-50 border-l-4 border-blue-500' : ''
          }`}
          style={{ paddingLeft: `${paddingLeft}px` }}
          onClick={() => setSelectedAsset(asset)}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleExpanded(asset.id)
              }}
              className="mr-2 p-0.5 hover:bg-gray-200 rounded"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-gray-600" />
              ) : (
                <ChevronRight className="h-4 w-4 text-gray-600" />
              )}
            </button>
          ) : (
            <div className="w-5 mr-2" />
          )}
          
          <div className="mr-3">
            {getAssetIcon(asset.assetType)}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-900 truncate">
                {asset.name}
              </span>
              <span className="text-xs text-gray-500 font-mono">
                {asset.id}
              </span>
            </div>
            
            {asset.description && (
              <p className="text-sm text-gray-600 truncate mt-0.5">
                {asset.description}
              </p>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {getStatusIcon(asset.status)}
            
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getCriticalityColor(asset.criticalityRating)}`}>
              {asset.criticalityRating}
            </span>
          </div>
        </div>
        
        {hasChildren && isExpanded && (
          <div>
            {asset.children!.map((child) => renderAssetNode(child, level + 1))}
          </div>
        )}
      </div>
    )
  }

  const filteredHierarchy = hierarchy.filter(asset => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      const matchesSearch = 
        asset.name.toLowerCase().includes(searchLower) ||
        asset.id.toLowerCase().includes(searchLower) ||
        (asset.description && asset.description.toLowerCase().includes(searchLower))
      
      if (!matchesSearch) return false
    }
    
    if (filterLevel !== 'all') {
      if (asset.level !== parseInt(filterLevel)) return false
    }
    
    if (filterStatus !== 'all') {
      if (asset.status !== filterStatus) return false
    }
    
    return true
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Asset Hierarchy...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Asset Tree */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              {/* Filters */}
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                  <div className="relative">
                    <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search assets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Filter className="h-4 w-4 text-gray-500" />
                      <select
                        value={filterLevel}
                        onChange={(e) => setFilterLevel(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="all">All Levels</option>
                        <option value="1">Vessel</option>
                        <option value="2">Areas</option>
                        <option value="3">Systems</option>
                        <option value="4">Equipment</option>
                        <option value="5">Components</option>
                      </select>
                    </div>
                    
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    
                    <button
                      onClick={() => setShowAddAssetModal(true)}
                      className="inline-flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Asset
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Asset Tree */}
              <div className="max-h-[600px] overflow-y-auto">
                {filteredHierarchy.length > 0 ? (
                  filteredHierarchy.map((asset) => renderAssetNode(asset))
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    <Ship className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p>No assets found matching your criteria</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Asset Details Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              {selectedAsset ? (
                <div>
                  {/* Asset Header */}
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        {getAssetIcon(selectedAsset.assetType)}
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {selectedAsset.name}
                          </h3>
                          <p className="text-sm text-gray-500 font-mono">
                            {selectedAsset.id}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button className="p-1 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Asset Details */}
                  <div className="px-6 py-4 space-y-6">
                    {/* Basic Information */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-3">Basic Information</h4>
                      <dl className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <dt className="text-gray-500">Type:</dt>
                          <dd className="text-gray-900 capitalize">{selectedAsset.assetType}</dd>
                        </div>
                        <div className="flex justify-between text-sm">
                          <dt className="text-gray-500">Level:</dt>
                          <dd className="text-gray-900">{selectedAsset.level}</dd>
                        </div>
                        <div className="flex justify-between text-sm">
                          <dt className="text-gray-500">Status:</dt>
                          <dd className="flex items-center space-x-1">
                            {getStatusIcon(selectedAsset.status)}
                            <span className="capitalize">{selectedAsset.status}</span>
                          </dd>
                        </div>
                        <div className="flex justify-between text-sm">
                          <dt className="text-gray-500">Criticality:</dt>
                          <dd>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getCriticalityColor(selectedAsset.criticalityRating)}`}>
                              {selectedAsset.criticalityRating}
                            </span>
                          </dd>
                        </div>
                      </dl>
                    </div>
                    
                    {/* Technical Details */}
                    {(selectedAsset.manufacturer || selectedAsset.model || selectedAsset.serialNumber) && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-3">Technical Details</h4>
                        <dl className="space-y-2">
                          {selectedAsset.manufacturer && (
                            <div className="flex justify-between text-sm">
                              <dt className="text-gray-500">Manufacturer:</dt>
                              <dd className="text-gray-900">{selectedAsset.manufacturer}</dd>
                            </div>
                          )}
                          {selectedAsset.model && (
                            <div className="flex justify-between text-sm">
                              <dt className="text-gray-500">Model:</dt>
                              <dd className="text-gray-900">{selectedAsset.model}</dd>
                            </div>
                          )}
                          {selectedAsset.serialNumber && (
                            <div className="flex justify-between text-sm">
                              <dt className="text-gray-500">Serial Number:</dt>
                              <dd className="text-gray-900 font-mono">{selectedAsset.serialNumber}</dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    )}
                    
                    {/* Position */}
                    {selectedAsset.position && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-3">Position</h4>
                        <dl className="space-y-2">
                          {selectedAsset.position.deck && (
                            <div className="flex justify-between text-sm">
                              <dt className="text-gray-500">Deck:</dt>
                              <dd className="text-gray-900">{selectedAsset.position.deck}</dd>
                            </div>
                          )}
                          {selectedAsset.position.area && (
                            <div className="flex justify-between text-sm">
                              <dt className="text-gray-500">Area:</dt>
                              <dd className="text-gray-900">{selectedAsset.position.area}</dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    )}
                    
                    {/* Description */}
                    {selectedAsset.description && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-3">Description</h4>
                        <p className="text-sm text-gray-700">{selectedAsset.description}</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="px-6 py-4 border-t border-gray-200">
                    <div className="grid grid-cols-1 gap-3">
                      <button 
                        onClick={() => handleViewWorkOrders(selectedAsset)}
                        className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center"
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        View Work Orders
                      </button>
                      <button 
                        onClick={() => handleViewInspections(selectedAsset)}
                        className="w-full bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 flex items-center justify-center"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        View Inspections
                      </button>
                      <button 
                        onClick={() => handleViewKPIMetrics(selectedAsset)}
                        className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center"
                      >
                        <BarChart3 className="h-4 w-4 mr-2" />
                        View KPI Metrics
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <Ship className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Asset</h3>
                  <p className="text-sm">Click on any asset in the hierarchy to view its details</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* KPI Metrics Modal */}
        {showKPIModal && selectedAsset && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">KPI Metrics</h2>
                    <p className="text-gray-500">{selectedAsset.name} ({selectedAsset.id})</p>
                  </div>
                  <button 
                    onClick={() => setShowKPIModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Activity className="h-5 w-5 text-blue-600" />
                      <h3 className="font-semibold text-gray-900">Step Count Metrics</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Average Steps:</span>
                        <span className="font-medium">1,245</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Efficiency:</span>
                        <span className="font-medium text-green-600">92%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last 7 Days:</span>
                        <span className="font-medium">8,715 steps</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <MapPin className="h-5 w-5 text-green-600" />
                      <h3 className="font-semibold text-gray-900">Position Analytics</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Most Visited:</span>
                        <span className="font-medium">{selectedAsset.position?.deck || 'Main Deck'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Avg Time/Visit:</span>
                        <span className="font-medium">45 min</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Deck Changes:</span>
                        <span className="font-medium">12/week</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-orange-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="h-5 w-5 text-orange-600" />
                      <h3 className="font-semibold text-gray-900">Time Efficiency</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Avg Work Time:</span>
                        <span className="font-medium">3.2 hours</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Efficiency Score:</span>
                        <span className="font-medium text-green-600">88%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time Saved:</span>
                        <span className="font-medium">25 min/day</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 text-center">
                  <button 
                    onClick={() => window.location.href = `/dashboard?assetId=${selectedAsset.id}`}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    View Full Analytics Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Asset Modal */}
      <AddAssetModal
        isOpen={showAddAssetModal}
        onClose={() => setShowAddAssetModal(false)}
        onAssetAdded={handleAssetAdded}
        existingAssets={assets}
      />
    </div>
  )
}

export default AssetHierarchy