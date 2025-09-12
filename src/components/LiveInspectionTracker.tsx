'use client'

import React, { useState, useEffect } from 'react'
import { MapPin, Clock, Thermometer, Wind, Waves, Navigation, Signal, User } from 'lucide-react'

interface LiveMetrics {
  currentLocation: string
  lastUpdate: string
  inspectorStatus: 'Active' | 'Completed' | 'Scheduled'
  vesselPosition: {
    latitude: number
    longitude: number
    heading: number
    speed: number
  }
  environmentalConditions: {
    weather: string
    seaState: number
    windSpeed: number
    temperature: number
  }
}

interface LiveInspectionTrackerProps {
  inspectionId: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'overdue'
  isActive?: boolean
}

const LiveInspectionTracker: React.FC<LiveInspectionTrackerProps> = ({ 
  inspectionId, 
  status,
  isActive = false 
}) => {
  const [liveMetrics, setLiveMetrics] = useState<LiveMetrics | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date())

  useEffect(() => {
    if (isActive && (status === 'in_progress' || status === 'completed')) {
      // Simulate live connection
      setIsConnected(true)
      
      // Generate initial live metrics
      generateLiveMetrics()
      
      // Update every 30 seconds for demonstration
      const interval = setInterval(() => {
        generateLiveMetrics()
        setLastUpdateTime(new Date())
      }, 30000)
      
      return () => clearInterval(interval)
    } else {
      setIsConnected(false)
    }
  }, [isActive, status, inspectionId])

  const generateLiveMetrics = () => {
    const mockMetrics: LiveMetrics = {
      currentLocation: getCurrentLocation(status),
      lastUpdate: new Date().toISOString(),
      inspectorStatus: status === 'in_progress' ? 'Active' : status === 'completed' ? 'Completed' : 'Scheduled',
      vesselPosition: {
        latitude: 25.2744 + (Math.random() - 0.5) * 0.01, // Small variations around Arabian Gulf
        longitude: 55.2962 + (Math.random() - 0.5) * 0.01,
        heading: Math.floor(Math.random() * 360),
        speed: Math.floor(Math.random() * 8) + 5 // 5-13 knots
      },
      environmentalConditions: {
        weather: getRandomWeather(),
        seaState: Math.floor(Math.random() * 3) + 1, // 1-3 (calm to moderate)
        windSpeed: Math.floor(Math.random() * 10) + 8, // 8-18 knots
        temperature: Math.floor(Math.random() * 6) + 28 // 28-34°C
      }
    }
    
    setLiveMetrics(mockMetrics)
  }

  const getCurrentLocation = (status: string): string => {
    const locations = [
      'Bridge - Navigation Console',
      'Main Deck - Port Side',
      'Cargo Area - Tank #3',
      'Pump Room - Central Bay',
      'Engine Room - Main Engine',
      'Steering Gear Room',
      'Accommodation - Safety Station',
      'Boat Deck - LSA Station'
    ]
    
    if (status === 'completed') return 'Inspection Complete'
    if (status !== 'in_progress') return 'Not Active'
    
    return locations[Math.floor(Math.random() * locations.length)]
  }

  const getRandomWeather = (): string => {
    const conditions = ['Clear Skies', 'Partly Cloudy', 'Overcast', 'Light Breeze', 'Calm Seas']
    return conditions[Math.floor(Math.random() * conditions.length)]
  }

  const getSignalStrength = (): number => {
    return Math.floor(Math.random() * 2) + 3 // 3-4 bars
  }

  const formatCoordinates = (lat: number, lon: number): string => {
    const latDir = lat >= 0 ? 'N' : 'S'
    const lonDir = lon >= 0 ? 'E' : 'W'
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lon).toFixed(4)}°${lonDir}`
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'text-green-600 bg-green-100'
      case 'Completed': return 'text-blue-600 bg-blue-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (!isActive || !liveMetrics) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 border-2 border-dashed border-gray-300">
        <div className="text-center">
          <Signal className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">Live tracking not active</p>
          <p className="text-xs text-gray-400">Available for in-progress inspections</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Signal className={`h-5 w-5 mr-2 ${isConnected ? 'text-green-500' : 'text-red-500'}`} />
          Live Inspection Tracker
        </h3>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-xs text-gray-500">
            {isConnected ? 'Connected' : 'Offline'}
          </span>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-gray-50 rounded-lg p-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <User className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-gray-900">Inspector Status</p>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(liveMetrics.inspectorStatus)}`}>
                {liveMetrics.inspectorStatus}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Last Update</p>
            <p className="text-sm font-mono">{lastUpdateTime.toLocaleTimeString()}</p>
          </div>
        </div>
      </div>

      {/* Current Location */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <MapPin className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">Current Location</span>
          </div>
          <p className="text-sm text-blue-800 font-medium">{liveMetrics.currentLocation}</p>
          <p className="text-xs text-blue-600 mt-1">
            {formatCoordinates(liveMetrics.vesselPosition.latitude, liveMetrics.vesselPosition.longitude)}
          </p>
        </div>

        <div className="bg-green-50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <Navigation className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-900">Vessel Status</span>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <div>
              <span className="text-xs text-green-600">Speed:</span>
              <span className="font-medium text-green-800 ml-1">{liveMetrics.vesselPosition.speed} kts</span>
            </div>
            <div>
              <span className="text-xs text-green-600">Heading:</span>
              <span className="font-medium text-green-800 ml-1">{liveMetrics.vesselPosition.heading}°</span>
            </div>
          </div>
        </div>
      </div>

      {/* Environmental Conditions */}
      <div className="bg-gray-50 rounded-lg p-3">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Environmental Conditions</h4>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="flex items-center space-x-2">
            <div className="p-1 bg-yellow-100 rounded">
              <Thermometer className="h-3 w-3 text-yellow-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Temperature</p>
              <p className="text-sm font-medium">{liveMetrics.environmentalConditions.temperature}°C</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="p-1 bg-blue-100 rounded">
              <Wind className="h-3 w-3 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Wind</p>
              <p className="text-sm font-medium">{liveMetrics.environmentalConditions.windSpeed} kts</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="p-1 bg-cyan-100 rounded">
              <Waves className="h-3 w-3 text-cyan-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Sea State</p>
              <p className="text-sm font-medium">{liveMetrics.environmentalConditions.seaState}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="p-1 bg-green-100 rounded">
              <Clock className="h-3 w-3 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Weather</p>
              <p className="text-sm font-medium">{liveMetrics.environmentalConditions.weather}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Signal Strength Indicator */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          <Signal className="h-4 w-4 text-gray-500" />
          <span className="text-xs text-gray-500">Signal Strength</span>
          <div className="flex space-x-1">
            {[1, 2, 3, 4].map((bar) => (
              <div
                key={bar}
                className={`w-1 h-3 rounded-full ${
                  bar <= getSignalStrength() ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
        
        <div className="text-xs text-gray-500">
          Inspection ID: {inspectionId}
        </div>
      </div>

      {/* Auto-refresh indicator */}
      <div className="mt-2 text-center">
        <p className="text-xs text-gray-400">
          Updates automatically every 30 seconds • Next update in {30 - (new Date().getSeconds() % 30)}s
        </p>
      </div>
    </div>
  )
}

export default LiveInspectionTracker