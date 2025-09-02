'use client'

import React, { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'

import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart
} from 'recharts'
import { 
  Activity, MapPin, Clock, Users, AlertTriangle, 
  TrendingUp, TrendingDown, Target, Ship, Zap,
  RefreshCw, Calendar, Filter, Eye, ArrowRight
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
      }
    } catch (error) {
      console.error('Error fetching KPI data:', error)
    } finally {
      setLoading(false)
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
              <p className="mt-4 text-gray-600">Loading KPI Dashboard...</p>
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

  // Sample real-time data (in production, this would come from WebSocket or polling)
  const realTimeData = {
    activeWorkOrders: 3,
    techniciansOnDuty: 8,
    currentStepsTotal: 2450,
    averageWorkTime: 185,
    safetyScore: 98.5,
    vesselStatus: 'At Anchor',
    lastUpdated: lastUpdated.toLocaleTimeString()
  }

  const timeDistribution = [
    { name: 'Actual Work', value: 68, color: '#10b981' },
    { name: 'Travel', value: 15, color: '#f59e0b' },
    { name: 'Preparation', value: 12, color: '#6366f1' },
    { name: 'Documentation', value: 3, color: '#8b5cf6' },
    { name: 'Delays', value: 2, color: '#ef4444' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="pt-20">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Performance Dashboard</h1>
              <p className="text-gray-600">Comprehensive analytics for the 3 priority KPIs</p>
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
                Updated: {realTimeData.lastUpdated}
              </div>
            </div>
          </div>

          {/* Real-time Status Cards - Focused on 3 KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Activity className="h-5 w-5 text-blue-600" />
                    <h3 className="text-sm font-semibold text-gray-700">Step Counting</h3>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(stats.averageSteps || 0).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">Average steps per task</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-green-600 text-sm font-medium">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +5.2%
                  </div>
                  <p className="text-xs text-gray-500 mt-1">vs target</p>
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
                  <span>Target: 1,200</span>
                  <span>85% efficiency</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <MapPin className="h-5 w-5 text-green-600" />
                    <h3 className="text-sm font-semibold text-gray-700">Position on Deck</h3>
                  </div>
                  <p className="text-xl font-bold text-gray-900">Engine Room</p>
                  <p className="text-sm text-gray-500">Most utilized deck</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-orange-600 text-sm font-medium">
                    <span>3</span>
                    <span className="ml-1">changes</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">today</p>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="text-xs text-gray-600">
                  <div className="flex justify-between items-center">
                    <span>Current: Engine Room (45 min)</span>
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
                    <h3 className="text-sm font-semibold text-gray-700">Time Efficiency</h3>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(stats.averageEfficiency || 0)}%
                  </p>
                  <p className="text-sm text-gray-500">Average efficiency</p>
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
          </div>

          {/* Detailed Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Steps Trend Chart */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Step Count Analysis</h3>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Activity className="h-4 w-4" />
                  <span>Optimization Opportunities</span>
                </div>
              </div>
              
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value: any) => [value?.toLocaleString() + ' steps', 'Steps']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="averageSteps" 
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.1}
                  />
                </AreaChart>
              </ResponsiveContainer>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Insight:</strong> Peak efficiency observed between 800-1200 steps per task. 
                  Consider route optimization for tasks exceeding 1500 steps.
                </p>
              </div>
            </div>

            {/* Time vs Efficiency Chart */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Time vs Efficiency</h3>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Clock className="h-4 w-4" />
                  <span>Performance Correlation</span>
                </div>
              </div>
              
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis yAxisId="time" orientation="left" />
                  <YAxis yAxisId="efficiency" orientation="right" />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <Line 
                    yAxisId="time"
                    type="monotone" 
                    dataKey="averageTime" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    name="Avg Time (min)"
                  />
                  <Line 
                    yAxisId="efficiency"
                    type="monotone" 
                    dataKey="averageEfficiency" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Efficiency (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
              
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>Insight:</strong> Efficiency increases when work duration stays between 90-180 minutes. 
                  Break longer tasks into segments.
                </p>
              </div>
            </div>
          </div>

          {/* Secondary Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Deck Utilization */}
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
                  <Tooltip formatter={(value: any) => [value + ' minutes', 'Time Spent']} />
                  <Bar dataKey="totalTime" fill="#0ea5e9" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Time Distribution */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Time Distribution</h3>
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

            {/* Top Performers */}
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
                        <p className="text-sm text-gray-500">{performer.workOrderCount} work orders</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{performer.averageScore}</p>
                      <p className="text-sm text-gray-500">Score</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <button className="w-full text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center justify-center">
                  View All Technicians <ArrowRight className="ml-1 h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Recent Alerts - Focused on KPIs */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">KPI-Based Alerts</h3>
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <Activity className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-800">High Step Count Alert</p>
                    <p className="text-sm text-yellow-700">
                      Work Order WO-2025-003 showing 1,750+ steps - 40% above optimal range
                    </p>
                    <div className="mt-2 flex items-center space-x-3 text-xs text-yellow-600">
                      <span>Asset: Fire Pump System</span>
                      <span>Technician: John Smith</span>
                      <span>5 minutes ago</span>
                    </div>
                  </div>
                  <button className="text-yellow-600 hover:text-yellow-800 text-sm font-medium">
                    Optimize Route
                  </button>
                </div>
                
                <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <MapPin className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-800">Deck Position Optimization</p>
                    <p className="text-sm text-blue-700">
                      Multiple technicians in Engine Room - consider task coordination to reduce conflicts
                    </p>
                    <div className="mt-2 flex items-center space-x-3 text-xs text-blue-600">
                      <span>Location: Engine Room</span>
                      <span>3 active technicians</span>
                      <span>12 minutes ago</span>
                    </div>
                  </div>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    Coordinate Tasks
                  </button>
                </div>
                
                <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg border border-green-200">
                  <Clock className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-800">Time Efficiency Achievement</p>
                    <p className="text-sm text-green-700">
                      Navigation system inspection completed 20% faster than planned time - 95% efficiency
                    </p>
                    <div className="mt-2 flex items-center space-x-3 text-xs text-green-600">
                      <span>Work Order: WO-2025-002</span>
                      <span>Technician: Mike Johnson</span>
                      <span>1 hour ago</span>
                    </div>
                  </div>
                  <button className="text-green-600 hover:text-green-800 text-sm font-medium">
                    View Details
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