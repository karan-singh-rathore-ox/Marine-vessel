'use client'

import React, { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import { sampleKPIData, oilTankerAssets } from '@/data/assetData'

import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts'
import { 
  Activity, MapPin, Clock, Users, AlertTriangle, 
  TrendingUp, TrendingDown, Target, Ship, Anchor, Compass,
  RefreshCw, Calendar, Filter, Eye, ArrowRight, Shield,
  Droplets, Zap, Thermometer, Wind, Navigation, AlertCircle,
  CheckCircle, FileText, BarChart3
} from 'lucide-react'

interface StatsData {
  totalRecords: number
  averageSteps: number
  averageTime: number
  averageEfficiency: number
  averageOverallScore: number
  totalSteps: number
  totalTime: number
}

interface TrendDataPoint {
  date: string
  averageSteps: number
  averageTime: number
  averageEfficiency: number
  averageScore: number
  workOrderCount: number
}

interface DeckUtilization {
  deck: string
  totalTime: number
  visitCount: number
  averageTime: number
}

interface TopPerformer {
  technician: string
  averageScore: number
  averageSteps: number
  averageEfficiency: number
  workOrderCount: number
}

interface KPIData {
  data: any[]
  stats: StatsData
  trendData: TrendDataPoint[]
  deckUtilization: DeckUtilization[]
  topPerformers: TopPerformer[]
}

interface VesselStatus {
  name: string
  position: { lat: number; lng: number }
  heading: number
  speed: number
  status: 'At Sea' | 'At Anchor' | 'In Port' | 'Dry Dock'
  weather: string
  seaState: number
  temperature: number
  lastUpdate: Date
}

interface ComplianceItem {
  type: 'SOLAS' | 'MARPOL' | 'Class' | 'Flag State'
  description: string
  dueDate: Date
  status: 'compliant' | 'warning' | 'overdue'
  daysRemaining: number
}

const Dashboard = () => {
  const [kpiData, setKpiData] = useState<KPIData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d')
  const [selectedMetric, setSelectedMetric] = useState('all')
  const [lastUpdated, setLastUpdated] = useState(new Date())

  useEffect(() => {
    fetchKPIData()
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchKPIData, 30000)
    return () => clearInterval(interval)
  }, [selectedTimeRange, selectedMetric])

  const fetchKPIData = async () => {
    try {
      setLoading(true)
      const endDate = new Date()
      const startDate = new Date()
      
      switch (selectedTimeRange) {
        case '7d':
          startDate.setDate(endDate.getDate() - 7)
          break
        case '30d':
          startDate.setDate(endDate.getDate() - 30)
          break
        case '90d':
          startDate.setDate(endDate.getDate() - 90)
          break
        default:
          startDate.setDate(endDate.getDate() - 30)
      }

      const response = await fetch(
        `/api/kpi?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}&limit=100`
      )
      
      if (response.ok) {
        const data = await response.json()
        setKpiData(data)
        setLastUpdated(new Date())
      } else {
        // Use enhanced sample data as fallback
        setKpiData(generateEnhancedSampleData())
        setLastUpdated(new Date())
      }
    } catch (error) {
      console.error('Error fetching KPI data:', error)
      // Use enhanced sample data as fallback
      setKpiData(generateEnhancedSampleData())
      setLastUpdated(new Date())
    } finally {
      setLoading(false)
    }
  }

  const generateEnhancedSampleData = (): KPIData => {
    // Generate 30 days of trend data
    const trendData: TrendDataPoint[] = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      trendData.push({
        date: date.toISOString(),
        averageSteps: Math.floor(Math.random() * 400) + 800,
        averageTime: Math.floor(Math.random() * 60) + 120,
        averageEfficiency: Math.floor(Math.random() * 20) + 80,
        averageScore: Math.floor(Math.random() * 15) + 85,
        workOrderCount: Math.floor(Math.random() * 5) + 2
      })
    }

    return {
      data: sampleKPIData,
      stats: {
        totalRecords: 156,
        averageSteps: 1070,
        averageTime: 185,
        averageEfficiency: 92.5,
        averageOverallScore: 89.3,
        totalSteps: 166920,
        totalTime: 28860
      },
      trendData,
      deckUtilization: [
        { deck: 'Engine Room', totalTime: 2450, visitCount: 45, averageTime: 54.4 },
        { deck: 'Main Deck', totalTime: 1890, visitCount: 38, averageTime: 49.7 },
        { deck: 'Cargo Area', totalTime: 1650, visitCount: 25, averageTime: 66.0 },
        { deck: 'Bridge', totalTime: 980, visitCount: 22, averageTime: 44.5 },
        { deck: 'Pump Room', totalTime: 760, visitCount: 18, averageTime: 42.2 },
        { deck: 'Accommodation', totalTime: 420, visitCount: 15, averageTime: 28.0 }
      ],
      topPerformers: [
        { technician: 'Chief Engineer Martinez', averageScore: 96.2, averageSteps: 945, averageEfficiency: 98.1, workOrderCount: 12 },
        { technician: 'Senior Mechanic Johnson', averageScore: 94.8, averageSteps: 1020, averageEfficiency: 95.3, workOrderCount: 15 },
        { technician: '2nd Engineer Chen', averageScore: 92.1, averageSteps: 1150, averageEfficiency: 91.7, workOrderCount: 18 },
        { technician: 'ETO Wilson', averageScore: 91.3, averageSteps: 890, averageEfficiency: 93.2, workOrderCount: 14 },
        { technician: 'Deck Engineer Smith', averageScore: 89.7, averageSteps: 1280, averageEfficiency: 88.9, workOrderCount: 16 }
      ]
    }
  }

  if (loading && !kpiData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="pt-20">
          <Navbar />
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading Maritime Dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const stats = kpiData?.stats || {
    totalRecords: 0,
    averageSteps: 0,
    averageTime: 0,
    averageEfficiency: 0,
    averageOverallScore: 0,
    totalSteps: 0,
    totalTime: 0
  }
  
  const trendData = kpiData?.trendData || []
  const deckUtilization = kpiData?.deckUtilization || []
  const topPerformers = kpiData?.topPerformers || []

  // Enhanced real-time vessel data
  const vesselStatus: VesselStatus = {
    name: 'M/T Ocean Pioneer',
    position: { lat: 25.2744, lng: 55.2962 }, // Arabian Gulf
    heading: 145,
    speed: 12.3,
    status: 'At Sea',
    weather: 'Clear Skies',
    seaState: 2,
    temperature: 32,
    lastUpdate: lastUpdated
  }

  // Compliance tracking
  const complianceItems: ComplianceItem[] = [
    {
      type: 'SOLAS',
      description: 'Safety Equipment Annual Survey',
      dueDate: new Date('2025-06-15'),
      status: 'compliant',
      daysRemaining: 132
    },
    {
      type: 'MARPOL',
      description: 'IOPP Certificate Renewal',
      dueDate: new Date('2025-03-20'),
      status: 'warning',
      daysRemaining: 45
    },
    {
      type: 'Class',
      description: 'Intermediate Survey',
      dueDate: new Date('2025-02-28'),
      status: 'warning',
      daysRemaining: 25
    },
    {
      type: 'Flag State',
      description: 'Annual Flag State Inspection',
      dueDate: new Date('2025-02-10'),
      status: 'overdue',
      daysRemaining: -5
    }
  ]

  // Enhanced time distribution with maritime context
  const timeDistribution = [
    { name: 'Maintenance Work', value: 65, color: '#10b981' },
    { name: 'Safety Inspections', value: 18, color: '#f59e0b' },
    { name: 'Transit/Movement', value: 10, color: '#6366f1' },
    { name: 'Documentation', value: 5, color: '#8b5cf6' },
    { name: 'Downtime', value: 2, color: '#ef4444' }
  ]

  // KPI Performance Radar Data
  const kpiRadarData = [
    { metric: 'Step Efficiency', current: 85, target: 100 },
    { metric: 'Position Optimization', current: 92, target: 100 },
    { metric: 'Time Management', current: Math.round(stats.averageEfficiency), target: 100 },
    { metric: 'Safety Compliance', current: 96, target: 100 },
    { metric: 'Quality Score', current: Math.round(stats.averageOverallScore), target: 100 },
    { metric: 'Resource Utilization', current: 88, target: 100 }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="pt-20">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Enhanced Header with Vessel Status */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-start space-x-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Maritime Operations Dashboard</h1>
                <p className="text-gray-600">Real-time KPI monitoring and compliance tracking</p>
              </div>
              
              {/* Live Vessel Status */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Ship className="h-8 w-8 text-blue-600" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{vesselStatus.name}</p>
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <span className="flex items-center">
                        <Navigation className="h-3 w-3 mr-1" />
                        {vesselStatus.speed} kts
                      </span>
                      <span className="flex items-center">
                        <Compass className="h-3 w-3 mr-1" />
                        {vesselStatus.heading}°
                      </span>
                      <span className="flex items-center">
                        <Anchor className="h-3 w-3 mr-1" />
                        {vesselStatus.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={fetchKPIData}
                disabled={loading}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
              
              <div className="text-sm text-gray-500 flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                Updated: {lastUpdated.toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Compliance Status Banner */}
          <div className="bg-gradient-to-r from-red-50 to-yellow-50 border-l-4 border-red-400 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 mr-3 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800">Compliance Alert</h3>
                <p className="text-sm text-red-700 mt-1">
                  Flag State Annual Inspection overdue by 5 days. Immediate action required to maintain port access.
                </p>
                <div className="mt-2">
                  <button className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Activity className="h-5 w-5 text-blue-600" />
                    <h3 className="text-sm font-semibold text-gray-700">Step Counting </h3>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(stats.averageSteps || 0).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">Avg steps per maintenance task</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-green-600 text-sm font-medium">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +12%
                  </div>
                  <p className="text-xs text-gray-500 mt-1">efficiency gain</p>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: '85%' }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Target: 1,200 steps</span>
                  <span>85% optimal</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <MapPin className="h-5 w-5 text-green-600" />
                    <h3 className="text-sm font-semibold text-gray-700">Deck Position </h3>
                  </div>
                  <p className="text-xl font-bold text-gray-900">Engine Room</p>
                  <p className="text-sm text-gray-500">Most utilized area today</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-blue-600 text-sm font-medium">
                    <span>92%</span>
                    <span className="ml-1">coverage</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">deck utilization</p>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="text-xs text-gray-600">
                  <div className="flex justify-between items-center">
                    <span>Active: 3 technicians</span>
                    <span className="text-green-600 font-medium">Optimal</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Clock className="h-5 w-5 text-orange-600" />
                    <h3 className="text-sm font-semibold text-gray-700">Time Efficiency </h3>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(stats.averageEfficiency || 0)}%
                  </p>
                  <p className="text-sm text-gray-500">Average time efficiency</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-green-600 text-sm font-medium">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +8.1%
                  </div>
                  <p className="text-xs text-gray-500 mt-1">improvement</p>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-orange-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, stats.averageEfficiency || 0)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Target: 90%</span>
                  <span>{stats.averageEfficiency >= 90 ? 'Exceeded' : 'In Progress'}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Shield className="h-5 w-5 text-red-600" />
                    <h3 className="text-sm font-semibold text-gray-700">Safety & Compliance</h3>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">98.2%</p>
                  <p className="text-sm text-gray-500">Overall safety score</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-red-600 text-sm font-medium">
                    <AlertTriangle className="h-4 w-4 mr-1" />
                    1 Overdue
                  </div>
                  <p className="text-xs text-gray-500 mt-1">inspection</p>
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Analytics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* KPI Performance Radar */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900"> Performance Matrix</h3>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Target className="h-4 w-4" />
                  <span>Multi-dimensional Analysis</span>
                </div>
              </div>
              
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={kpiRadarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis angle={0} domain={[0, 100]} tick={false} />
                  <Radar 
                    name="Current" 
                    dataKey="current" 
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Radar 
                    name="Target" 
                    dataKey="target" 
                    stroke="#ef4444" 
                    strokeDasharray="5 5"
                    fill="transparent"
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Optimization Focus:</strong> Position tracking shows most improvement opportunity.
                  Consider implementing RFID-based location monitoring.
                </p>
              </div>
            </div>

            {/* Environmental & Operational Context */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Environmental Impact on </h3>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Thermometer className="h-4 w-4" />
                  <span>Context Analysis</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <Thermometer className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Temperature</span>
                  </div>
                  <p className="text-lg font-bold text-blue-900">{vesselStatus.temperature}°C</p>
                  <p className="text-xs text-blue-700">+15% work efficiency impact</p>
                </div>
                
                <div className="bg-green-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <Wind className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-900">Sea State</span>
                  </div>
                  <p className="text-lg font-bold text-green-900">State {vesselStatus.seaState}</p>
                  <p className="text-xs text-green-700">Minimal deck impact</p>
                </div>
                
                <div className="bg-yellow-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <Droplets className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-900">Weather</span>
                  </div>
                  <p className="text-lg font-bold text-yellow-900">{vesselStatus.weather}</p>
                  <p className="text-xs text-yellow-700">Optimal conditions</p>
                </div>
                
                <div className="bg-purple-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <Navigation className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-900">Vessel Motion</span>
                  </div>
                  <p className="text-lg font-bold text-purple-900">Stable</p>
                  <p className="text-xs text-purple-700">No work restrictions</p>
                </div>
              </div>
              
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>Environmental Advantage:</strong> Current conditions optimal for maintenance work.
                  Efficiency expected to be 15% above baseline.
                </p>
              </div>
            </div>
          </div>

          {/* Compliance Dashboard */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Regulatory Compliance Status</h3>
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <span className="text-sm text-gray-600">Maritime Regulations</span>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {complianceItems.map((item, index) => (
                  <div key={index} className={`p-4 rounded-lg border-l-4 ${
                    item.status === 'compliant' ? 'bg-green-50 border-green-400' :
                    item.status === 'warning' ? 'bg-yellow-50 border-yellow-400' :
                    'bg-red-50 border-red-400'
                  }`}>
                    <div className="flex items-center space-x-2 mb-2">
                      <div className={`w-2 h-2 rounded-full ${
                        item.status === 'compliant' ? 'bg-green-500' :
                        item.status === 'warning' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}></div>
                      <span className="text-sm font-medium text-gray-900">{item.type}</span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{item.description}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">
                        Due: {item.dueDate.toLocaleDateString()}
                      </span>
                      <span className={`font-medium ${
                        item.status === 'compliant' ? 'text-green-600' :
                        item.status === 'warning' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {item.daysRemaining > 0 ? `${item.daysRemaining} days` : 
                         item.daysRemaining === 0 ? 'Due today' : 
                         `${Math.abs(item.daysRemaining)} days overdue`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Enhanced Secondary Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Maritime-focused Deck Utilization */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Deck Utilization</h3>
                <MapPin className="h-5 w-5 text-blue-600" />
              </div>
              
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={deckUtilization}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="deck" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip formatter={(value: any) => [value + ' min', 'Total Time']} />
                  <Bar dataKey="totalTime" fill="#0ea5e9" />
                </BarChart>
              </ResponsiveContainer>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Hot Spot:</strong> Engine Room showing high utilization. 
                  Consider scheduling coordination to prevent congestion.
                </p>
              </div>
            </div>

            {/* Time Distribution - Maritime Context */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Work Distribution</h3>
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={timeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {timeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => value + '%'} />
                </PieChart>
              </ResponsiveContainer>
              
              <div className="mt-4 space-y-2">
                {timeDistribution.map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-gray-700">{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Maritime Professionals */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Top Performers</h3>
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              
              <div className="space-y-4">
                {topPerformers.slice(0, 5).map((performer, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        index === 0 ? 'bg-yellow-500' : 
                        index === 1 ? 'bg-gray-400' : 
                        index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-gray-900">{performer.technician}</p>
                        <p className="text-sm text-gray-500">{performer.workOrderCount} maintenance tasks</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{performer.averageScore}</p>
                      <p className="text-sm text-gray-500">KPI Score</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <button className="w-full text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center justify-center">
                  View All Personnel <ArrowRight className="ml-1 h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Maritime KPI Alerts */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Maritime KPI Alerts & Insights</h3>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <span className="text-sm text-gray-600">Real-time Monitoring</span>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <Activity className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-800">Step Count Optimization Alert</p>
                    <p className="text-sm text-yellow-700">
                      Engine Room maintenance showing 1,750+ steps - 40% above optimal. Consider tool pre-positioning.
                    </p>
                    <div className="mt-2 flex items-center space-x-3 text-xs text-yellow-600">
                      <span>Asset: Main Engine</span>
                      <span>Engineer: Martinez</span>
                      <span>Impact: 25min delay</span>
                    </div>
                  </div>
                  <button className="bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700">
                    Optimize
                  </button>
                </div>
                
                <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg border border-green-200">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-800">Compliance Achievement</p>
                    <p className="text-sm text-green-700">
                      SOLAS safety inspection completed 20% faster than planned - exceeding maritime standards.
                    </p>
                    <div className="mt-2 flex items-center space-x-3 text-xs text-green-600">
                      <span>Type: SOLAS Safety</span>
                      <span>Inspector: Chief Officer</span>
                      <span>Efficiency: 120%</span>
                    </div>
                  </div>
                  <button className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">
                    Review
                  </button>
                </div>
                
                <div className="flex items-start space-x-3 p-4 bg-red-50 rounded-lg border border-red-200">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800">Regulatory Compliance Risk</p>
                    <p className="text-sm text-red-700">
                      Flag State inspection overdue. Vessel may face port restrictions if not completed within 48 hours.
                    </p>
                    <div className="mt-2 flex items-center space-x-3 text-xs text-red-600">
                      <span>Type: Flag State</span>
                      <span>Due: 5 days ago</span>
                      <span>Risk: Port restrictions</span>
                    </div>
                  </div>
                  <button className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">
                    Urgent Action
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard