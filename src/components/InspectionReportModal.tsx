'use client'

import React, { useState, useEffect } from 'react'
import { X, TrendingUp, MapPin, Clock, Activity, AlertCircle, CheckCircle, Download, Share2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, RadialBarChart, RadialBar } from 'recharts'
import LiveInspectionTracker from '@/components/LiveInspectionTracker'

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
}

interface InspectionReportModalProps {
  isOpen: boolean
  onClose: () => void
  inspection: Inspection
}

interface KPIData {
  countingSteps: {
    current: number
    target: number
    completion: number
    trend: number[]
    stepDetails: Array<{
      stepNumber: number
      description: string
      status: 'completed' | 'pending'
      timestamp: string | null
      notes: string | null
    }>
  }
  deckPosition: {
    areasInspected: number
    totalAreas: number
    coverage: number
    positions: Array<{
      area: string
      deck: string
      completed: boolean
      timestamp: string
    }>
    vesselLayout: {
      vesselType: string
      length: number
      beam: number
      areas: Array<{
        id: string
        x: number
        y: number
        width: number
        height: number
        name: string
      }>
    }
  }
  timeTaken: {
    actualTime: number
    plannedTime: number
    efficiency: number
    breakdown: Array<{
      phase: string
      planned: number
      actual: number
    }>
    milestones: Array<{
      name: string
      time: string
      status: 'completed' | 'in_progress' | 'pending'
    }>
  }
  summary: {
    overallScore: number
    riskLevel: 'low' | 'medium' | 'high'
    recommendations: string[]
    nextActions: string[]
  }
}

const InspectionReportModal: React.FC<InspectionReportModalProps> = ({ 
  isOpen, 
  onClose, 
  inspection 
}) => {
  const [kpiData, setKpiData] = useState<KPIData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [showLiveTracker, setShowLiveTracker] = useState(true)

  useEffect(() => {
    if (isOpen && inspection) {
      generateKPIData()
    }
  }, [isOpen, inspection])

  const generateKPIData = () => {
    setLoading(true)
    
    // Simulate API call with more comprehensive data
    setTimeout(() => {
      const mockKPIData: KPIData = {
        countingSteps: {
          current: inspection.status === 'completed' ? 48 : Math.floor(Math.random() * 40) + 8,
          target: 48,
          completion: inspection.status === 'completed' ? 100 : Math.floor(Math.random() * 80) + 15,
          trend: [0, 8, 16, 24, 30, 36, 42, 48].map(v => 
            inspection.status === 'completed' ? v : Math.min(v, Math.floor(Math.random() * 35) + 5)
          ),
          stepDetails: generateStepDetails(inspection.type, inspection.status)
        },
        deckPosition: {
          areasInspected: inspection.status === 'completed' ? 10 : Math.floor(Math.random() * 7) + 3,
          totalAreas: 10,
          coverage: inspection.status === 'completed' ? 100 : Math.floor(Math.random() * 70) + 25,
          positions: [
            { area: 'Bridge', deck: 'Navigation Deck', completed: true, timestamp: '09:15' },
            { area: 'Main Deck', deck: 'Weather Deck', completed: true, timestamp: '09:45' },
            { area: 'Cargo Area', deck: 'Tank Top', completed: inspection.status === 'completed', timestamp: '10:30' },
            { area: 'Pump Room', deck: 'Tank Top', completed: inspection.status === 'completed', timestamp: '11:15' },
            { area: 'Engine Room', deck: 'Engine Room', completed: inspection.status === 'completed', timestamp: '12:00' },
            { area: 'Steering Gear', deck: 'Steering Deck', completed: inspection.status === 'completed', timestamp: '13:30' },
            { area: 'Accommodation', deck: 'Superstructure', completed: inspection.status === 'completed', timestamp: '14:15' },
            { area: 'Safety Equipment', deck: 'Boat Deck', completed: inspection.status === 'completed', timestamp: '15:00' },
            { area: 'Mooring Station', deck: 'Forecastle', completed: inspection.status === 'completed', timestamp: '15:30' },
            { area: 'Emergency Equipment', deck: 'Various', completed: inspection.status === 'completed', timestamp: '16:00' }
          ],
          vesselLayout: {
            vesselType: 'Oil Tanker - M/T Ocean Pioneer',
            length: 274,
            beam: 48,
            areas: [
              { id: 'bridge', x: 45, y: 5, width: 10, height: 8, name: 'Bridge' },
              { id: 'accommodation', x: 40, y: 15, width: 20, height: 15, name: 'Accommodation' },
              { id: 'cargo1', x: 10, y: 35, width: 15, height: 30, name: 'Cargo #1-4' },
              { id: 'cargo2', x: 25, y: 35, width: 15, height: 30, name: 'Cargo #5-8' },
              { id: 'cargo3', x: 40, y: 35, width: 15, height: 30, name: 'Cargo #9-12' },
              { id: 'pump', x: 55, y: 45, width: 8, height: 10, name: 'Pump Room' },
              { id: 'engine', x: 65, y: 35, width: 20, height: 25, name: 'Engine Room' },
              { id: 'steering', x: 85, y: 45, width: 10, height: 8, name: 'Steering' }
            ]
          }
        },
        timeTaken: {
          actualTime: inspection.status === 'completed' ? 420 : Math.floor(Math.random() * 250) + 120,
          plannedTime: 420, // 7 hours
          efficiency: inspection.status === 'completed' ? 96 : Math.floor(Math.random() * 35) + 55,
          breakdown: [
            { phase: 'Preparation', planned: 60, actual: inspection.status === 'completed' ? 50 : 35 },
            { phase: 'Safety Briefing', planned: 30, actual: inspection.status === 'completed' ? 25 : 20 },
            { phase: 'Documentation Review', planned: 45, actual: inspection.status === 'completed' ? 40 : 30 },
            { phase: 'Field Inspection', planned: 240, actual: inspection.status === 'completed' ? 260 : 150 },
            { phase: 'Report Generation', planned: 45, actual: inspection.status === 'completed' ? 45 : 10 }
          ],
          milestones: [
            { name: 'Inspection Started', time: '09:00', status: 'completed' },
            { name: 'Safety Briefing Complete', time: '09:30', status: inspection.status === 'scheduled' ? 'pending' : 'completed' },
            { name: 'Documentation Reviewed', time: '10:15', status: inspection.status === 'completed' ? 'completed' : inspection.status === 'in_progress' ? 'in_progress' : 'pending' },
            { name: 'Field Inspection Started', time: '11:00', status: inspection.status === 'completed' ? 'completed' : 'pending' },
            { name: 'Critical Areas Inspected', time: '14:00', status: inspection.status === 'completed' ? 'completed' : 'pending' },
            { name: 'Final Documentation', time: '16:00', status: inspection.status === 'completed' ? 'completed' : 'pending' }
          ]
        },
        summary: {
          overallScore: inspection.status === 'completed' ? 92 : Math.floor(Math.random() * 30) + 60,
          riskLevel: inspection.status === 'overdue' ? 'high' : inspection.priority === 'critical' ? 'medium' : 'low',
          recommendations: generateRecommendations(inspection),
          nextActions: generateNextActions(inspection)
        }
      }
      
      setKpiData(mockKPIData)
      setLoading(false)
    }, 1200) // Slightly longer loading to show the professional loading state
  }
  
  const generateStepDetails = (type: string, status: string) => {
    const baseSteps = [
      'Pre-inspection Safety Assessment',
      'Inspector Briefing & Orientation',
      'Documentation and Records Review',
      'Equipment Calibration Check',
      'Initial Visual Inspection',
      'System Functional Testing',
      'Safety Equipment Verification',
      'Compliance Standards Check',
      'Deficiency Assessment',
      'Corrective Action Planning',
      'Final Verification',
      'Report Documentation'
    ]

    const typeSpecificSteps: { [key: string]: string[] } = {
      'SOLAS': [
        'Life-Saving Equipment Inspection',
        'Fire Detection System Check',
        'Emergency Communication Test',
        'Structural Fire Protection Review',
        'Escape Route Verification',
        'Emergency Drill Assessment'
      ],
      'MARPOL': [
        'Oil Pollution Prevention Check',
        'Cargo Transfer System Inspection',
        'Ballast Water Management Review',
        'Air Pollution Control Assessment',
        'Waste Management Verification',
        'Environmental Compliance Check'
      ],
      'VIQ7': [
        'Navigation Systems Assessment',
        'Bridge Resource Management',
        'Cargo Handling Procedures',
        'Mooring Equipment Check',
        'Port State Control Readiness',
        'Crew Competency Review'
      ],
      'Class': [
        'Structural Survey',
        'Machinery Condition Assessment',
        'Hull Integrity Check',
        'Classification Certificate Review',
        'Statutory Requirements Verification',
        'Renewal Survey Preparation'
      ],
      'Internal': [
        'Company Policy Compliance',
        'SMS Implementation Check',
        'KPI Performance Review',
        'Training Records Verification',
        'Incident Reporting Assessment',
        'Continuous Improvement Planning'
      ]
    }

    const allSteps = [...baseSteps, ...(typeSpecificSteps[type] || [])]
    const completedSteps = status === 'completed' ? allSteps.length : 
                          status === 'in_progress' ? Math.floor(allSteps.length * 0.6) :
                          status === 'scheduled' ? 0 : Math.floor(allSteps.length * 0.3)

    return allSteps.map((step, index) => ({
      stepNumber: index + 1,
      description: step,
      status: (index < completedSteps ? 'completed' : 'pending') as 'completed' | 'pending',
      timestamp: index < completedSteps ? generateTimeStamp(index) : null,
      notes: index < completedSteps ? getStepNotes(step, type) : null
    }))
  }

  const generateTimeStamp = (index: number): string => {
    const startHour = 9
    const hour = startHour + Math.floor(index * 0.5)
    const minute = (index * 30) % 60
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
  }

  const getStepNotes = (step: string, type: string): string => {
    const notes = [
      'Completed satisfactorily',
      'No deficiencies found',
      'Minor observation noted',
      'Documentation updated',
      'Crew cooperation excellent',
      'Equipment functioning properly'
    ]
    return notes[Math.floor(Math.random() * notes.length)]
  }

  const generateRecommendations = (inspection: Inspection): string[] => {
    const recommendations: string[] = []
    
    switch (inspection.status) {
      case 'completed':
        recommendations.push('Schedule follow-up inspection as per regulatory requirements')
        recommendations.push('Update maintenance schedules based on findings')
        break
      case 'in_progress':
        recommendations.push('Maintain focus on critical safety systems')
        recommendations.push('Ensure all areas are thoroughly documented')
        break
      case 'overdue':
        recommendations.push('URGENT: Complete inspection immediately to avoid compliance issues')
        recommendations.push('Notify relevant authorities of delay')
        break
      default:
        recommendations.push('Prepare inspection checklist and coordinate with crew')
    }

    if (inspection.priority === 'critical') {
      recommendations.push('Priority focus on life-safety and environmental protection systems')
    }

    return recommendations
  }

  const generateNextActions = (inspection: Inspection): string[] => {
    const actions: string[] = []
    
    switch (inspection.status) {
      case 'scheduled':
        actions.push('Coordinate with vessel crew for inspection timing')
        actions.push('Prepare inspection equipment and documentation')
        actions.push('Review previous inspection reports and recommendations')
        actions.push('Brief inspection team on specific requirements')
        break
      case 'in_progress':
        actions.push('Continue systematic inspection of remaining areas')
        actions.push('Document all findings in real-time')
        actions.push('Maintain safety protocols throughout inspection')
        actions.push('Coordinate with vessel operations to minimize disruption')
        break
      case 'completed':
        actions.push('Distribute final inspection report to stakeholders')
        actions.push('Schedule follow-up actions for any deficiencies found')
        actions.push('Update asset maintenance schedules based on findings')
        actions.push('Plan next inspection cycle and set calendar reminders')
        break
      case 'overdue':
        actions.push('IMMEDIATE: Schedule emergency inspection session')
        actions.push('Notify management and regulatory bodies of delay')
        actions.push('Assess and document compliance risks')
        actions.push('Implement temporary risk mitigation measures')
        break
    }
    
    return actions
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'in_progress': return 'text-blue-600 bg-blue-100'
      case 'scheduled': return 'text-gray-600 bg-gray-100'
      case 'overdue': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600'
    if (percentage >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-600 bg-green-100 border-green-200'
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200'
      case 'high': return 'text-red-600 bg-red-100 border-red-200'
      default: return 'text-gray-600 bg-gray-100 border-gray-200'
    }
  }

  const exportReport = () => {
    // Simulate report export
    const reportData = {
      inspection: inspection,
      kpi: kpiData,
      generatedAt: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { 
      type: 'application/json' 
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `inspection-kpi-report-${inspection.id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-7xl w-full mx-4 max-h-[98vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Maritime Inspection KPI Dashboard</h2>
              <div className="flex items-center space-x-4 mt-2">
                <span className="text-gray-600 font-mono">{inspection.id}</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(inspection.status)}`}>
                  {inspection.status.replace('_', ' ').toUpperCase()}
                </span>
                <span className="text-gray-500">{inspection.title}</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-500">{inspection.assetName}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={exportReport}
                className="p-2 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50"
                title="Export Report"
              >
                <Download className="h-5 w-5" />
              </button>
              <button 
                onClick={() => alert('Share functionality would be implemented here')}
                className="p-2 text-gray-400 hover:text-green-600 rounded-md hover:bg-green-50"
                title="Share Report"
              >
                <Share2 className="h-5 w-5" />
              </button>
              <button 
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
                <p className="mt-6 text-lg text-gray-600 font-medium">Loading Maritime KPI Analytics...</p>
                <p className="mt-2 text-sm text-gray-500">Analyzing inspection data and generating reports</p>
              </div>
            </div>
          ) : kpiData ? (
            <>
              {/* Live Tracker */}
              {showLiveTracker && (
                <div className="mb-6">
                  <LiveInspectionTracker
                    inspectionId={inspection.id}
                    status={inspection.status}
                    isActive={inspection.status === 'in_progress' || inspection.status === 'completed'}
                  />
                </div>
              )}

              {/* Tabs */}
              <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'overview' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Overview Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('counting')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'counting' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  KPI 1: Counting Steps
                </button>
                <button
                  onClick={() => setActiveTab('position')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'position' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  KPI 2: Deck Position
                </button>
                <button
                  onClick={() => setActiveTab('timing')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'timing' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  KPI 3: Time Taken
                </button>
              </div>

              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Executive Summary */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Executive Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getProgressColor(kpiData.summary.overallScore)}`}>
                          {kpiData.summary.overallScore}%
                        </div>
                        <div className="text-sm text-gray-600">Overall Score</div>
                      </div>
                      <div className="text-center">
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(kpiData.summary.riskLevel)}`}>
                          {kpiData.summary.riskLevel.toUpperCase()} RISK
                        </div>
                        <div className="text-sm text-gray-600 mt-1">Risk Assessment</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {kpiData.deckPosition.areasInspected}/{kpiData.deckPosition.totalAreas}
                        </div>
                        <div className="text-sm text-gray-600">Areas Complete</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {Math.floor(kpiData.timeTaken.actualTime / 60)}h {kpiData.timeTaken.actualTime % 60}m
                        </div>
                        <div className="text-sm text-gray-600">Time Invested</div>
                      </div>
                    </div>
                  </div>

                  {/* KPI Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Counting Steps KPI */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Activity className="h-5 w-5 text-blue-600 mr-2" />
                          Counting Steps
                        </h3>
                        <span className={`text-2xl font-bold ${getProgressColor(kpiData.countingSteps.completion)}`}>
                          {kpiData.countingSteps.completion}%
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Progress:</span>
                          <span className="font-medium">{kpiData.countingSteps.current} / {kpiData.countingSteps.target}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div 
                            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${kpiData.countingSteps.completion}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500">
                          Inspection checklist and procedure completion tracking
                        </p>
                        <div className="text-center">
                          <ResponsiveContainer width="100%" height={80}>
                            <LineChart data={kpiData.countingSteps.trend.map((value, index) => ({ 
                              time: index, 
                              steps: value
                            }))}>
                              <Line type="monotone" dataKey="steps" stroke="#3B82F6" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Deck Position KPI */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <MapPin className="h-5 w-5 text-green-600 mr-2" />
                          Deck Coverage
                        </h3>
                        <span className={`text-2xl font-bold ${getProgressColor(kpiData.deckPosition.coverage)}`}>
                          {kpiData.deckPosition.coverage}%
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Areas:</span>
                          <span className="font-medium">{kpiData.deckPosition.areasInspected} / {kpiData.deckPosition.totalAreas}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div 
                            className="bg-green-600 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${kpiData.deckPosition.coverage}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500">
                          Vessel area coverage and location-based inspection progress
                        </p>
                        <div className="text-center">
                          <ResponsiveContainer width="100%" height={80}>
                            <PieChart>
                              <Pie
                                data={[
                                  { name: 'Completed', value: kpiData.deckPosition.areasInspected, fill: '#10B981' },
                                  { name: 'Remaining', value: kpiData.deckPosition.totalAreas - kpiData.deckPosition.areasInspected, fill: '#E5E7EB' }
                                ]}
                                cx="50%"
                                cy="50%"
                                innerRadius={15}
                                outerRadius={30}
                                paddingAngle={2}
                                dataKey="value"
                              >
                                <Cell fill="#10B981" />
                                <Cell fill="#E5E7EB" />
                              </Pie>
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Time Efficiency KPI */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Clock className="h-5 w-5 text-orange-600 mr-2" />
                          Time Efficiency
                        </h3>
                        <span className={`text-2xl font-bold ${getProgressColor(kpiData.timeTaken.efficiency)}`}>
                          {kpiData.timeTaken.efficiency}%
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Time Used:</span>
                          <span className="font-medium">{Math.floor(kpiData.timeTaken.actualTime / 60)}h {kpiData.timeTaken.actualTime % 60}m</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div 
                            className="bg-orange-600 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, (kpiData.timeTaken.actualTime / kpiData.timeTaken.plannedTime) * 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500">
                          Time efficiency and resource utilization tracking
                        </p>
                        <div className="text-center">
                          <ResponsiveContainer width="100%" height={80}>
                            <RadialBarChart data={[{ value: kpiData.timeTaken.efficiency }]} innerRadius="40%" outerRadius="80%">
                              <RadialBar dataKey="value" fill="#F59E0B" />
                            </RadialBarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Comprehensive Progress Chart */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Real-time Inspection Progress Timeline</h3>
                    <ResponsiveContainer width="100%" height={350}>
                      <LineChart data={kpiData.countingSteps.trend.map((value, index) => ({ 
                        time: `${9 + Math.floor(index * 0.75)}:00`, 
                        completed: value,
                        target: kpiData.countingSteps.target,
                        areas: Math.min(kpiData.deckPosition.areasInspected, Math.floor(index * 1.2)),
                        efficiency: Math.min(100, index * 12)
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" />
                        <YAxis />
                        <Tooltip 
                          formatter={(value, name) => [
                            value,
                            name === 'completed' ? 'Steps Completed' :
                            name === 'target' ? 'Target Steps' :
                            name === 'areas' ? 'Areas Inspected' : 'Efficiency %'
                          ]}
                        />
                        <Line type="monotone" dataKey="completed" stroke="#3B82F6" strokeWidth={3} name="Steps Completed" />
                        <Line type="monotone" dataKey="target" stroke="#EF4444" strokeDasharray="5 5" name="Target" />
                        <Line type="monotone" dataKey="areas" stroke="#10B981" strokeWidth={2} name="Areas" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Recommendations and Next Actions */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
                        Recommendations
                      </h3>
                      <ul className="space-y-2">
                        {kpiData.summary.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-gray-700">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <AlertCircle className="h-5 w-5 text-orange-600 mr-2" />
                        Next Actions
                      </h3>
                      <ul className="space-y-2">
                        {kpiData.summary.nextActions.map((action, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <div className="w-4 h-4 rounded-full border-2 border-orange-500 mt-0.5 flex-shrink-0"></div>
                            <span className="text-sm text-gray-700">{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Counting Steps Tab */}
              {activeTab === 'counting' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Step Completion Analysis</h3>
                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <div className="text-2xl font-bold text-blue-600">{kpiData.countingSteps.current}</div>
                            <div className="text-xs text-gray-500">Completed</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-gray-900">{kpiData.countingSteps.target}</div>
                            <div className="text-xs text-gray-500">Target</div>
                          </div>
                          <div>
                            <div className={`text-2xl font-bold ${getProgressColor(kpiData.countingSteps.completion)}`}>
                              {kpiData.countingSteps.completion}%
                            </div>
                            <div className="text-xs text-gray-500">Progress</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-6">
                          <div 
                            className="bg-blue-600 h-6 rounded-full transition-all duration-700 flex items-center justify-end pr-2"
                            style={{ width: `${kpiData.countingSteps.completion}%` }}
                          >
                            <span className="text-white text-xs font-medium">
                              {kpiData.countingSteps.completion}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Trend</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={kpiData.countingSteps.trend.map((value, index) => ({ 
                          time: `${9 + Math.floor(index)}:00`, 
                          steps: value,
                          target: kpiData.countingSteps.target
                        }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="time" />
                          <YAxis />
                          <Tooltip />
                          <Line type="monotone" dataKey="steps" stroke="#3B82F6" strokeWidth={3} />
                          <Line type="monotone" dataKey="target" stroke="#EF4444" strokeDasharray="5 5" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Detailed Steps List */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Inspection Steps</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                      {kpiData.countingSteps.stepDetails.map((step, index) => (
                        <div key={step.stepNumber} className={`flex items-center space-x-3 p-3 rounded-lg border ${
                          step.status === 'completed' ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                        }`}>
                          <div className="flex-shrink-0">
                            {step.status === 'completed' ? (
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            ) : (
                              <div className="h-5 w-5 border-2 border-gray-300 rounded-full flex items-center justify-center">
                                <span className="text-xs text-gray-500">{step.stepNumber}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${step.status === 'completed' ? 'text-green-900' : 'text-gray-600'}`}>
                              {step.description}
                            </p>
                            {step.timestamp && (
                              <p className="text-xs text-green-600 mt-1">
                                Completed at {step.timestamp}
                              </p>
                            )}
                            {step.notes && (
                              <p className="text-xs text-gray-500 mt-1">
                                {step.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Deck Position Tab */}
              {activeTab === 'position' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Area Coverage Overview</h3>
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Completed Areas', value: kpiData.deckPosition.areasInspected, fill: '#10B981' },
                              { name: 'Remaining Areas', value: kpiData.deckPosition.totalAreas - kpiData.deckPosition.areasInspected, fill: '#E5E7EB' }
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            <Cell fill="#10B981" />
                            <Cell fill="#E5E7EB" />
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="text-center mt-4">
                        <p className="text-3xl font-bold text-green-600">{kpiData.deckPosition.coverage}%</p>
                        <p className="text-sm text-gray-600">Area Coverage Complete</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {kpiData.deckPosition.areasInspected} of {kpiData.deckPosition.totalAreas} areas inspected
                        </p>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Inspection Areas Progress</h3>
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {kpiData.deckPosition.positions.map((position, index) => (
                          <div key={index} className={`flex items-center justify-between p-3 rounded-lg border ${
                            position.completed ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                          }`}>
                            <div className="flex items-center space-x-3">
                              {position.completed ? (
                                <CheckCircle className="h-5 w-5 text-green-600" />
                              ) : (
                                <Clock className="h-5 w-5 text-gray-400" />
                              )}
                              <div>
                                <p className={`text-sm font-medium ${position.completed ? 'text-green-900' : 'text-gray-600'}`}>
                                  {position.area}
                                </p>
                                <p className="text-xs text-gray-500">{position.deck}</p>
                              </div>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded ${
                              position.completed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {position.timestamp}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Vessel Layout Visualization */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Vessel Layout & Inspection Progress - {kpiData.deckPosition.vesselLayout.vesselType}
                    </h3>
                    <div className="bg-gradient-to-b from-blue-50 to-blue-100 rounded-lg p-6">
                      <div className="relative bg-white border-2 border-blue-300 rounded-lg mx-auto" style={{ height: '400px', maxWidth: '800px' }}>
                        {/* Vessel Outline */}
                        <div className="absolute inset-2 border-2 border-gray-300 rounded-lg">
                          {/* Render vessel areas */}
                          {kpiData.deckPosition.vesselLayout.areas.map((area) => {
                            const isCompleted = kpiData.deckPosition.positions.find(p => 
                              p.area.toLowerCase().includes(area.name.toLowerCase()) || 
                              area.name.toLowerCase().includes(p.area.toLowerCase())
                            )?.completed || false
                            
                            return (
                              <div
                                key={area.id}
                                className={`absolute border-2 rounded flex items-center justify-center text-xs font-medium cursor-pointer transition-all ${
                                  isCompleted 
                                    ? 'bg-green-500 border-green-600 text-white shadow-lg' 
                                    : 'bg-yellow-200 border-yellow-400 text-yellow-800 hover:bg-yellow-300'
                                }`}
                                style={{
                                  left: `${area.x}%`,
                                  top: `${area.y}%`,
                                  width: `${area.width}%`,
                                  height: `${area.height}%`
                                }}
                                title={`${area.name} - ${isCompleted ? 'Completed' : 'Pending'}`}
                              >
                                <div className="text-center">
                                  {isCompleted && <CheckCircle className="h-3 w-3 mx-auto mb-1" />}
                                  <span className="block leading-tight">{area.name}</span>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                        
                        {/* Vessel Direction Indicator */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
                          <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-blue-600"></div>
                          <p className="text-xs text-blue-600 font-semibold mt-1">BOW</p>
                        </div>
                        
                        {/* Legend */}
                        <div className="absolute bottom-2 right-2 text-xs space-y-1">
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-green-500 rounded border"></div>
                            <span>Completed</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-yellow-200 border border-yellow-400 rounded"></div>
                            <span>Pending</span>
                          </div>
                        </div>
                        
                        {/* Vessel Specifications */}
                        <div className="absolute bottom-2 left-2 text-xs text-gray-600">
                          <p>LOA: {kpiData.deckPosition.vesselLayout.length}m</p>
                          <p>Beam: {kpiData.deckPosition.vesselLayout.beam}m</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Time Taken Tab */}
              {activeTab === 'timing' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Time Efficiency Analysis</h3>
                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <div className="text-xl font-bold text-orange-600">
                              {Math.floor(kpiData.timeTaken.actualTime / 60)}h {kpiData.timeTaken.actualTime % 60}m
                            </div>
                            <div className="text-xs text-gray-500">Actual Time</div>
                          </div>
                          <div>
                            <div className="text-xl font-bold text-gray-900">
                              {Math.floor(kpiData.timeTaken.plannedTime / 60)}h {kpiData.timeTaken.plannedTime % 60}m
                            </div>
                            <div className="text-xs text-gray-500">Planned Time</div>
                          </div>
                          <div>
                            <div className={`text-xl font-bold ${getProgressColor(kpiData.timeTaken.efficiency)}`}>
                              {kpiData.timeTaken.efficiency}%
                            </div>
                            <div className="text-xs text-gray-500">Efficiency</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-6">
                          <div 
                            className="bg-orange-600 h-6 rounded-full transition-all duration-700 flex items-center justify-end pr-2"
                            style={{ width: `${Math.min(100, kpiData.timeTaken.efficiency)}%` }}
                          >
                            <span className="text-white text-xs font-medium">
                              {kpiData.timeTaken.efficiency}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Phase-wise Time Breakdown</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={kpiData.timeTaken.breakdown}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="phase" />
                          <YAxis />
                          <Tooltip formatter={(value) => [`${value} minutes`, '']} />
                          <Bar dataKey="planned" fill="#E5E7EB" name="Planned" />
                          <Bar dataKey="actual" fill="#F59E0B" name="Actual" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Detailed Time Analysis */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Phase Analysis</h3>
                    <div className="space-y-4">
                      {kpiData.timeTaken.breakdown.map((phase, index) => {
                        const variance = phase.actual - phase.planned
                        const variancePercent = Math.round((variance / phase.planned) * 100)
                        
                        return (
                          <div key={phase.phase} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex justify-between items-center mb-3">
                              <h4 className="font-medium text-gray-900">{phase.phase}</h4>
                              <div className="text-sm text-gray-600 text-right">
                                <div>Actual: {phase.actual}min | Planned: {phase.planned}min</div>
                                <div className={`font-semibold ${
                                  variance <= 0 ? 'text-green-600' : variance <= phase.planned * 0.1 ? 'text-yellow-600' : 'text-red-600'
                                }`}>
                                  {variance > 0 ? '+' : ''}{variance}min ({variancePercent > 0 ? '+' : ''}{variancePercent}%)
                                </div>
                              </div>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                              <div 
                                className={`h-3 rounded-full transition-all duration-300 ${
                                  phase.actual <= phase.planned ? 'bg-green-600' : 
                                  phase.actual <= phase.planned * 1.1 ? 'bg-yellow-500' : 'bg-red-600'
                                }`}
                                style={{ width: `${Math.min(100, (phase.actual / Math.max(phase.planned, phase.actual)) * 100)}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-xs text-gray-500">
                              <span>
                                Status: {phase.actual <= phase.planned ? 'On schedule' : 
                                       phase.actual <= phase.planned * 1.1 ? 'Slight delay' : 'Behind schedule'}
                              </span>
                              <span>
                                Efficiency: {Math.round((phase.planned / phase.actual) * 100)}%
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Milestones Timeline */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Inspection Milestones Timeline</h3>
                    <div className="space-y-4">
                      {kpiData.timeTaken.milestones.map((milestone, index) => (
                        <div key={index} className="flex items-center space-x-4">
                          <div className={`w-4 h-4 rounded-full border-2 ${
                            milestone.status === 'completed' ? 'bg-green-500 border-green-500' :
                            milestone.status === 'in_progress' ? 'bg-blue-500 border-blue-500' :
                            'bg-gray-200 border-gray-300'
                          }`}>
                            {milestone.status === 'completed' && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div className="flex-1 flex justify-between items-center">
                            <span className={`font-medium ${
                              milestone.status === 'completed' ? 'text-green-900' :
                              milestone.status === 'in_progress' ? 'text-blue-900' :
                              'text-gray-600'
                            }`}>
                              {milestone.name}
                            </span>
                            <div className="text-right">
                              <span className="text-sm text-gray-600">{milestone.time}</span>
                              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                                milestone.status === 'completed' ? 'bg-green-100 text-green-800' :
                                milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {milestone.status.replace('_', ' ')}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          ): null}

          {/* Footer */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200 mt-6">
            <div className="text-sm text-gray-500">
              <p>Report generated: {new Date().toLocaleString()}</p>
              <p>Inspector: {inspection.inspector} | Asset: {inspection.assetName}</p>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowLiveTracker(!showLiveTracker)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                {showLiveTracker ? 'Hide' : 'Show'} Live Tracker
              </button>
              <button 
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Close
              </button>
              <button 
                onClick={exportReport}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Export Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InspectionReportModal