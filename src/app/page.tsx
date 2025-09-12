'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Ship, BarChart3, Wrench, FileText, MapPin, 
  Activity, Clock, Users, Target, ArrowRight,
  CheckCircle, AlertTriangle, TrendingUp, RefreshCw,
  Eye, ChevronRight
} from 'lucide-react'

interface LiveKPIData {
  steps: {
    current: number
    target: number
    efficiency: number
    trend: 'up' | 'down' | 'stable'
  }
  position: {
    currentDeck: string
    currentArea: string
    timeSpentHere: number
    deckChanges: number
  }
  time: {
    totalTime: number
    plannedTime: number
    efficiency: number
    remaining: number
  }
  lastUpdated: Date
}

export default function HomePage() {
  const [liveKPI, setLiveKPI] = useState<LiveKPIData | null>(null)
  const [loading, setLoading] = useState(false)

  // Fetch live KPI data
  const fetchLiveKPI = async () => {
    setLoading(true)
    try {
      // Simulate live data - replace with actual API call
      const simulatedData: LiveKPIData = {
        steps: {
          current: Math.floor(Math.random() * 400) + 900,
          target: 1200,
          efficiency: Math.floor(Math.random() * 20) + 80,
          trend: Math.random() > 0.5 ? 'up' : 'down'
        },
        position: {
          currentDeck: ['Engine Room', 'Main Deck', 'Bridge', 'Pump Room'][Math.floor(Math.random() * 4)],
          currentArea: ['Work Station', 'Equipment Bay', 'Control Room'][Math.floor(Math.random() * 3)],
          timeSpentHere: Math.floor(Math.random() * 45) + 15,
          deckChanges: Math.floor(Math.random() * 4) + 1
        },
        time: {
          totalTime: Math.floor(Math.random() * 120) + 90,
          plannedTime: 180,
          efficiency: Math.floor(Math.random() * 15) + 85,
          remaining: Math.floor(Math.random() * 60) + 30
        },
        lastUpdated: new Date()
      }
      
      setLiveKPI(simulatedData)
    } catch (error) {
      console.error('Error fetching live KPI:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLiveKPI()
    // Auto-refresh every 15 seconds
    const interval = setInterval(fetchLiveKPI, 15000)
    return () => clearInterval(interval)
  }, [])

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return '↗'
      case 'down': return '↘'
      default: return '→'
    }
  }

  const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return 'text-green-600'
      case 'down': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const features = [
    {
      icon: <Ship className="h-8 w-8 text-blue-600" />,
      title: "Complete vessel Hierarchy",
      description: "Multi-level vessel structure from vessel to components with 39 items across 5 levels",
      link: "/assets",
      stats: "39 Assets"
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-green-600" />,
      title: "KPI Dashboard",
      description: "Real-time monitoring of steps, position tracking, and time efficiency metrics",
      link: "/dashboard",
      stats: "Live Data"
    },
    {
      icon: <Wrench className="h-8 w-8 text-orange-600" />,
      title: "Work Order Management",
      description: "Comprehensive work order tracking with corrective and preventive workflows",
      link: "/workorders",
      stats: "3 Active"
    },
    {
      icon: <FileText className="h-8 w-8 text-purple-600" />,
      title: "Inspection Checklists",
      description: "SOLAS, MARPOL, and VIQ7 compliant inspection procedures",
      link: "/inspections",
      stats: "5 Scheduled"
    },
    {
      icon: <MapPin className="h-8 w-8 text-red-600" />,
      title: "Position Tracking",
      description: "Deck-by-deck movement tracking and optimization analytics",
      link: "/dashboard",
      stats: "Real-time"
    },
    {
      icon: <Activity className="h-8 w-8 text-indigo-600" />,
      title: "Performance Analytics",
      description: "Advanced analytics for maintenance efficiency and resource optimization",
      link: "/dashboard",
      stats: "88% Avg"
    }
  ]

  const stats = [
    { label: "Vessel", value: "1", description: "M/T Ocean Pioneer" },
    { label: "Areas", value: "7", description: "Major vessel sections" },
    { label: "Systems", value: "10", description: "Critical systems" },
    { label: "Equipment", value: "10", description: "Key equipment items" },
    { label: "Components", value: "11", description: "Critical components" },
    { label: "Total Assets", value: "39", description: "Complete hierarchy" }
  ]

  const recentAlerts = [
    {
      type: "success",
      icon: <CheckCircle className="h-5 w-5 text-green-500" />,
      title: "Navigation Inspection Completed",
      description: "Monthly SOLAS compliance check completed successfully",
      time: "2 hours ago"
    },
    {
      type: "warning",
      icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
      title: "High Step Count Alert",
      description: "Technician exceeded optimal steps - consider route optimization",
      time: "5 minutes ago"
    },
    {
      type: "info",
      icon: <Activity className="h-5 w-5 text-blue-500" />,
      title: "KPI Target Achieved",
      description: "Time efficiency exceeded 90% target for this week",
      time: "1 hour ago"
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Advanced Vessel Management
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Complete oil tanke vessel hierarchy with real-time KPI tracking and performance analytics
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/dashboard" 
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center"
              >
                View Dashboard <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link 
                href="/assets" 
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors flex items-center justify-center"
              >
                Explore Vessel's Assets <Ship className="ml-2 h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live KPI Dashboard Section */}
      <section className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Live KPI Dashboard</h2>
              <p className="text-gray-600">Real-time monitoring of the 3 priority KPIs for maintenance optimization</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={fetchLiveKPI}
                disabled={loading}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <span className="text-sm text-gray-500">
                {liveKPI && `Updated: ${liveKPI.lastUpdated.toLocaleTimeString()}`}
              </span>
            </div>
          </div>
          
          {liveKPI ? (
            <>
              {/* Main KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                {/* KPI 1: Step Counting */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-blue-600 rounded-lg">
                        <Activity className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Step Counting</h3>
                        <p className="text-sm text-gray-600">Movement Efficiency</p>
                      </div>
                    </div>
                    <span className={`text-lg font-bold ${getTrendColor(liveKPI.steps.trend)}`}>
                      {getTrendIcon(liveKPI.steps.trend)}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-bold text-gray-900">
                        {liveKPI.steps.current.toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-600">
                        / {liveKPI.steps.target.toLocaleString()} target
                      </span>
                    </div>
                    
                    <div className="w-full bg-blue-200 rounded-full h-3">
                      <div 
                        className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (liveKPI.steps.current / liveKPI.steps.target) * 100)}%` }}
                      ></div>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Efficiency:</span>
                      <span className={`font-semibold ${liveKPI.steps.efficiency >= 90 ? 'text-green-600' : liveKPI.steps.efficiency >= 75 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {liveKPI.steps.efficiency}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* KPI 2: Position on Deck */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-green-600 rounded-lg">
                        <MapPin className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Position on Deck</h3>
                        <p className="text-sm text-gray-600">Location Tracking</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-green-600">
                      {liveKPI.position.deckChanges} changes
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="bg-white rounded-lg p-3 border border-green-200">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-gray-900">{liveKPI.position.currentDeck}</p>
                          <p className="text-sm text-gray-600">{liveKPI.position.currentArea}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-green-600">{liveKPI.position.timeSpentHere}m</p>
                          <p className="text-xs text-gray-500">here</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Deck Changes Today:</span>
                      <span className={`font-semibold ${liveKPI.position.deckChanges <= 3 ? 'text-green-600' : liveKPI.position.deckChanges <= 5 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {liveKPI.position.deckChanges}
                      </span>
                    </div>
                  </div>
                </div>

                {/* KPI 3: Time Tracking */}
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-orange-600 rounded-lg">
                        <Clock className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Time Tracking</h3>
                        <p className="text-sm text-gray-600">Work Efficiency</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-orange-600">
                      {liveKPI.time.efficiency}%
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Elapsed:</span>
                      <span className="font-semibold text-gray-900">{liveKPI.time.totalTime} min</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Planned:</span>
                      <span className="font-semibold text-gray-900">{liveKPI.time.plannedTime} min</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Remaining:</span>
                      <span className="font-semibold text-orange-600">{liveKPI.time.remaining} min</span>
                    </div>
                    
                    <div className="w-full bg-orange-200 rounded-full h-3">
                      <div 
                        className="bg-orange-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (liveKPI.time.totalTime / liveKPI.time.plannedTime) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Link 
                    href="/dashboard" 
                    className="flex items-center justify-center space-x-2 bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg p-4 transition-all"
                  >
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-gray-900">Full Dashboard</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Link>
                  
                  <Link 
                    href="/workorders" 
                    className="flex items-center justify-center space-x-2 bg-white hover:bg-orange-50 border border-gray-200 hover:border-orange-300 rounded-lg p-4 transition-all"
                  >
                    <Wrench className="h-5 w-5 text-orange-600" />
                    <span className="font-medium text-gray-900">Active Work Orders</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Link>
                  
                  <Link 
                    href="/assets" 
                    className="flex items-center justify-center space-x-2 bg-white hover:bg-purple-50 border border-gray-200 hover:border-purple-300 rounded-lg p-4 transition-all"
                  >
                    <Ship className="h-5 w-5 text-purple-600" />
                    <span className="font-medium text-gray-900">Asset Hierarchy</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Link>
                  
                  <Link 
                    href="/inspections" 
                    className="flex items-center justify-center space-x-2 bg-white hover:bg-green-50 border border-gray-200 hover:border-green-300 rounded-lg p-4 transition-all"
                  >
                    <FileText className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-gray-900">Scheduled Inspections</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading live KPI data...</p>
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Asset Hierarchy Overview</h2>
            <p className="text-lg text-gray-600">Complete multi-level structure for comprehensive asset management</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center p-6 bg-white rounded-lg hover:shadow-md transition-shadow">
                <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm font-medium text-gray-700 mb-1">{stat.label}</div>
                <div className="text-xs text-gray-500">{stat.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">System Features</h2>
            <p className="text-lg text-gray-600">Comprehensive tools for maritime asset management and compliance</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Link key={index} href={feature.link} className="block">
                <div className="bg-gray-50 rounded-lg p-6 hover:shadow-lg hover:bg-white transition-all duration-200 h-full">
                  <div className="flex items-center mb-4">
                    {feature.icon}
                    <h3 className="text-xl font-semibold text-gray-900 ml-3">{feature.title}</h3>
                  </div>
                  <p className="text-gray-600 mb-4">{feature.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-blue-600 font-medium">
                      Learn more <ArrowRight className="ml-2 h-4 w-4" />
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full font-medium">
                      {feature.stats}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Activity Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Recent Activity</h2>
            <p className="text-lg text-gray-600">Latest updates from your vessel operations</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recentAlerts.map((alert, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {alert.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">{alert.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                    <p className="text-xs text-gray-400">{alert.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link 
              href="/dashboard" 
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              View All Activity <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Status Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <CheckCircle className="h-12 w-12 text-green-400 mr-4" />
              <div className="text-left">
                <h2 className="text-2xl font-bold">System Status: Operational</h2>
                <p className="text-blue-100">All systems running normally</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">99.9%</div>
                <div className="text-blue-100">Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">100ms</div>
                <div className="text-blue-100">Response Time</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">24/7</div>
                <div className="text-blue-100">Monitoring</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <Ship className="h-8 w-8 text-blue-400" />
                <span className="text-xl font-bold">M/T Ocean Pioneer</span>
              </div>
              <p className="text-gray-400">
                Advanced vessel management system for maritime operations with comprehensive KPI tracking.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/dashboard" className="hover:text-white transition-colors">KPI Dashboard</Link></li>
                <li><Link href="/assets" className="hover:text-white transition-colors">Asset Hierarchy</Link></li>
                <li><Link href="/workorders" className="hover:text-white transition-colors">Work Orders</Link></li>
                <li><Link href="/inspections" className="hover:text-white transition-colors">Inspections</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">System Info</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Version 1.0.0</li>
                <li>Next.js 14 + MongoDB</li>
                <li>Real-time Analytics</li>
                <li>Maritime Compliance</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Marine Vessel Asset Management System. Built for maritime excellence.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}