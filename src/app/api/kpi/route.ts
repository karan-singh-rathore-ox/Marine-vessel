import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/mongodb'
import KPIMetric from '../../../models/KPIMetrics'

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const technician = searchParams.get('technician')
    const department = searchParams.get('department')
    const assetId = searchParams.get('assetId')
    const metric = searchParams.get('metric') // steps, position, time
    const limit = parseInt(searchParams.get('limit') || '50')
    
    // Build query
    const query: any = {}
    
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    }
    
    if (technician) {
      query.technician = technician
    }
    
    if (department) {
      query.department = department
    }
    
    if (assetId) {
      query.assetId = assetId
    }
    
    const metrics = await KPIMetric.find(query)
      .sort({ date: -1 })
      .limit(limit)
      .lean()
    
    // Calculate aggregated statistics
    const stats = await KPIMetric.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          averageSteps: { $avg: '$totalSteps' },
          averageTime: { $avg: '$totalTime' },
          averageEfficiency: { $avg: '$efficiency' },
          averageOverallScore: { $avg: '$kpiScores.overallScore' },
          totalSteps: { $sum: '$totalSteps' },
          totalTime: { $sum: '$totalTime' }
        }
      }
    ])
    
    // Get trend data for the last 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    
    const trendData = await KPIMetric.aggregate([
      {
        $match: {
          date: { $gte: thirtyDaysAgo },
          ...(technician && { technician }),
          ...(department && { department })
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            day: { $dayOfMonth: '$date' }
          },
          averageSteps: { $avg: '$totalSteps' },
          averageTime: { $avg: '$totalTime' },
          averageEfficiency: { $avg: '$efficiency' },
          averageScore: { $avg: '$kpiScores.overallScore' },
          workOrderCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      },
      {
        $project: {
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: '$_id.day'
            }
          },
          averageSteps: { $round: ['$averageSteps', 0] },
          averageTime: { $round: ['$averageTime', 0] },
          averageEfficiency: { $round: ['$averageEfficiency', 1] },
          averageScore: { $round: ['$averageScore', 1] },
          workOrderCount: 1
        }
      }
    ])
    
    // Get deck utilization data
    const deckUtilization = await KPIMetric.aggregate([
      { $match: query },
      { $unwind: '$deckPositions' },
      {
        $group: {
          _id: '$deckPositions.deck',
          totalTime: { $sum: '$deckPositions.duration' },
          visitCount: { $sum: 1 },
          averageTime: { $avg: '$deckPositions.duration' }
        }
      },
      {
        $project: {
          deck: '$_id',
          totalTime: 1,
          visitCount: 1,
          averageTime: { $round: ['$averageTime', 1] }
        }
      },
      { $sort: { totalTime: -1 } }
    ])
    
    // Get top performers
    const topPerformers = await KPIMetric.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$technician',
          averageScore: { $avg: '$kpiScores.overallScore' },
          averageSteps: { $avg: '$totalSteps' },
          averageEfficiency: { $avg: '$efficiency' },
          workOrderCount: { $sum: 1 }
        }
      },
      {
        $project: {
          technician: '$_id',
          averageScore: { $round: ['$averageScore', 1] },
          averageSteps: { $round: ['$averageSteps', 0] },
          averageEfficiency: { $round: ['$averageEfficiency', 1] },
          workOrderCount: 1
        }
      },
      { $sort: { averageScore: -1 } },
      { $limit: 10 }
    ])
    
    return NextResponse.json({
      success: true,
      data: metrics,
      stats: stats[0] || {
        totalRecords: 0,
        averageSteps: 0,
        averageTime: 0,
        averageEfficiency: 0,
        averageOverallScore: 0,
        totalSteps: 0,
        totalTime: 0
      },
      trendData,
      deckUtilization,
      topPerformers
    })
    
  } catch (error) {
    console.error('Error fetching KPI metrics:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch KPI metrics' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    
    // Calculate derived metrics
    const kpiMetric = new KPIMetric({
      ...body,
      averageStepsPerMinute: body.totalSteps / body.totalTime,
      efficiency: body.plannedTime ? (body.plannedTime / body.totalTime) * 100 : 100,
      productivity: body.timeBreakdown ? (body.timeBreakdown.actualWork / body.totalTime) * 100 : 0
    })
    
    // Calculate KPI scores (0-100)
    kpiMetric.kpiScores = {
      stepsScore: calculateStepsScore(kpiMetric.totalSteps, kpiMetric.totalTime),
      positionScore: calculatePositionScore(kpiMetric.positionMetrics),
      timeScore: calculateTimeScore(kpiMetric.efficiency || 0),
      overallScore: 0
    }
    
    // Calculate overall score as weighted average
    kpiMetric.kpiScores.overallScore = Math.round(
      (kpiMetric.kpiScores.stepsScore! * 0.3 +
       kpiMetric.kpiScores.positionScore! * 0.3 +
       kpiMetric.kpiScores.timeScore! * 0.4)
    )
    
    await kpiMetric.save()
    
    return NextResponse.json({
      success: true,
      data: kpiMetric
    }, { status: 201 })
    
  } catch (error) {
    console.error('Error creating KPI metric:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create KPI metric' },
      { status: 500 }
    )
  }
}

// Helper functions for KPI scoring
function calculateStepsScore(totalSteps: number, totalTime: number): number {
  const stepsPerMinute = totalSteps / totalTime
  const optimalRange = [2.5, 4.5] // steps per minute
  
  if (stepsPerMinute >= optimalRange[0] && stepsPerMinute <= optimalRange[1]) {
    return 100
  } else if (stepsPerMinute < optimalRange[0]) {
    return Math.max(60, (stepsPerMinute / optimalRange[0]) * 100)
  } else {
    return Math.max(60, 100 - ((stepsPerMinute - optimalRange[1]) * 10))
  }
}

function calculatePositionScore(positionMetrics: any): number {
  if (!positionMetrics) return 70
  
  let score = 100
  
  // Penalize excessive deck changes
  if (positionMetrics.totalDeckChanges > 5) {
    score -= (positionMetrics.totalDeckChanges - 5) * 5
  }
  
  // Reward efficiency in location usage
  if (positionMetrics.averageTimePerLocation < 15) {
    score -= 10 // Too much movement
  }
  
  return Math.max(60, Math.min(100, score))
}

function calculateTimeScore(efficiency: number): number {
  if (efficiency >= 95) return 100
  if (efficiency >= 90) return 90
  if (efficiency >= 85) return 80
  if (efficiency >= 80) return 70
  if (efficiency >= 75) return 60
  return Math.max(50, efficiency * 0.8)
}