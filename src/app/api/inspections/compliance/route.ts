import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/mongodb'
import Inspection from '@/models/Inspection'

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const currentDate = new Date()
    
    // Get overdue inspections (scheduledDate < current date AND status not completed/cancelled)
    const overdueInspections = await Inspection.find({
      scheduledDate: { $lt: currentDate },
      status: { $nin: ['completed', 'cancelled'] }
    }).lean()
    
    // Get upcoming inspections (next 7 days)
    const nextWeek = new Date()
    nextWeek.setDate(currentDate.getDate() + 7)
    
    const upcomingInspections = await Inspection.find({
      scheduledDate: { 
        $gte: currentDate,
        $lte: nextWeek 
      },
      status: { $nin: ['completed', 'cancelled'] }
    }).lean()
    
    // Get completed this month
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
    const completedThisMonth = await Inspection.countDocuments({
      status: 'completed',
      actualEndDate: { $gte: startOfMonth }
    })
    
    // Get total active inspections
    const totalInspections = await Inspection.countDocuments({
      status: { $nin: ['cancelled'] }
    })
    
    // Map overdue inspections to compliance items
    const complianceItems = overdueInspections.map(inspection => {
      const daysOverdue = Math.floor((currentDate.getTime() - new Date(inspection.scheduledDate).getTime()) / (1000 * 60 * 60 * 24))
      
      return {
        type: inspection.type,
        description: inspection.title || inspection.description,
        dueDate: inspection.scheduledDate,
        status: 'overdue' as const,
        daysRemaining: -daysOverdue,
        priority: inspection.priority,
        assetName: inspection.assetName,
        inspector: inspection.inspector
      }
    })
    
    return NextResponse.json({
      success: true,
      summary: {
        total: totalInspections,
        overdue: overdueInspections.length,
        upcoming: upcomingInspections.length,
        completed: completedThisMonth
      },
      items: complianceItems
    })
    
  } catch (error) {
    console.error('Error fetching compliance data:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch compliance data' },
      { status: 500 }
    )
  }
}