import mongoose from 'mongoose'

export interface IAsset {
  id: string
  name: string
  description?: string
  level: number // 1=Vessel, 2=Area, 3=System, 4=Equipment, 5=Component
  parentId?: string
  assetType: 'vessel' | 'area' | 'system' | 'equipment' | 'component'
  location?: string
  manufacturer?: string
  model?: string
  serialNumber?: string
  installationDate?: Date
  criticalityRating: 'low' | 'medium' | 'high' | 'critical'
  status: 'active' | 'inactive' | 'maintenance' | 'retired'
  inspectionFrequency?: string
  lastInspection?: Date
  nextInspection?: Date
  
  // Position and Movement Tracking
  position?: {
    deck?: string
    area?: string
    coordinates?: {
      x?: number
      y?: number
      z?: number // deck level
    }
  }
  
  // Technical Attributes
  attributes?: {
    weight?: number
    dimensions?: {
      length?: number
      width?: number
      height?: number
    }
    capacity?: number
    workingPressure?: number
    temperature?: {
      min?: number
      max?: number
    }
    material?: string
    coating?: string
  }
  
  // Safety and Risk
  riskFactors?: string[]
  hazardousArea?: boolean
  explosionProofRating?: string
  
  // Documentation
  linkedDocuments?: Array<{
    type?: string
    name?: string
    url?: string
    expiryDate?: Date
  }>
  
  // Compliance
  certifications?: Array<{
    type?: string
    number?: string
    issueDate?: Date
    expiryDate?: Date
    issuingAuthority?: string
  }>
  
  // Maintenance History
  maintenanceHistory?: Array<{
    date?: Date
    type?: string
    description?: string
    technician?: string
    cost?: number
  }>
}

const AssetSchema = new mongoose.Schema<IAsset>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  level: { type: Number, required: true },
  parentId: { type: String, default: null },
  assetType: { 
    type: String, 
    enum: ['vessel', 'area', 'system', 'equipment', 'component'], 
    required: true 
  },
  location: { type: String },
  manufacturer: { type: String },
  model: { type: String },
  serialNumber: { type: String },
  installationDate: { type: Date },
  criticalityRating: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    default: 'medium' 
  },
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'maintenance', 'retired'], 
    default: 'active' 
  },
  inspectionFrequency: { type: String },
  lastInspection: { type: Date },
  nextInspection: { type: Date },
  
  // Position and Movement
  position: {
    deck: { type: String },
    area: { type: String },
    coordinates: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number }
    }
  },
  
  // Technical Attributes
  attributes: {
    weight: { type: Number },
    dimensions: {
      length: { type: Number },
      width: { type: Number },
      height: { type: Number }
    },
    capacity: { type: Number },
    workingPressure: { type: Number },
    temperature: {
      min: { type: Number },
      max: { type: Number }
    },
    material: { type: String },
    coating: { type: String }
  },
  
  // Safety and Risk
  riskFactors: [{ type: String }],
  hazardousArea: { type: Boolean, default: false },
  explosionProofRating: { type: String },
  
  // Documentation
  linkedDocuments: [{
    type: { type: String },
    name: { type: String },
    url: { type: String },
    expiryDate: { type: Date }
  }],
  
  // Compliance
  certifications: [{
    type: { type: String },
    number: { type: String },
    issueDate: { type: Date },
    expiryDate: { type: Date },
    issuingAuthority: { type: String }
  }],
  
  // Maintenance History
  maintenanceHistory: [{
    date: { type: Date },
    type: { type: String },
    description: { type: String },
    technician: { type: String },
    cost: { type: Number }
  }]
}, {
  timestamps: true
})

// Indexes for better query performance
AssetSchema.index({ parentId: 1 })
AssetSchema.index({ assetType: 1, level: 1 })
AssetSchema.index({ 'position.deck': 1 })
AssetSchema.index({ status: 1 })
AssetSchema.index({ criticalityRating: 1 })
AssetSchema.index({ id: 1 })

export default mongoose.models.Asset || mongoose.model<IAsset>('Asset', AssetSchema)