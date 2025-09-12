import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/mongodb'
import Inspection from '@/models/Inspection'

// Define the inspection interface to match your data structure
interface InspectionData {
  id: string
  title: string
  status: string
  type: string
  assetName: string
  inspector: string
  scheduledDate: Date | string
  completedDate?: Date | string
  priority: string
  [key: string]: any // Allow additional properties
}

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const inspectionId = searchParams.get('id')
    
    if (!inspectionId) {
      return NextResponse.json(
        { success: false, error: 'Inspection ID is required' },
        { status: 400 }
      )
    }
    
    // Get the inspection details
    const inspection = await Inspection.findOne({ id: inspectionId }).lean() as InspectionData | null
    
    if (!inspection) {
      return NextResponse.json(
        { success: false, error: 'Inspection not found' },
        { status: 404 }
      )
    }

    // Generate realistic KPI data based on inspection status and type
    const kpiData = generateKPIData(inspection)
    
    return NextResponse.json({
      success: true,
      data: kpiData,
      inspection: {
        id: inspection.id,
        title: inspection.title,
        status: inspection.status,
        type: inspection.type,
        assetName: inspection.assetName,
        inspector: inspection.inspector,
        scheduledDate: inspection.scheduledDate,
        completedDate: inspection.completedDate
      }
    })
    
  } catch (error) {
    console.error('Error fetching KPI data:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch KPI data' },
      { status: 500 }
    )
  }
}

function generateKPIData(inspection: InspectionData) {
  const isCompleted = inspection.status === 'completed'
  const isInProgress = inspection.status === 'in_progress'
  const isOverdue = inspection.status === 'overdue'
  
  // Generate different KPI patterns based on inspection type
  const inspectionTypeMultiplier = getTypeMultiplier(inspection.type)
  
  // Counting Steps KPI
  const targetSteps = Math.floor(40 + (inspectionTypeMultiplier * 20))
  const currentSteps = isCompleted 
    ? targetSteps 
    : isInProgress 
      ? Math.floor(targetSteps * (0.3 + Math.random() * 0.4))
      : Math.floor(targetSteps * 0.1)
      
  const completion = Math.floor((currentSteps / targetSteps) * 100)
  
  // Generate realistic progress trend
  const trendSteps = []
  for (let i = 0; i <= 8; i++) {
    if (i === 0) {
      trendSteps.push(0)
    } else if (isCompleted) {
      trendSteps.push(Math.floor((targetSteps / 8) * i))
    } else if (isInProgress) {
      const progress = Math.min(currentSteps, Math.floor((targetSteps / 8) * i * 0.7))
      trendSteps.push(progress)
    } else {
      trendSteps.push(0)
    }
  }
  
  // Deck Position KPI
  const totalAreas = getAreasForInspectionType(inspection.type)
  const areasInspected = isCompleted 
    ? totalAreas.length 
    : isInProgress 
      ? Math.floor(totalAreas.length * 0.6)
      : 0
      
  const coverage = Math.floor((areasInspected / totalAreas.length) * 100)
  
  // Generate position data
  const positions = totalAreas.map((area, index) => ({
    area: area.name,
    deck: area.deck,
    completed: index < areasInspected,
    timestamp: generateTimeStamp(index, isCompleted, isInProgress)
  }))
  
  // Time Taken KPI
  const plannedTime = 300 + (inspectionTypeMultiplier * 120) // 5-9 hours
  const actualTime = isCompleted 
    ? Math.floor(plannedTime * (0.85 + Math.random() * 0.3))
    : isInProgress 
      ? Math.floor(plannedTime * 0.4)
      : 0
      
  const efficiency = actualTime > 0 ? Math.floor((plannedTime / actualTime) * 100) : 0
  
  // Time breakdown
  const breakdown = [
    {
      phase: 'Preparation',
      planned: Math.floor(plannedTime * 0.15),
      actual: isCompleted ? Math.floor(plannedTime * 0.12) : isInProgress ? Math.floor(plannedTime * 0.1) : 0
    },
    {
      phase: 'Inspection',
      planned: Math.floor(plannedTime * 0.7),
      actual: isCompleted ? Math.floor(plannedTime * 0.72) : isInProgress ? Math.floor(plannedTime * 0.25) : 0
    },
    {
      phase: 'Documentation',
      planned: Math.floor(plannedTime * 0.15),
      actual: isCompleted ? Math.floor(plannedTime * 0.16) : isInProgress ? Math.floor(plannedTime * 0.05) : 0
    }
  ]
  
  // Real-time metrics for live tracking
  const liveMetrics = {
    currentLocation: positions.find(p => !p.completed)?.area || 'Completed',
    lastUpdate: new Date().toISOString(),
    inspectorStatus: isInProgress ? 'Active' : isCompleted ? 'Completed' : 'Scheduled',
    vesselPosition: {
      latitude: 25.2744 + (Math.random() - 0.5) * 0.1, // Arabian Gulf
      longitude: 55.2962 + (Math.random() - 0.5) * 0.1,
      heading: Math.floor(Math.random() * 360),
      speed: Math.floor(Math.random() * 12) + 3 // 3-15 knots
    },
    environmentalConditions: {
      weather: getRandomWeather(),
      seaState: Math.floor(Math.random() * 4) + 1,
      windSpeed: Math.floor(Math.random() * 15) + 5,
      temperature: Math.floor(Math.random() * 10) + 25
    }
  }
  
  return {
    countingSteps: {
      current: currentSteps,
      target: targetSteps,
      completion,
      trend: trendSteps,
      stepDetails: generateStepDetails(inspection.type, currentSteps)
    },
    deckPosition: {
      areasInspected,
      totalAreas: totalAreas.length,
      coverage,
      positions,
      vesselLayout: generateVesselLayout(inspection.type)
    },
    timeTaken: {
      actualTime,
      plannedTime,
      efficiency: Math.min(100, efficiency),
      breakdown,
      milestones: generateMilestones(inspection, isCompleted, isInProgress)
    },
    liveMetrics,
    summary: {
      overallScore: Math.floor((completion + coverage + Math.min(100, efficiency)) / 3),
      riskLevel: calculateRiskLevel(inspection, completion, coverage, efficiency),
      recommendations: generateRecommendations(inspection, completion, coverage, efficiency),
      nextActions: generateNextActions(inspection.status, inspection.type)
    }
  }
}

function getTypeMultiplier(type: string): number {
  switch (type) {
    case 'SOLAS': return 1.5
    case 'MARPOL': return 1.3
    case 'VIQ7': return 1.8
    case 'Class': return 1.2
    case 'Internal': return 1.0
    default: return 1.0
  }
}

function getAreasForInspectionType(type: string) {
  const commonAreas = [
    { name: 'Bridge', deck: 'Navigation Deck' },
    { name: 'Main Deck', deck: 'Weather Deck' },
    { name: 'Cargo Area', deck: 'Tank Top' },
    { name: 'Pump Room', deck: 'Tank Top' },
    { name: 'Engine Room', deck: 'Engine Room' },
    { name: 'Steering Gear', deck: 'Steering Deck' },
    { name: 'Accommodation', deck: 'Superstructure' },
    { name: 'Safety Equipment', deck: 'Boat Deck' }
  ]
  
  switch (type) {
    case 'SOLAS':
      return [
        ...commonAreas,
        { name: 'Fire Station', deck: 'Engine Room' },
        { name: 'LSA Storage', deck: 'Boat Deck' }
      ]
    case 'VIQ7':
      return [
        ...commonAreas,
        { name: 'Mooring Deck', deck: 'Forecastle' },
        { name: 'Manifold Area', deck: 'Cargo Deck' }
      ]
    default:
      return commonAreas
  }
}

function generateTimeStamp(index: number, isCompleted: boolean, isInProgress: boolean): string {
  const startHour = 9
  if (!isCompleted && !isInProgress) return '--:--'
  
  const hour = startHour + Math.floor(index * 0.75)
  const minute = (index * 45) % 60
  
  if (!isCompleted && index >= 5) return '--:--'
  
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

function generateStepDetails(type: string, currentSteps: number) {
  const baseSteps = [
    'Pre-inspection Safety Check',
    'Documentation Review',
    'Equipment Calibration',
    'Visual Inspection',
    'Functional Testing',
    'Compliance Verification',
    'Deficiency Recording',
    'Final Documentation'
  ]
  
  const typeSpecificSteps: { [key: string]: string[] } = {
    'SOLAS': [
      'Life-Saving Equipment Check',
      'Fire Detection Systems',
      'Emergency Communication',
      'Structural Fire Protection'
    ],
    'MARPOL': [
      'Oil Pollution Prevention',
      'Cargo Transfer Systems',
      'Ballast Water Management',
      'Air Pollution Control'
    ],
    'VIQ7': [
      'Navigation Systems',
      'Cargo Handling',
      'Mooring Equipment',
      'Environmental Compliance'
    ]
  }
  
  const allSteps = [...baseSteps, ...(typeSpecificSteps[type] || [])]
  
  return allSteps.map((step, index) => ({
    stepNumber: index + 1,
    description: step,
    status: index < currentSteps ? 'completed' : 'pending',
    timestamp: index < currentSteps ? generateTimeStamp(index, true, false) : null,
    notes: index < currentSteps ? 'Satisfactory' : null
  }))
}

function generateVesselLayout(type: string) {
  return {
    vesselType: 'Oil Tanker',
    length: 274,
    beam: 48,
    areas: [
      { id: 'bridge', x: 50, y: 10, width: 20, height: 15, name: 'Bridge' },
      { id: 'cargo', x: 20, y: 30, width: 60, height: 40, name: 'Cargo Area' },
      { id: 'engine', x: 75, y: 75, width: 25, height: 20, name: 'Engine Room' },
      { id: 'accommodation', x: 70, y: 5, width: 25, height: 25, name: 'Superstructure' }
    ]
  }
}

function generateMilestones(inspection: InspectionData, isCompleted: boolean, isInProgress: boolean) {
  const milestones = [
    { name: 'Inspection Started', time: '09:00', status: isInProgress || isCompleted ? 'completed' : 'pending' },
    { name: 'Safety Briefing', time: '09:15', status: isInProgress || isCompleted ? 'completed' : 'pending' },
    { name: 'Documentation Review', time: '09:30', status: isCompleted ? 'completed' : isInProgress ? 'in_progress' : 'pending' },
    { name: 'Field Inspection', time: '10:00', status: isCompleted ? 'completed' : 'pending' },
    { name: 'Report Generation', time: '14:30', status: isCompleted ? 'completed' : 'pending' },
    { name: 'Final Review', time: '15:30', status: isCompleted ? 'completed' : 'pending' }
  ]
  
  return milestones
}

function calculateRiskLevel(inspection: InspectionData, completion: number, coverage: number, efficiency: number): string {
  const score = (completion + coverage + efficiency) / 3
  
  if (inspection.status === 'overdue') return 'high'
  if (score >= 80) return 'low'
  if (score >= 60) return 'medium'
  return 'high'
}

function generateRecommendations(inspection: InspectionData, completion: number, coverage: number, efficiency: number): string[] {
  const recommendations = []
  
  if (completion < 70) {
    recommendations.push('Focus on completing remaining inspection steps')
  }
  if (coverage < 80) {
    recommendations.push('Ensure all vessel areas are thoroughly inspected')
  }
  if (efficiency < 85) {
    recommendations.push('Consider optimizing inspection procedures for better time management')
  }
  if (inspection.status === 'overdue') {
    recommendations.push('Urgent: Complete overdue inspection to maintain compliance')
  }
  
  if (recommendations.length === 0) {
    recommendations.push('Inspection proceeding according to plan')
  }
  
  return recommendations
}

function generateNextActions(status: string, type: string): string[] {
  switch (status) {
    case 'scheduled':
      return [
        'Prepare inspection checklist',
        'Coordinate with vessel crew',
        'Review previous inspection reports',
        'Ensure inspection equipment is ready'
      ]
    case 'in_progress':
      return [
        'Continue with current inspection phase',
        'Document all findings in real-time',
        'Maintain safety protocols',
        'Communicate progress to stakeholders'
      ]
    case 'completed':
      return [
        'Review final report',
        'Schedule follow-up actions',
        'Update compliance records',
        'Plan next inspection cycle'
      ]
    case 'overdue':
      return [
        'Immediate scheduling required',
        'Notify relevant authorities',
        'Assess compliance risks',
        'Expedite inspection process'
      ]
    default:
      return ['Review inspection status']
  }
}

function getRandomWeather(): string {
  const conditions = ['Clear', 'Partly Cloudy', 'Overcast', 'Light Rain', 'Calm Seas']
  return conditions[Math.floor(Math.random() * conditions.length)]
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    const { id, ...updateData } = body
    
    // Update inspection with KPI-related metrics
    const inspection = await Inspection.findOneAndUpdate(
      { id },
      {
        $set: {
          'metrics.stepsCount': updateData.stepsCount,
          'metrics.areasInspected': updateData.areasInspected,
          'metrics.inspectionTime': updateData.inspectionTime,
          'metrics.deficiencyRate': updateData.deficiencyRate,
          updatedAt: new Date()
        }
      },
      { new: true }
    )
    
    if (!inspection) {
      return NextResponse.json(
        { success: false, error: 'Inspection not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'KPI metrics updated successfully',
      data: inspection
    })
    
  } catch (error) {
    console.error('Error updating KPI data:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update KPI data' },
      { status: 500 }
    )
  }
}