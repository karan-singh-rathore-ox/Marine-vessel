import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/mongodb'
import WorkOrder from '@/models/WorkOrder'

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const assetId = searchParams.get('assetId')
    const assignedTo = searchParams.get('assignedTo')
    const workType = searchParams.get('workType')
    const category = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit') || '50')
    const page = parseInt(searchParams.get('page') || '1')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Build query
    const query: any = {}
    
    if (status) {
      query.status = status
    }
    
    if (priority) {
      query.priority = priority
    }
    
    if (assetId) {
      query.assetId = assetId
    }
    
    if (assignedTo) {
      query.assignedTo = assignedTo
    }
    
    if (workType) {
      query.workType = workType
    }
    
    if (category) {
      query.category = category
    }
    
    // Build sort object
    const sort: any = {}
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1
    
    // Execute query with pagination
    const skip = (page - 1) * limit
    
    const [workorders, total] = await Promise.all([
      WorkOrder.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      WorkOrder.countDocuments(query)
    ])
    
    // Get summary statistics
    const stats = await WorkOrder.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalWorkOrders: { $sum: 1 },
          openCount: {
            $sum: { $cond: [{ $in: ['$status', ['open', 'assigned', 'in_progress']] }, 1, 0] }
          },
          completedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          criticalCount: {
            $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] }
          },
          averageActualHours: { $avg: '$actualHours' },
          totalCost: { $sum: '$totalCost' }
        }
      }
    ])
    
    return NextResponse.json({
      success: true,
      data: workorders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      },
      stats: stats[0] || {
        totalWorkOrders: 0,
        openCount: 0,
        completedCount: 0,
        criticalCount: 0,
        averageActualHours: 0,
        totalCost: 0
      }
    })
    
  } catch (error) {
    console.error('Error fetching work orders:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch work orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    
    // Generate unique work order ID
    const year = new Date().getFullYear()
    const lastWO = await WorkOrder.findOne(
      { id: { $regex: `^WO-${year}-` } },
      {},
      { sort: { id: -1 } }
    )
    let sequence = 1
    
    if (lastWO && lastWO.id) {
      const parts = lastWO.id.split('-')
      if (parts.length === 3 && parts[0] === 'WO' && parts[1] === year.toString()) {
        const lastSequence = parseInt(parts[2])
        if (!isNaN(lastSequence)) {
          sequence = lastSequence + 1
        }
      }
    }
    
    const workOrderId = `WO-${year}-${sequence.toString().padStart(3, '0')}`
    
    const workOrder = new WorkOrder({
      ...body,
      id: workOrderId
    })
    
    await workOrder.save()
    
    return NextResponse.json({
      success: true,
      data: workOrder
    }, { status: 201 })
    
  } catch (error) {
    console.error('Error creating work order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create work order' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    const { id, ...updateData } = body
    
    const workOrder = await WorkOrder.findOneAndUpdate(
      { id: id },
      updateData,
      { new: true, runValidators: true }
    )
    
    if (!workOrder) {
      return NextResponse.json(
        { success: false, error: 'Work order not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: workOrder
    })
    
  } catch (error) {
    console.error('Error updating work order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update work order' },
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
        { success: false, error: 'Work order ID is required' },
        { status: 400 }
      )
    }
    
    const workOrder = await WorkOrder.findOneAndDelete({ id: id })
    
    if (!workOrder) {
      return NextResponse.json(
        { success: false, error: 'Work order not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Work order deleted successfully'
    })
    
  } catch (error) {
    console.error('Error deleting work order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete work order' },
      { status: 500 }
    )
  }
}