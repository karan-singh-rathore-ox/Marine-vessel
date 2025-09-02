import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/mongodb'
import Asset from '@/models/Asset'

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const level = searchParams.get('level')
    const parentId = searchParams.get('parentId')
    const assetType = searchParams.get('assetType')
    const status = searchParams.get('status')
    const criticalityRating = searchParams.get('criticalityRating')
    
    // Build query object
    const query: any = {}
    
    if (level) {
      query.level = parseInt(level)
    }
    
    if (parentId) {
      query.parentId = parentId
    }
    
    if (assetType) {
      query.assetType = assetType
    }
    
    if (status) {
      query.status = status
    }
    
    if (criticalityRating) {
      query.criticalityRating = criticalityRating
    }
    
    const assets = await Asset.find(query).sort({ level: 1, name: 1 })
    
    return NextResponse.json({
      success: true,
      data: assets,
      count: assets.length
    })
    
  } catch (error) {
    console.error('Error fetching assets:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch assets' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    const asset = new Asset(body)
    await asset.save()
    
    return NextResponse.json({
      success: true,
      data: asset
    }, { status: 201 })
    
  } catch (error) {
    console.error('Error creating asset:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create asset' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    const { id, ...updateData } = body
    
    const asset = await Asset.findOneAndUpdate(
      { id: id },
      updateData,
      { new: true, runValidators: true }
    )
    
    if (!asset) {
      return NextResponse.json(
        { success: false, error: 'Asset not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: asset
    })
    
  } catch (error) {
    console.error('Error updating asset:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update asset' },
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
        { success: false, error: 'Asset ID is required' },
        { status: 400 }
      )
    }
    
    const asset = await Asset.findOneAndDelete({ id: id })
    
    if (!asset) {
      return NextResponse.json(
        { success: false, error: 'Asset not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Asset deleted successfully'
    })
    
  } catch (error) {
    console.error('Error deleting asset:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete asset' },
      { status: 500 }
    )
  }
}