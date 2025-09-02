import { NextRequest, NextResponse } from 'next/server'
import connectToDatabase from '@/lib/mongodb'
import Asset, { IAsset } from '@/models/Asset'

interface AssetWithChildren extends IAsset {
  
  children?: AssetWithChildren[]
}

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const rootId = searchParams.get('rootId') || 'VES-001'
    const includeMetrics = searchParams.get('includeMetrics') === 'true'
    
    // Get all assets
    const assets = (await Asset.find().sort({ level: 1, name: 1 }).lean()) as unknown as AssetWithChildren[]
    
    if (assets.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
        hierarchy: null,
        stats: {
          totalAssets: 0,
          byLevel: {},
          byType: {},
          byStatus: {},
          byCriticality: {}
        }
      })
    }
    
    // Build hierarchy tree
    const buildHierarchy = (parentId: string | null = null, level: number = 1): AssetWithChildren[] => {
      return assets
        .filter(asset => asset.parentId === parentId && asset.level === level)
        .map(asset => ({
          ...asset,
          children: buildHierarchy(asset.id, level + 1)
        }))
    }
    
    const hierarchy = buildHierarchy(null, 1)
    
    // Get asset statistics
    const stats = {
      totalAssets: assets.length,
      byLevel: {} as Record<string, number>,
      byType: {} as Record<string, number>,
      byStatus: {} as Record<string, number>,
      byCriticality: {} as Record<string, number>
    }
    
    assets.forEach(asset => {
      // Count by level
      stats.byLevel[asset.level] = (stats.byLevel[asset.level] || 0) + 1
      
      // Count by type
      stats.byType[asset.assetType] = (stats.byType[asset.assetType] || 0) + 1
      
      // Count by status
      stats.byStatus[asset.status] = (stats.byStatus[asset.status] || 0) + 1
      
      // Count by criticality
      stats.byCriticality[asset.criticalityRating] = (stats.byCriticality[asset.criticalityRating] || 0) + 1
    })
    
    return NextResponse.json({
      success: true,
      data: assets,
      hierarchy: hierarchy,
      stats: stats
    })
    
  } catch (error) {
    console.error('Error building asset hierarchy:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to build asset hierarchy' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase()
    
    const body = await request.json()
    const { action, assetId, targetParentId } = body
    
    if (action === 'move') {
      // Move asset to new parent
      const asset = await Asset.findOne({ id: assetId })
      if (!asset) {
        return NextResponse.json(
          { success: false, error: 'Asset not found' },
          { status: 404 }
        )
      }
      
      // Validate target parent exists
      if (targetParentId) {
        const targetParent = await Asset.findOne({ id: targetParentId })
        if (!targetParent) {
          return NextResponse.json(
            { success: false, error: 'Target parent not found' },
            { status: 404 }
          )
        }
        asset.level = targetParent.level + 1
      } else {
        asset.level = 1
      }
      
      asset.parentId = targetParentId
      await asset.save()
      
      return NextResponse.json({
        success: true,
        data: asset,
        message: 'Asset moved successfully'
      })
    }
    
    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    )
    
  } catch (error) {
    console.error('Error processing hierarchy operation:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process hierarchy operation' },
      { status: 500 }
    )
  }
}