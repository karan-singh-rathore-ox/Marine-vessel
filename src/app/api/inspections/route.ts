import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/mongodb'
import Inspection from '@/models/Inspection'

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const assetId = searchParams.get('assetId')
    const inspector = searchParams.get('inspector')
    const priority = searchParams.get('priority')
    const limit = parseInt(searchParams.get('limit') || '50')
    const page = parseInt(searchParams.get('page') || '1')
    const sortBy = searchParams.get('sortBy') || 'scheduledDate'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Build query object
    const query: any = {}
    
    if (status) {
      query.status = status
    }
    
    if (type) {
      query.type = type
    }
    
    if (assetId) {
      query.assetId = assetId
    }
    
    if (inspector) {
      query.inspector = inspector
    }
    
    if (priority) {
      query.priority = priority
    }
    
    // Build sort object
    const sort: any = {}
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1
    
    // Execute query with pagination
    const skip = (page - 1) * limit
    
    const [inspections, total] = await Promise.all([
      Inspection.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Inspection.countDocuments(query)
    ])
    
    // Get summary statistics
    const stats = await Inspection.aggregate([
      { 
        $match: {
          ...query, // Include existing filters
          status: { $in: ['completed', 'in_progress'] } // Only completed and in_progress
        } 
      },
      {
        $group: {
          _id: null,
          totalActiveInspections: { $sum: 1 }, // Total completed + in_progress
          completedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          inProgressCount: {
            $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] }
          },
          // Analytics metrics (only from completed inspections)
          averageComplianceScore: { 
            $avg: { 
              $cond: [
                { $eq: ['$status', 'completed'] }, 
                '$complianceScore', 
                null 
              ] 
            } 
          },
          totalFindings: { 
            $sum: { 
              $cond: [
                { $eq: ['$status', 'completed'] }, 
                '$findings', 
                0 
              ] 
            } 
          },
          totalDeficiencies: { 
            $sum: { 
              $cond: [
                { $eq: ['$status', 'completed'] }, 
                '$deficiencies', 
                0 
              ] 
            } 
          },
          criticalCompletedCount: {
            $sum: { 
              $cond: [
                { 
                  $and: [
                    { $eq: ['$status', 'completed'] },
                    { $eq: ['$priority', 'critical'] }
                  ]
                }, 
                1, 
                0 
              ] 
            }
          }
        }
      }
    ])
    
    return NextResponse.json({
      success: true,
      data: inspections,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      },
      stats: stats[0] || {
        totalInspections: 0,
        completedCount: 0,
        scheduledCount: 0,
        inProgressCount: 0,
        overdueCount: 0,
        criticalCount: 0,
        averageComplianceScore: 0,
        totalFindings: 0,
        totalDeficiencies: 0
      }
    })
    
  } catch (error) {
    console.error('Error fetching inspections:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch inspections' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    
    // Generate unique inspection ID
    const year = new Date().getFullYear()
    const lastInspection = await Inspection.findOne(
      { id: { $regex: `^INS-${year}-` } }, // Only inspections from current year
      {},
      { sort: { id: -1 } } // Sort by ID descending to get highest sequence
    )
    let sequence = 1
    
    if (lastInspection && lastInspection.id) {
      const lastSequence = parseInt(lastInspection.id.split('-')[2])
      if (!isNaN(lastSequence)) {
        sequence = lastSequence + 1
      }
    }
    
    const inspectionId = `INS-${year}-${sequence.toString().padStart(3, '0')}`
    
    const inspection = new Inspection({
      ...body,
      id: inspectionId
    })
    
    await inspection.save()
    
    return NextResponse.json({
      success: true,
      data: inspection
    }, { status: 201 })
    
  } catch (error) {
    console.error('Error creating inspection:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create inspection' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    const { id, ...updateData } = body
    
    const inspection = await Inspection.findOneAndUpdate(
      { id: id },
      updateData,
      { new: true, runValidators: true }
    )
    
    if (!inspection) {
      return NextResponse.json(
        { success: false, error: 'Inspection not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: inspection
    })
    
  } catch (error) {
    console.error('Error updating inspection:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update inspection' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Inspection ID is required' },
        { status: 400 }
      )
    }
    
    const inspection = await Inspection.findOneAndDelete({ id: id })
    
    if (!inspection) {
      return NextResponse.json(
        { success: false, error: 'Inspection not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Inspection deleted successfully'
    })
    
  } catch (error) {
    console.error('Error deleting inspection:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete inspection' },
      { status: 500 }
    )
  }
}